// Kayıt ve giriş ekranlarındaki yasal satırlar (avukat T3.e; metinler lib/account/consent-shared.ts).
// Sözleşme için tek zorunlu kutu; aydınlatma kutusuz bağlantı; Google notu Google düğmesinden önce.

import Link from 'next/link'
import {
  GOOGLE_DATA_NOTICE,
  PRIVACY_LINK_TEXT,
  PRIVACY_NOTICE_AFTER,
  PRIVACY_NOTICE_BEFORE,
  TERMS_LABEL_AFTER,
  TERMS_LINK_TEXT,
} from '@/lib/account/consent-shared'

const linkClass = 'text-ink underline underline-offset-[3px]'

export function TermsCheckbox({ checked, onChange, required }: { checked: boolean; onChange: (value: boolean) => void; required?: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-[13px] text-ink-muted">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 flex-none accent-gold" required={required} />
      <span>
        <Link href="/legal?tab=terms" target="_blank" rel="noopener noreferrer" className={linkClass}>
          {TERMS_LINK_TEXT}
        </Link>
        {TERMS_LABEL_AFTER}
      </span>
    </label>
  )
}

export function PrivacyNotice({ google = false }: { google?: boolean }) {
  return (
    <p className="text-[12px] leading-relaxed text-ink-faint">
      {PRIVACY_NOTICE_BEFORE}
      <Link href="/legal?tab=privacy" target="_blank" rel="noopener noreferrer" className={linkClass}>
        {PRIVACY_LINK_TEXT}
      </Link>
      {PRIVACY_NOTICE_AFTER}
      {google ? ` ${GOOGLE_DATA_NOTICE}` : null}
    </p>
  )
}
