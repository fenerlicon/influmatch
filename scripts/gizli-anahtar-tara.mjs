// Gizli anahtar taraması: commit'e ya da push'a giren yeni satırlarda sunucu anahtarı,
// gizli belirteç ya da özel anahtar arar; bulursa çıkış kodu 1 döner.
//
// KULLANIM
//   node scripts/gizli-anahtar-tara.mjs --staged            # commit öncesi (kanca)
//   node scripts/gizli-anahtar-tara.mjs --aralik A..B       # iki commit arası eklenen satırlar (CI)
//   node scripts/gizli-anahtar-tara.mjs --dosyalar          # izlenen tüm dosyalar (elle denetim)
//
// Bilerek eklenen ve gizli olmayan bir satır yanlış alarm verirse satırın sonuna
// `gizli-anahtar-tara: izin` yorumu eklenir. Gerçek bir anahtar için bunu kullanmayın:
// anahtar ortam değişkenine (Vercel / .env) taşınır.

import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const IZIN_ISARETI = 'gizli-anahtar-tara: izin';

// Taranmayan dosyalar: kilit dosyaları ve ikili içerik
const ATLA = [/(^|\/)package-lock\.json$/, /(^|\/)pnpm-lock\.yaml$/, /\.(png|jpe?g|gif|webp|ico|mp4|mov|pdf|woff2?|ttf|zip)$/i];

function jwtRolu(jeton) {
  try {
    return JSON.parse(Buffer.from(jeton.split('.')[1], 'base64url').toString('utf8'))?.role || '';
  } catch {
    return '';
  }
}

