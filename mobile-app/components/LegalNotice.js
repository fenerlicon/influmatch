// Kayıt ve giriş ekranlarındaki yasal satırlar (avukat T3.e; web components/legal/SignupLegal.tsx ile aynı metin).
import React from 'react';
import { Linking } from 'react-native';
import { Text, Checkbox } from './ui';
import {
    GOOGLE_DATA_NOTICE,
    PRIVACY_LINK_TEXT,
    PRIVACY_NOTICE_AFTER,
    PRIVACY_NOTICE_BEFORE,
    TERMS_LABEL_AFTER,
    TERMS_LINK_TEXT,
} from '../constants/consent';

const open = (tab) => Linking.openURL(`https://influmatch.net/legal?tab=${tab}`).catch(() => null);

export function TermsCheckbox({ checked, onChange }) {
    return (
        <Checkbox checked={checked} onChange={onChange}>
            <Text variant="small" tone="fg2" style={{ lineHeight: 20 }}>
                <Text variant="small" weight="medium" tone="gold" onPress={() => open('terms')}>{TERMS_LINK_TEXT}</Text>
                {TERMS_LABEL_AFTER}
            </Text>
        </Checkbox>
    );
}

export function PrivacyNotice({ google = false }) {
    return (
        <Text variant="caption" tone="fg3" style={{ lineHeight: 18 }}>
            {PRIVACY_NOTICE_BEFORE}
            <Text variant="caption" weight="medium" tone="gold" onPress={() => open('privacy')}>{PRIVACY_LINK_TEXT}</Text>
            {PRIVACY_NOTICE_AFTER}
            {google ? ` ${GOOGLE_DATA_NOTICE}` : null}
        </Text>
    );
}
