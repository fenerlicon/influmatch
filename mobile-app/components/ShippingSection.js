// Barter teslimat adresi (2026-11-24; web components/dashboard/ShippingCard.tsx ile aynı kurallar).
// Influencer girer; marka yalnızca anlaşma özeti iki tarafça onaylandıktan sonra, iş birliği aktifken ve ürünü "gönderildi"
// işaretleyene kadar görür (2026-12-07; sunucu: lib/collaborations/collaboration-shipping.ts).
import React, { useState } from 'react';
import { View, Alert, Linking } from 'react-native';
import { MapPin, Truck } from 'lucide-react-native';
import { apiRequest } from '../lib/api';
import { formatPhone } from '../constants/phone';
import {
    SHIPPING_ALT_ADDRESS_HINT, SHIPPING_BRAND_CLOSED_NOTE, SHIPPING_BRAND_LOCKED_NOTE, SHIPPING_LIMITS, SHIPPING_SAVE_HINT, SHIPPING_SAVE_LABEL, SHIPPING_RECIPIENT_NOTICE_URL, SHIPPING_RECIPIENT_NOTICE_LABEL,
} from '../constants/shipping';
import { Section, Card, Text, Button, TextField, Notice, Sheet, FilterChip } from './ui';

function AddressText({ a }) {
    return (
        <View style={{ gap: 2 }}>
            <Text weight="medium">{a.recipient_name}</Text>
            <Text variant="small" tone="fg2">{a.address_line}</Text>
            <Text variant="small" tone="fg2">{a.district} / {a.city}{a.postal_code ? ` · ${a.postal_code}` : ''}</Text>
            <Text variant="small" tone="fg2">{formatPhone(a.phone)}</Text>
            {a.note ? <Text variant="caption" tone="fg3">Not: {a.note}</Text> : null}
        </View>
    );
}