const KURALLAR = [
  {
    ad: 'Supabase service_role JWT',
    desen: /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g,
    // anon JWT herkese açıktır; yalnız yetkili roller engellenir
    dogrula: (m) => ['service_role', 'supabase_admin'].includes(jwtRolu(m)),
  },
  { ad: 'Supabase gizli anahtarı (sb_secret_)', desen: /sb_secret_[A-Za-z0-9_-]{10,}/g },
  { ad: 'Meta erişim belirteci (EAA…)', desen: /EAA[A-Za-z0-9]{40,}/g },
  { ad: 'Özel anahtar (PEM)', desen: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/g },
  { ad: 'Google API anahtarı (AIza…)', desen: /AIza[0-9A-Za-z_-]{35}/g },
  { ad: 'Resend API anahtarı (re_…)', desen: /\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}/g },
  { ad: 'Apify belirteci (apify_api_…)', desen: /apify_api_[A-Za-z0-9]{20,}/g },
  { ad: 'OpenAI anahtarı (sk-…)', desen: /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}/g },
  { ad: 'GitHub belirteci', desen: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}/g },
  {
    ad: 'Koda yazılmış sır (anahtar/şifre ataması)',
    desen: /\b[A-Z0-9_]*(?:SERVICE_ROLE|SECRET|PASSWORD|PASSWD|PRIVATE_KEY|API_KEY|ACCESS_TOKEN|AUTH_TOKEN)[A-Z0-9_]*\s*[:=]\s*['"`]([^'"`\s]{24,})['"`]/g,
    // yer tutucular, sahte test değerleri ve ortam değişkeni okumaları geçer;
    // test dosyalarında bu genel kural uygulanmaz (belirli anahtar biçimleri yine yakalanır)
    genel: true,
    dogrula: (m, grup) => !/^(?:x+|\*+|\.\.\.|<[^>]*>|your[-_]|changeme)/i.test(grup || '')
      && !/mock|dummy|fake|test|example|placeholder|ornek|örnek|do_not_use/i.test(grup || '')
      && !/process\.env|import\.meta\.env|Deno\.env/.test(m),
  },
  {
    ad: 'Koda yazılmış şifre',
    desen: /(?:\b|_)(?:db_?)?(?:password|passwd|pwd|sifre|parola)\s*[:=]\s*(['"`])([^'"`\s${}<>]{8,})\1/gi,
    genel: true,
    dogrula: (m) => { const d = m.replace(/^[^'"`]*['"`]|['"`]$/g, ''); return /\d/.test(d) && /[A-Za-z]/.test(d) && !/mock|dummy|fake|test|example|placeholder|ornek|deneme|yerel/i.test(d); },
  },
  {
    ad: 'Bağlantı adresinde veritabanı şifresi',
    desen: /postgres(?:ql)?:\/\/[^\s:'"`]+:([^\s@'"`${}<>*]{6,})@(?!localhost|127\.0\.0\.1)/gi,
    genel: true,
  },
];

const TEST_DOSYASI = /(^|\/)(?:test_[^/]*|[^/]*\.(?:test|spec)\.[cm]?[jt]sx?)$|(^|\/)(?:tests?|__tests__)\//;

const ENV_DOSYASI = /(^|\/)\.env(\.[A-Za-z0-9_-]+)?$/;
const ENV_IZINLI = /(^|\/)\.env\.(example|sample|ornek)$/;

/** Bir satırdaki bulgular: [{ kural, ornek }] (örnek yalnız uzunluk içerir: günlükler herkese açık olabilir). */
export function satirTara(satir, dosya = '') {
  if (satir.includes(IZIN_ISARETI)) return [];
  const testDosyasi = TEST_DOSYASI.test(dosya);
  const bulgular = [];
  for (const kural of KURALLAR) {
    if (kural.genel && testDosyasi) continue;
    kural.desen.lastIndex = 0;
    for (const m of satir.matchAll(kural.desen)) {
      if (kural.dogrula && !kural.dogrula(m[0], m[1])) continue;
      bulgular.push({ kural: kural.ad, ornek: `(${m[0].length} karakter)` });
    }
  }
  return bulgular;
}

/** git diff -U0 çıktısındaki eklenen satırları tarar. */
export function farkTara(fark) {
  const sonuc = [];
  let dosya = null;
  let satirNo = 0;
  for (const satir of fark.split('\n')) {
    if (satir.startsWith('+++ ')) {
      dosya = satir.slice(4).replace(/^b\//, '');
      if (dosya === '/dev/null') dosya = null;
      continue;
    }
    const baslik = satir.match(/^@@ -\d+(?:,\d+)? \+(\d+)/);
    if (baslik) { satirNo = Number(baslik[1]); continue; }
    if (!dosya || ATLA.some((d) => d.test(dosya))) continue;
    if (satir.startsWith('+') && !satir.startsWith('+++')) {
      for (const b of satirTara(satir.slice(1), dosya)) sonuc.push({ dosya, satir: satirNo, ...b });
      satirNo += 1;
    }
  }
  return sonuc;
}

/** Eklenen .env dosyaları (örnek dosyalar hariç). */
export function envDosyalari(dosyalar) {
  return dosyalar.filter((d) => ENV_DOSYASI.test(d) && !ENV_IZINLI.test(d));
}

const git = (...arg) => execFileSync('git', arg, { encoding: 'utf8', maxBuffer: 1024 * 1024 * 512 });

function calistir(argv) {
  const mod = argv[0] || '--staged';
  let bulgular = [];
  let envler = [];
  if (mod === '--staged') {
    bulgular = farkTara(git('diff', '--cached', '-U0', '--no-color', '--no-ext-diff'));
    envler = envDosyalari(git('diff', '--cached', '--name-only', '--diff-filter=A').split('\n').filter(Boolean));
  } else if (mod === '--aralik') {
    const aralik = argv[1];
    if (!aralik) throw new Error('--aralik A..B gerekli');
    // Commit commit bakılır: aynı push'ta eklenip silinen anahtar da geçmişte kalır, yakalanmalı
    bulgular = farkTara(git('log', '-p', '-U0', '--format=', '--no-color', '--no-ext-diff', aralik));
    envler = [...new Set(envDosyalari(git('log', '--format=', '--name-only', '--diff-filter=A', aralik).split('\n').filter(Boolean)))];
  } else if (mod === '--dosyalar') {
    const dosyalar = git('ls-files').split('\n').filter(Boolean);
    envler = envDosyalari(dosyalar);
    for (const dosya of dosyalar) {
      if (ATLA.some((d) => d.test(dosya))) continue;
      let icerik;
      try { icerik = git('show', `HEAD:${dosya}`); } catch { continue; }
      icerik.split('\n').forEach((s, i) => { for (const b of satirTara(s, dosya)) bulgular.push({ dosya, satir: i + 1, ...b }); });
    }
  } else {
    throw new Error(`Bilinmeyen seçenek: ${mod}`);
  }

  if (!bulgular.length && !envler.length) {
    console.log('gizli-anahtar-tara: temiz');
    return 0;
  }
  console.error('\ngizli-anahtar-tara: GİZLİ ANAHTAR BULUNDU, işlem durduruldu.\n');
  for (const b of bulgular) console.error(`  ${b.dosya}:${b.satir}  ${b.kural}  ${b.ornek}`);
  for (const d of envler) console.error(`  ${d}  .env dosyası depoya eklenemez`);
  console.error('\nAnahtarı koddan çıkarıp ortam değişkenine (Vercel / .env) taşıyın.');
  console.error('Anahtar daha önce bir commit\'e girdiyse geçersiz sayın ve yenileyin.');
  console.error(`Gizli olmayan bir satır yanlışlıkla yakalandıysa satır sonuna "${IZIN_ISARETI}" yorumu ekleyin.\n`);
  return 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  try {
    process.exitCode = calistir(process.argv.slice(2).map((a) => a.trim()));
  } catch (e) {
    console.error(`gizli-anahtar-tara: ${e.message}`);
    process.exitCode = 2;
  }
}
