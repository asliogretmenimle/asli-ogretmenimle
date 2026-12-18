/**
 * src/data/guideIndex.gen.ts dosyasını src/data/guides.ts'ten üretir (bkz. src/data/guideIndex.ts).
 * `pnpm dev` ve `pnpm build` önce bunu çalıştırır; içerik değişmediyse dosyaya dokunmaz.
 * --check: dosya güncel değilse hata verir (CI).
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { guides } from '../src/data/guides.ts'
import { toGuideMeta } from '../src/data/guideIndex.ts'

const file = new URL('../src/data/guideIndex.gen.ts', import.meta.url)
const out = `// OTOMATİK ÜRETİLİR: scripts/gen-guide-index.ts (pnpm dev / pnpm build çalıştırır). Elle düzenlemeyin.
import type { GuideMeta } from './guideIndex'

export const GUIDE_INDEX: GuideMeta[] = ${JSON.stringify(guides.map(toGuideMeta), null, 2)}
`
let cur = ''
try {
  cur = readFileSync(file, 'utf8')
} catch {
  /* ilk üretim */
}
if (cur === out) {
  console.log('guideIndex.gen.ts güncel')
} else if (process.argv.includes('--check')) {
  console.error('src/data/guideIndex.gen.ts güncel değil: `pnpm gen` çalıştırıp dosyayı commit edin.')
  process.exit(1)
} else {
  writeFileSync(file, out)
  console.log(`guideIndex.gen.ts yazıldı (${guides.length} rehber)`)
}
