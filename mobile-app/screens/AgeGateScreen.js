// 18 yaş onayı (2026-12-07; web /onboarding/age ile aynı, sunucu lib/account/age.ts): influencer / UGC / marka panele girmeden
// önce bir kez doğum yılı + beyan. Doğum bilgisi saklanmaz; sınır yılda ay ve gün de sorulur (avukat T3.d).
import React, { useMemo, useState } from 'react';
import { View, Alert } from 'react-native';
import { LogOut } from 'lucide-react-native';
import { apiRequest } from '../lib/api';
import { resolveHomeRoute } from '../lib/routing';
import { supabase } from '../lib/supabase';
import { signOutAndClearPush } from '../utils/notifications';
import { AGE_CONFIRM_LABEL, AGE_NOTE, birthYearOptions, checkAge, daysInMonth, needsBirthDay } from '../constants/age';

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
import { Screen, StackHeader, BottomBar, Text, Button, IconButton, SelectField, OptionSheet, Checkbox, Notice } from '../components/ui';

export default function AgeGateScreen({ navigation }) {
    const options = useMemo(() => {
        const years = birthYearOptions().map((y) => ({ value: String(y), label: String(y) }));
        const youngest = new Date().getFullYear() - 17;
        return [...years, { value: String(youngest), label: `${youngest} veya sonrası` }];
    }, []);
    const [birthYear, setBirthYear] = useState('');
    const [birthMonth, setBirthMonth] = useState('');
    const [birthDay, setBirthDay] = useState('');
    const [pickerOpen, setPickerOpen] = useState(null); // 'year' | 'month' | 'day'
    const askDay = needsBirthDay(birthYear);
    const monthOptions = MONTHS.map((m, i) => ({ value: String(i + 1), label: m }));
    const dayCount = askDay && birthMonth ? daysInMonth(Number(birthYear), Number(birthMonth)) : 31;
    const dayOptions = Array.from({ length: dayCount }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }));
    const [confirmed, setConfirmed] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);

    const signOut = () => signOutAndClearPush().then(() => navigation.reset({ index: 0, routes: [{ name: 'Login' }] }));

    const save = async () => {
        setError(null);
        const checked = checkAge({ birthYear, birthMonth, birthDay, confirmed });
        if (checked.error) return setError(checked.error);
        setSaving(true);
        const result = await apiRequest('age', { method: 'POST', body: { birthYear, birthMonth: askDay ? birthMonth : undefined, birthDay: askDay ? birthDay : undefined, confirmed } });
        if (!result?.success) {
            setSaving(false);
            return setError(result?.error || 'Kaydedilemedi. Tekrar dene.');
        }
        const { data } = await supabase.auth.getUser();
        const dest = data?.user ? await resolveHomeRoute(data.user.id).catch(() => null) : null;
        setSaving(false);
        if (!dest) return Alert.alert('Kaydedildi', 'Uygulamayı yeniden açın.');
        navigation.reset({ index: 0, routes: [{ name: dest }] });
    };

    return (
        <Screen
            scroll
            header={<StackHeader title="Yaş onayı" right={<IconButton icon={LogOut} onPress={signOut} accessibilityLabel="Çıkış yap" />} />}
            footer={<BottomBar><View className="flex-1"><Button title="Onayla ve devam et" onPress={save} loading={saving} block /></View></BottomBar>}
        >
            <View style={{ gap: 6 }} className="mb-1">
                <Text variant="title" style={{ fontSize: 28, lineHeight: 32 }}>Son bir adım</Text>
                <Text tone="fg2">Hesabını kullanmaya devam etmek için 18 yaşını doldurduğunu onaylaman gerekiyor.</Text>
            </View>
            <SelectField label="Doğum yılı" hint={AGE_NOTE} value={birthYear ? options.find((o) => o.value === birthYear)?.label : ''} placeholder="Seç" onPress={() => setPickerOpen('year')} />
            {askDay ? (
                <View className="flex-row" style={{ gap: 12 }}>
                    <View className="flex-1"><SelectField label="Doğum ayı" value={birthMonth ? MONTHS[Number(birthMonth) - 1] : ''} placeholder="Seç" onPress={() => setPickerOpen('month')} /></View>
                    <View className="flex-1"><SelectField label="Doğum günü" value={birthDay} placeholder="Seç" onPress={() => setPickerOpen('day')} /></View>
                </View>
            ) : null}
            <Checkbox checked={confirmed} onChange={setConfirmed}>
                <Text variant="small" tone="fg2" style={{ lineHeight: 20 }}>{AGE_CONFIRM_LABEL}</Text>
            </Checkbox>
            {error ? <Notice tone="danger" text={error} /> : null}
            <OptionSheet
                visible={pickerOpen === 'year'}
                onClose={() => setPickerOpen(null)}
                title="Doğum yılı"
                searchPlaceholder="Yıl ara"
                options={options}
                value={birthYear}
                onSelect={(v) => { setBirthYear(v); setPickerOpen(null); }}
            />
            <OptionSheet
                visible={pickerOpen === 'month'}
                onClose={() => setPickerOpen(null)}
                title="Doğum ayı"
                options={monthOptions}
                value={birthMonth}
                onSelect={(v) => { setBirthMonth(v); setPickerOpen(null); }}
            />
            <OptionSheet
                visible={pickerOpen === 'day'}
                onClose={() => setPickerOpen(null)}
                title="Doğum günü"
                options={dayOptions}
                value={birthDay}
                onSelect={(v) => { setBirthDay(v); setPickerOpen(null); }}
            />
        </Screen>
    );
}
