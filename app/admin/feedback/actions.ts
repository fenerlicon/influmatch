'use server'

import { requireAdminPermission } from '@/lib/admin/access'
import { revalidatePath } from 'next/cache'


export async function updateFeedbackStatus(
  feedbackId: string,
  status: 'pending' | 'reviewed' | 'resolved' | 'archived'
) {
  const auth = await requireAdminPermission('feedback')
  if ('error' in auth) return { error: auth.error }
  const { user, supabaseAdmin } = auth

  const { error } = await supabaseAdmin
    .from('feedback_submissions')
    .update({ status })
    .eq('id', feedbackId)

  if (error) {
    console.error('[updateFeedbackStatus] error:', error)
    return { error: 'Durum güncellenemedi.' }
  }

  revalidatePath('/admin/feedback')
  return { success: true }
}


export async function updateFeedbackNote(feedbackId: string, note: string) {
  const auth = await requireAdminPermission('feedback')
  if ('error' in auth) return { error: auth.error }
  const { user, supabaseAdmin } = auth

  const cleanNote = note.trim()
  if (cleanNote.length > 2000) return { error: 'Not en fazla 2000 karakter olabilir.' }

  const { error } = await supabaseAdmin
    .from('feedback_submissions')
    .update({ admin_notes: cleanNote || null })
    .eq('id', feedbackId)

  if (error) {
    console.error('[updateFeedbackNote] error:', error)
    return { error: 'Not kaydedilemedi.' }
  }

  revalidatePath('/admin/feedback')
  return { success: true }
}
