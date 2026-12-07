// Supabase depo bakımı (2026-12-07, SYSTEM_MAP 14.9-N17). Ücretsiz plan 1 GB; avatarlar çoğunu tutuyordu.
//   - Sahipsiz avatarlar: profil fotoğrafı değişince ya da yüklenip kaydedilmeyince eski dosya kalıyordu. 1 günden eski ve
//     hiçbir users.avatar_url'de geçmeyen dosyalar silinir (veri tabanı fonksiyonu storage_avatar_orphans listeler).
//   - Büyük avatarlar: sıkıştırma gelmeden önce yüklenmiş 1–5 MB'lık dosyalar 512 px WebP'ye küçültülür; yeni dosya kullanıcının
//     klasörüne yazılır, avatar_url yalnızca hâlâ eski adresi gösteriyorsa güncellenir (yarış yok), sonra eski dosya silinir.
// Saatlik bakımdan (app/api/cron/hourly) küçük partilerle çağrılır. Dosyalar dışarı gönderilmez, işlem sunucuda yapılır.
//
// BU DOSYA KASITLI OLARAK 'use server' DEĞİLDİR: istemciden çağrılamamalıdır.

import type { SupabaseClient } from '@supabase/supabase-js'
import sharp from 'sharp'

const AVATAR_BUCKET = 'avatars'
const AVATAR_MAX_SIDE = 512
/** Bu boyutun üstündeki kullanılan avatarlar küçültülür. */
const LARGE_AVATAR_BYTES = 300 * 1024

function isMissingFunction(message: string | undefined) {
  return !!message && /function .* does not exist|Could not find the function/i.test(message)
}

/** Sahipsiz avatar dosyalarını siler. */
export async function purgeOrphanAvatars(admin: SupabaseClient, opts: { limit?: number } = {}): Promise<{ deleted: number; bytes: number }> {
  const { data, error } = await admin.rpc('storage_avatar_orphans', { p_min_age: '1 day', p_limit: opts.limit ?? 100 })
  if (error) {
    if (!isMissingFunction(error.message)) console.error('[storage] sahipsiz avatar taraması:', error.message)
    return { deleted: 0, bytes: 0 }
  }
  const rows = (data ?? []) as { name: string; size: number }[]
  if (!rows.length) return { deleted: 0, bytes: 0 }
  const { error: removeError } = await admin.storage.from(AVATAR_BUCKET).remove(rows.map((r) => r.name))
  if (removeError) {
    console.error('[storage] sahipsiz avatar silme:', removeError.message)
    return { deleted: 0, bytes: 0 }
  }
  return { deleted: rows.length, bytes: rows.reduce((sum, r) => sum + Number(r.size || 0), 0) }
}

/** Büyük avatarları 512 px WebP'ye küçültür. */
export async function shrinkLargeAvatars(
  admin: SupabaseClient,
  opts: { limit?: number; deadline?: number } = {},
): Promise<{ shrunk: number; savedBytes: number; failed: number }> {
  const result = { shrunk: 0, savedBytes: 0, failed: 0 }
  const { data, error } = await admin.rpc('storage_large_avatars', { p_min_bytes: LARGE_AVATAR_BYTES, p_limit: opts.limit ?? 8 })
  if (error) {
    if (!isMissingFunction(error.message)) console.error('[storage] büyük avatar taraması:', error.message)
    return result
  }
  const rows = (data ?? []) as { user_id: string; name: string; size: number; avatar_url: string }[]
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, '')
  if (!base) return result

  for (const row of rows) {
    if (opts.deadline && Date.now() > opts.deadline) break
    try {
      const { data: blob, error: downloadError } = await admin.storage.from(AVATAR_BUCKET).download(row.name)
      if (downloadError || !blob) throw new Error(downloadError?.message ?? 'indirilemedi')
      const output = await sharp(Buffer.from(await blob.arrayBuffer()))
        .rotate()
        .resize(AVATAR_MAX_SIDE, AVATAR_MAX_SIDE, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer()
      // Küçültme kazanç sağlamıyorsa dokunma (bir sonraki turda yine listelenmesin diye boyut eşiğinin altında kalanlar zaten çıkar).
      if (output.length >= Number(row.size)) throw new Error('küçültme kazanç sağlamadı')

      const newPath = `${row.user_id}/${crypto.randomUUID()}.webp`
      const { error: uploadError } = await admin.storage
        .from(AVATAR_BUCKET)
        .upload(newPath, output, { contentType: 'image/webp', cacheControl: '31536000', upsert: false })
      if (uploadError) throw new Error(uploadError.message)

      const newUrl = `${base}/storage/v1/object/public/${AVATAR_BUCKET}/${newPath}`
      const { data: updated, error: updateError } = await admin
        .from('users')
        .update({ avatar_url: newUrl })
        .eq('id', row.user_id)
        .eq('avatar_url', row.avatar_url)
        .select('id')
      if (updateError || !updated?.length) {
        // Kullanıcı bu arada fotoğrafını değiştirmiş: yeni dosya gereksiz, eskisi sahipsiz temizliğine kalır.
        await admin.storage.from(AVATAR_BUCKET).remove([newPath])
        continue
      }
      await admin.storage.from(AVATAR_BUCKET).remove([row.name])
      result.shrunk += 1
      result.savedBytes += Number(row.size) - output.length
    } catch (e) {
      result.failed += 1
      console.error('[storage] avatar küçültülemedi:', row.name, e instanceof Error ? e.message : e)
    }
  }
  return result
}
