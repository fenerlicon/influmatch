// İmzalı lisans belgesi (avukat S2, 14.9-N5; web components/dashboard/LicenseDocumentCard.tsx ile aynı akış).
import React, { useCallback, useEffect, useState } from 'react';
import { View, Alert, Linking } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { supabase } from '../lib/supabase';
import { apiRequest } from '../lib/api';
import { LICENSE_DOC_MISSING, LICENSE_DOC_OK, LICENSE_DOC_OUTDATED } from '../constants/collaborationWorkspace';
import { Button, Notice } from './ui';

const MAX_BYTES = 10 * 1024 * 1024;

export default function LicenseDocument({ collaborationId, agreementVersion }) {
    const [status, setStatus] = useState(null);
    const [busy, setBusy] = useState(false);
    const call = useCallback((body) => apiRequest(`collaborations/${collaborationId}/license-document`, { method: 'POST', body }), [collaborationId]);

    useEffect(() => {
        call({ action: 'status' }).then((r) => r?.success && setStatus(r.status)).catch(() => null);
    }, [call, agreementVersion]);

    if (!status?.required) return null;

    const upload = async () => {
        try {
            const picked = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', copyToCacheDirectory: true });
            if (picked.canceled || !picked.assets?.[0]) return;
            const bytes = await (await fetch(picked.assets[0].uri)).arrayBuffer();
            if (bytes.byteLength > MAX_BYTES) return Alert.alert('Dosya çok büyük', 'Dosya en fazla 10 MB olabilir.');
            setBusy(true);
            const signed = await call({ action: 'upload-url' });
            if (!signed?.success) throw new Error(signed?.error || 'Yüklenemedi.');
            const { error } = await supabase.storage.from(signed.bucket).uploadToSignedUrl(signed.path, signed.token, bytes, { contentType: 'application/pdf' });
            if (error) throw new Error('Yüklenemedi.');
            const confirmed = await call({ action: 'confirm', path: signed.path });
            if (!confirmed?.success) throw new Error(confirmed?.error || 'Yüklenemedi.');
            setStatus(confirmed.status);
        } catch (e) {
            Alert.alert('Lisans belgesi', e?.message || 'Yüklenemedi.');
        } finally {
            setBusy(false);
        }
    };

    const view = async () => {
        const r = await call({ action: 'view' });
        if (r?.success) Linking.openURL(r.url).catch(() => null);
        else Alert.alert('Lisans belgesi', r?.error || 'Açılamadı.');
    };

    const text = status.current ? LICENSE_DOC_OK : status.uploadedAt ? LICENSE_DOC_OUTDATED : LICENSE_DOC_MISSING;
    return (
        <View style={{ gap: 8 }}>
            <Notice tone={status.current ? 'success' : 'warning'} text={text} />
            <View className="flex-row" style={{ gap: 8 }}>
                <Button title={status.uploadedAt ? 'Yeni belge yükle' : 'Lisans belgesi yükle'} variant="secondary" size="md" loading={busy} onPress={upload} />
                {status.uploadedAt ? <Button title="Belgeyi aç" variant="secondary" size="md" onPress={view} /> : null}
            </View>
        </View>
    );
}