export default function ShippingSection({ collaborationId, shipping, isBrand, onSaved }) {
    const [sheet, setSheet] = useState(null);
    const [busy, setBusy] = useState(false);
    if (!shipping) return null;
    const saved = !isBrand && shipping.address && !shipping.suggested ? shipping.address : null;

    const open = () => {
        const a = shipping.address || {};
        setSheet({
            recipient_name: a.recipient_name || '', phone: a.phone ? formatPhone(a.phone) : '', address_line: a.address_line || '',
            district: a.district || '', city: a.city || '', postal_code: a.postal_code || '', note: a.note || '',
            // Açık seçim, varsayılan boş (14.8-S11); kayıtlı adresi düzenlerken mevcut seçim gelir.
            save_for_reuse: !!saved && !!shipping.saveForReuse,
        });
    };

    const save = async () => {
        setBusy(true);
        const result = await apiRequest(`collaborations/${collaborationId}/shipping`, { method: 'POST', body: sheet });
        setBusy(false);
        if (!result?.success) return Alert.alert('Kaydedilemedi', result?.error || 'Tekrar dene.');
        setSheet(null);
        onSaved?.();
    };

    // Kayıtlı adresi tek dokunuşla bu iş birliği için paylaş (2026-12-07).
    const shareSuggested = async () => {
        setBusy(true);
        const result = await apiRequest(`collaborations/${collaborationId}/shipping`, { method: 'POST', body: { ...shipping.address, save_for_reuse: true } });
        setBusy(false);
        if (!result?.success) return Alert.alert('Kaydedilemedi', result?.error || 'Tekrar dene.');
        onSaved?.();
    };

    const markShipped = () => {
        Alert.alert('Ürünü gönderdim', 'İşaretleyince teslimat adresi size artık görünmez.', [
            { text: 'Vazgeç', style: 'cancel' },
            {
                text: 'İşaretle',
                onPress: async () => {
                    setBusy(true);
                    const result = await apiRequest(`collaborations/${collaborationId}/shipping`, { method: 'POST', body: { action: 'mark_shipped' } });
                    setBusy(false);
                    if (!result?.success) return Alert.alert('Kaydedilemedi', result?.error || 'Tekrar dene.');
                    onSaved?.();
                },
            },
        ]);
    };

    const shippedLabel = shipping.shippedAt ? new Date(shipping.shippedAt).toLocaleDateString('tr-TR') : null;

    const field = (key, label, props = {}) => (
        <TextField label={label} value={sheet[key]} onChangeText={(v) => setSheet((s) => ({ ...s, [key]: v }))} {...props} />
    );

    return (
        <Section title="Teslimat adresi">
            <Card style={{ gap: 10 }}>
                <Text variant="small" tone="fg3">{isBrand ? 'Barter iş birliği: ürünün gönderileceği adres.' : shipping.note}</Text>
                {isBrand ? (
                    shipping.lockedForBrand ? <Notice tone="info" text={SHIPPING_BRAND_LOCKED_NOTE} />
                        : shipping.closedForBrand ? (
                            <Notice tone="info" text={`${shippedLabel ? `Ürün ${shippedLabel} tarihinde gönderildi olarak işaretlendi. ` : ''}${SHIPPING_BRAND_CLOSED_NOTE}`} />
                        ) : shipping.address ? (
                            <>
                                <AddressText a={shipping.address} />
                                {shipping.canMarkShipped ? <Button title="Ürünü gönderdim" icon={Truck} variant="secondary" size="sm" loading={busy} onPress={markShipped} /> : null}
                            </>
                        )
                            : <Text variant="small" tone="fg2">Influencer henüz teslimat adresini eklemedi.</Text>
                ) : saved ? (
                    <>
                        <AddressText a={saved} />
                        {shippedLabel ? <Text variant="caption" tone="fg3">Marka ürünü {shippedLabel} tarihinde gönderdi; adres markaya artık görünmüyor. Yeniden gönderim gerekirse adresi düzenleyip kaydet.</Text> : null}
                        {shipping.canEdit ? <Button title="Düzenle" variant="secondary" size="sm" onPress={open} /> : null}
                    </>
                ) : shipping.canEdit && shipping.suggested && shipping.address ? (
                    <>
                        <Text variant="caption" tone="fg3">Kayıtlı adresin. Bu iş birliği için paylaşmak üzere onayla ya da farklı bir adres gir.</Text>
                        <AddressText a={shipping.address} />
                        <Button title="Bu adresi paylaş" icon={MapPin} size="sm" loading={busy} onPress={shareSuggested} />
                        <Button title="Farklı adres gir" variant="secondary" size="sm" onPress={open} />
                    </>
                ) : shipping.canEdit ? (
                    <Button title="Adres ekle" icon={MapPin} size="sm" onPress={open} />
                ) : (
                    <Text variant="small" tone="fg2">Adres eklenmedi.</Text>
                )}
            </Card>
            <Sheet visible={!!sheet} onClose={() => (busy ? null : setSheet(null))} title="Teslimat adresi" scroll>
                {sheet ? (
                    <>
                        <Text variant="caption" tone="fg3">
                            {SHIPPING_ALT_ADDRESS_HINT}{' '}
                            <Text variant="caption" weight="medium" tone="gold" onPress={() => Linking.openURL(SHIPPING_RECIPIENT_NOTICE_URL).catch(() => null)}>{SHIPPING_RECIPIENT_NOTICE_LABEL}</Text>
                        </Text>
                        {field('recipient_name', 'Alıcı adı soyadı', { maxLength: SHIPPING_LIMITS.recipientMax, autoComplete: 'name' })}
                        {field('phone', 'Telefon', { keyboardType: 'phone-pad', placeholder: '0532 123 45 67', maxLength: 20 })}
                        {field('address_line', 'Açık adres', { multiline: true, height: 80, maxLength: SHIPPING_LIMITS.addressMax, placeholder: 'Mahalle, cadde / sokak, no, daire' })}
                        {field('district', 'İlçe', { maxLength: SHIPPING_LIMITS.districtMax })}
                        {field('city', 'İl', { maxLength: SHIPPING_LIMITS.cityMax })}
                        {field('postal_code', 'Posta kodu (isteğe bağlı)', { keyboardType: 'number-pad', maxLength: 5 })}
                        {field('note', 'Not (isteğe bağlı)', { maxLength: SHIPPING_LIMITS.noteMax })}
                        <FilterChip
                            label={SHIPPING_SAVE_LABEL}
                            selected={!!sheet.save_for_reuse}
                            onPress={() => setSheet((s) => ({ ...s, save_for_reuse: !s.save_for_reuse }))}
                        />
                        <Text variant="caption" tone="fg3">{SHIPPING_SAVE_HINT}</Text>
                        <Button title="Adresi kaydet" onPress={save} loading={busy} block />
                    </>
                ) : null}
            </Sheet>
        </Section>
    );
}
