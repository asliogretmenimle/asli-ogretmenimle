import { SUPABASE_ANON_KEY, SUPABASE_URL, cmsEnabled } from './config'
import { PUBLIC_COLUMNS, type CmsEntry } from './types'

const headers = () => ({ apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` })

async function get<T>(path: string, timeoutMs: number): Promise<T> {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: headers(), signal: ctrl.signal })
    if (!r.ok) throw new Error(`CMS ${r.status}: ${await r.text().catch(() => '')}`)
    return (await r.json()) as T
  } finally {
    clearTimeout(t)
  }
}

/** Yayındaki sitede CDN önbellekli uç nokta kullanılabilir mi? (yerel geliştirmede ve derlemede yok) */
const useEdgeCache = () => {
  try {
    return typeof window !== 'undefined' && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)
  } catch {
    return false
  }
}

async function fromEdgeCache(timeoutMs: number): Promise<CmsEntry[] | null> {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), timeoutMs)
  try {
    const r = await fetch('/api/cms', { signal: ctrl.signal })
    if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) return null
    const data = (await r.json()) as unknown
    return Array.isArray(data) ? (data as CmsEntry[]) : null
  } catch {
    return null
  } finally {
    clearTimeout(t)
  }
}

/**
 * Yayındaki tüm kayıtlar (HTML hariç). Supabase bağlı değilse boş liste.
 * Ziyaretçiler önce CDN önbellekli /api/cms'e gider (Supabase'e her ziyarette istek atılmaz);
 * `fresh` (panel, önizleme) ya da uç nokta yoksa Supabase'den doğrudan okunur.
 */
export async function fetchPublishedEntries(timeoutMs = 6000, fresh = false): Promise<CmsEntry[]> {
  if (!cmsEnabled) return []
  if (!fresh && useEdgeCache()) {
    const cached = await fromEdgeCache(Math.min(timeoutMs, 4000))
    if (cached) return cached
  }
  return get<CmsEntry[]>(`cms_entries?select=${PUBLIC_COLUMNS}&status=eq.published&order=updated_at.asc&limit=5000`, timeoutMs)
}

const htmlCache = new Map<string, Promise<string>>()

/** Paneldeki önizleme: kaydedilmemiş HTML (kayıt kimliği → HTML) */
export const previewHtml = new Map<string, string>()

/** Stüdyo'da üretilmiş öğenin HTML'i (öğe sayfası açılınca) */
export function fetchEntryHtml(id: string): Promise<string> {
  const draft = previewHtml.get(id)
  if (draft !== undefined) return Promise.resolve(draft)
  let p = htmlCache.get(id)
  if (!p) {
    p = get<{ html: string | null }[]>(`cms_entries?select=html&id=eq.${encodeURIComponent(id)}`, 15000).then((rows) => rows[0]?.html ?? '')
    p.catch(() => htmlCache.delete(id))
    htmlCache.set(id, p)
  }
  return p
}
