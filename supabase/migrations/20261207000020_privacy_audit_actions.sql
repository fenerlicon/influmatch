-- privacy_audit_log eylem kisitini genisletme (2026-12-07, SYSTEM_MAP 14.8-S4). Risksiz (kisit genisletme, kural 4).
-- 'contact_view' (admin telefon goruntuleme, 2026-11-24) kisitta yoktu: kayitlar sessizce yazilamiyordu.
-- 'own_tax_document_view': markanin kendi vergi levhasini acmasi (2026-12-07 sahip karari).
ALTER TABLE public.privacy_audit_log DROP CONSTRAINT IF EXISTS privacy_audit_log_action_check;
ALTER TABLE public.privacy_audit_log ADD CONSTRAINT privacy_audit_log_action_check CHECK (action IN (
  'tax_document_view', 'attachment_view', 'task_proof_view', 'data_export', 'collab_record_export', 'payment_proof_view',
  'contact_view', 'own_tax_document_view'
));
