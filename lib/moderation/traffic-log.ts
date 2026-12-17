// 5651 trafik günlüğü (avukat S4.1, SYSTEM_MAP 14.9-N7). Middleware'den çağrılır (Edge), yanıtı bekletmez.
// Kapsam: içerik yazan / değiştiren istekler (GET/HEAD/OPTIONS dışı: server action ve API) + oturum geri dönüşü (/auth/callback).
// Alanlar: kaynak IP, UTC sunucu zamanı (veritabanı yazar), yöntem + yol (sorgu dizesi yazılmaz), varsa oturum kullanıcı kimliği.
// İstek gövdesi, çerez, belirteç, telefon, adres YAZILMAZ. Tablo ekle-yalnız, satırlar zincirli özetle korunur,
// 13 ay sonra pg_cron ile silinir (supabase/migrations/20261207000050_traffic_log_takedown.sql).

const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS'])

export function shouldLogTraffic(method: string, pathname: string): boolean {
  if (pathname.startsWith('/auth/callback')) return true
  if (READ_METHODS.has(method.toUpperCase())) return false
  // Saatlik görev ve sağlık uçları kullanıcı trafiği değildir.
  if (pathname.startsWith('/api/cron/')) return false
  return true
}

/** Bearer JWT'nin `sub` alanı (doğrulanmamış; yalnızca kayıt için, yetki kararı için kullanılmaz). */
export function bearerSubject(authorization: string | null): string | null {
  if (!authorization?.startsWith('Bearer ')) return null
  const part = authorization.slice(7).split('.')[1]
  if (!part) return null
  try {
    const json = JSON.parse(atob(part.replace(/-/g, '+').replace(/_/g, '/')))
    return typeof json?.sub === 'string' && /^[0-9a-f-]{36}$/i.test(json.sub) ? json.sub : null
  } catch {
    return null
  }
}

export function clientIp(headers: Headers, fallback?: string | null): string | null {
  const raw = fallback || headers.get('x-real-ip') || headers.get('x-forwarded-for')?.split(',')[0] || ''
  const ip = raw.trim()
  return /^[0-9a-fA-F:.]{3,45}$/.test(ip) ? ip : null
}

export function writeTrafficLog(entry: {
  ip: string | null
  method: string
  path: string
  userId: string | null
  userSource: 'session' | 'bearer' | null
}): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return Promise.resolve()
  return fetch(`${url}/rest/v1/traffic_log`, {
    method: 'POST',
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({
      ip: entry.ip,
      method: entry.method.toUpperCase().slice(0, 10),
      path: entry.path.slice(0, 300),
      user_id: entry.userId,
      user_source: entry.userId ? entry.userSource : null,
    }),
  })
    .then((res) => {
      if (!res.ok) console.error('[traffic-log] yazılamadı:', res.status)
    })
    .catch((err) => console.error('[traffic-log] yazılamadı:', err instanceof Error ? err.message : err))
}
