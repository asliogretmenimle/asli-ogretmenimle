/**
 * Konu anlatımlarının hafif dizini: listeler, arama, ana sayfa ve SEO başlıkları için yeterli alanlar.
 *
 * Tam rehber metinleri (giriş, bölümler, SSS: ~170 KB) yalnızca rehber sayfası, panel ve derleme
 * tarafından src/data/guides.ts üzerinden yüklenir; böylece her sayfanın indirdiği ana paket küçülür.
 * Dizin, scripts/gen-guide-index.ts ile guides.ts'ten üretilir (pnpm dev / build otomatik çalıştırır).
 * Paneldeki değişiklikler (cms/overlay.ts) hem bu dizine hem de yüklendiyse tam rehberlere uygulanır.
 */
import type { Guide } from './guides'
import { GUIDE_INDEX } from './guideIndex.gen'

export type GuideMeta = Pick<Guide, 'slug' | 'title' | 'seoTitle' | 'description' | 'grades' | 'outcomes' | 'tools' | 'games' | 'interactions'> & {
  /** Girişin başı (site içi arama için) */
  summary: string
}

/** Rehber (ya da panelden gelen yama sonrası nesne) → dizin kaydı */
export function toGuideMeta(g: Partial<Guide> & { slug: string; summary?: string }): GuideMeta {
  const m: GuideMeta = {
    slug: g.slug,
    title: g.title ?? g.slug,
    seoTitle: g.seoTitle ?? g.title ?? g.slug,
    description: g.description ?? '',
    grades: g.grades ?? [],
    outcomes: g.outcomes ?? [],
    summary: typeof g.intro === 'string' ? g.intro.slice(0, 240) : (g.summary ?? ''),
  }
  if (g.tools?.length) m.tools = g.tools
  if (g.games?.length) m.games = g.games
  if (g.interactions?.length) m.interactions = g.interactions
  return m
}

/** Overlay yerinde günceller */
export const guideIndex: GuideMeta[] = GUIDE_INDEX.slice()
export const guideIndexBySlug = Object.fromEntries(guideIndex.map((g) => [g.slug, g])) as Record<string, GuideMeta>

/** Rehber metinlerinin son gözden geçirilme tarihi (yapılandırılmış veride dateModified) */
export const guidesUpdated = '2026-11-09'

/** Tam rehberler yüklendiyse (rehber sayfası, panel, derleme): SSS gibi ayrıntılar için */
export const fullGuides: { bySlug: Record<string, Guide> | null } = { bySlug: null }
