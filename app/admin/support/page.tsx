export const revalidate = 0

import { redirect } from 'next/navigation'
import { requireAdminPage } from '@/lib/admin/access'
import { createSupabaseAdminClient } from '@/utils/supabase/admin'
import SupportTicketsPanel from '@/components/admin/SupportTicketsPanel'
import DeletionRequestsPanel from '@/components/admin/DeletionRequestsPanel'
import { listDeletionRequests } from '@/lib/account/public-deletion-request'
import TakedownRegisterPanel from '@/components/admin/TakedownRegisterPanel'
import { listTakedowns } from '@/lib/moderation/takedown'


export default async function AdminSupportPage() {
  await requireAdminPage('support')

  // Fetch all support tickets with user information
  // Kullanıcı e-postaları istemci rollerine kapalı; admin ekranı service role ile okur.
  const supabaseAdmin = createSupabaseAdminClient()
  if (!supabaseAdmin) {
    throw new Error('Sistem yapılandırma hatası: SUPABASE_SERVICE_ROLE_KEY eksik.')
  }

  const { data: tickets, error } = await supabaseAdmin
    .from('support_tickets')
    .select(`
      id,
      user_id,
      subject,
      priority,
      message,
      file_url,
      status,
      admin_response,
      created_at,
      updated_at,
      due_at,
      users:user_id (
        id,
        full_name,
        email,
        username,
        avatar_url,
        role
      )
    `)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[AdminSupportPage] error:', error)
  }

  const [deletionRequests, takedowns] = await Promise.all([listDeletionRequests(), listTakedowns()])

  return (
    <>
      <SupportTicketsPanel initialTickets={(tickets ?? []) as any} />
      <DeletionRequestsPanel requests={deletionRequests} />
      <TakedownRegisterPanel records={takedowns} />
    </>
  )
}

