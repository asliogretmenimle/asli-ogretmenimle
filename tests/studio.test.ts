/** Stüdyo yardımcıları: düzenleme eşleştirme ve parça parça kayıt planı */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { applyEdits, findLoose, planSave, type StudioSession, type StudioVersion } from '../src/admin/studio/model.ts'

test('findLoose: birebir eşleşme', () => {
  assert.deepEqual(findLoose('abc <div>x</div> def', '<div>x</div>'), { index: 4, length: 12 })
})

test('findLoose: girinti / satır sonu farkı tolere edilir', () => {
  const html = '<style>\n    .a {\n      color: red;\n    }\n</style>'
  const at = findLoose(html, '.a {\n  color: red;\n}')
  assert.ok(at)
  assert.equal(html.slice(at.index, at.index + at.length), '.a {\n      color: red;\n    }')
})

test('findLoose: metin farklıysa bulunmaz, çok kısa parça bulanık aranmaz', () => {
  assert.equal(findLoose('<p>merhaba dünya</p>', 'merhaba  evren'), null)
  assert.equal(findLoose('a  b', 'a b'), null)
})

test('applyEdits: başarılıları uygular, bulunamayanları döndürür', () => {
  const { html, failed } = applyEdits('<h1>Eski</h1>\n<p>Gövde</p>', [
    { find: '<h1>Eski</h1>', replace: '<h1>Yeni</h1>' },
    { find: '<span>yok</span>', replace: 'x' },
  ])
  assert.equal(html, '<h1>Yeni</h1>\n<p>Gövde</p>')
  assert.equal(failed.length, 1)
  assert.equal(failed[0].find, '<span>yok</span>')
})

const v = (html: string): StudioVersion => ({ html, meta: {} as StudioVersion['meta'], at: '2026-01-01' })
const session = (over: Partial<StudioSession> = {}): StudioSession => ({
  id: 's1',
  title: 'T',
  kind: 'game',
  grade: 3,
  messages: [],
  versions: [],
  current: -1,
  entry_id: null,
  updated_at: '',
  ...over,
})

test('planSave: değişiklik yoksa adım yok', () => {
  const s = session()
  assert.deepEqual(planSave(s, s), [])
})

test('planSave: yeni mesaj yalnızca messages alanını gönderir (sürümler gitmez)', () => {
  const a = session({ versions: [v('<big>')], current: 0 })
  const b = { ...a, messages: [{ role: 'user' as const, text: 'x', at: '' }] }
  const steps = planSave(a, b)!
  assert.equal(steps.length, 1)
  assert.deepEqual(Object.keys(steps[0].p_fields), ['messages'])
  assert.equal(steps[0].p_version, null)
})

test('planSave: yeni sürüm tek sürüm olarak eklenir', () => {
  const a = session({ versions: [v('1')], current: 0 })
  const nv = v('2')
  const b = { ...a, versions: [...a.versions, nv], current: 1 }
  const steps = planSave(a, b)!
  assert.equal(steps.length, 1)
  assert.equal(steps[0].p_version_index, 1)
  assert.equal(steps[0].p_version, nv)
  assert.deepEqual(steps[0].p_fields, { current: 1 })
})

test('planSave: sürüm silindiyse tam kayıt (null)', () => {
  const a = session({ versions: [v('1'), v('2')] })
  assert.equal(planSave(a, { ...a, versions: [a.versions[0]] }), null)
  assert.equal(planSave(null, a), null)
})
