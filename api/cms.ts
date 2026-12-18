/**
 * Yayındaki CMS kayıtları, Vercel CDN önbelleğinden.
 *
 * Eskiden her ziyaretçi her sayfa açılışında Supabase'e doğrudan istek atıyordu. Bu uç nokta aynı sorguyu
 * yapar ama cevabı CDN'de 60 sn saklar (süresi dolunca arka planda yeniler): Supabase'e trafikten bağımsız
 * olarak bölge başına dakikada en fazla ~1 istek gider. Paneldeki değişiklik en geç ~1 dakikada siteye yansır.
 * İstemci bu uç noktaya ulaşamazsa (yerel geliştirme vb.) Supabase'e doğrudan bağlanır (src/cms/fetch.ts).
 */
export const config = { runtime: 'edge' }

declare const process: { env: Record<string, string | undefined> }

// Tarayıcıdaki koda gömülü olanla aynı (açık) publishable anahtar; erişimi RLS sınırlar
const URL = (process.env.VITE_SUPABASE_URL || 'https://swwfgmgxqqmynmjpchxv.supabase.co').replace(/\/+$/, '')
const KEY = process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_OhOWn-lo3T5hQQ1vKs0fYA_XVPYkD6Z'
const COLUMNS = 'id,kind,ref,origin,status,hidden,data,grade,updated_at'

export default async function handler(): Promise<Response> {
  try {
    const r = await fetch(`${URL}/rest/v1/cms_entries?select=${COLUMNS}&status=eq.published&order=updated_at.asc&limit=5000`, {
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}` },
    })
    if (!r.ok) return new Response(JSON.stringify({ error: `supabase ${r.status}` }), { status: 502, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
    return new Response(await r.text(), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        // Tarayıcı her seferinde sorar (localStorage zaten önbellek), CDN 60 sn tutar ve bayatken bile hızlı cevap verir
        'Cache-Control': 'public, max-age=0, must-revalidate',
        'CDN-Cache-Control': 'public, s-maxage=60, stale-while-revalidate=86400, stale-if-error=86400',
        'Vercel-CDN-Cache-Control': 'public, s-maxage=60, stale-while-revalidate=86400, stale-if-error=86400',
      },
    })
  } catch (e) {
    return new Response(JSON.stringify({ error: String(e) }), { status: 502, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
  }
}
