/** AI belgeleri: paralel deneme bölüşümü ve canlı (yarım) belge çözümü */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { defaultExamSettings, examPartContext, examParts, type ExamSettings } from '../src/admin/docs/model.ts'
import { cleanPartTitle, fillPlan, mergeExam, partialDoc, partSizes, thoughtTitle } from '../src/admin/docs/liveDoc.ts'

const seeded = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

test('examParts: 20 soru 5 parçaya; zorluk, harf ve kazanımlar dengeli', () => {
  const s = defaultExamSettings()
  const parts = examParts(s, seeded())
  assert.equal(parts.length, 5)
  assert.deepEqual(
    parts.map((p) => p.to - p.from + 1),
    partSizes(20, 5),
  )
  assert.equal(parts[0].from, 1)
  assert.equal(parts.at(-1)!.to, 20)
  const diffs = parts.flatMap((p) => p.difficulty)
  assert.equal(diffs.filter((d) => d === 'kolay').length, 6)
  assert.equal(diffs.filter((d) => d === 'orta').length, 10)
  assert.equal(diffs.filter((d) => d === 'zor').length, 4)
  const letters = parts.flatMap((p) => p.answers)
  for (const L of 'ABCD') assert.equal(letters.filter((x) => x === L).length, 5)
  // Kazanımlar parçalar arasında tekrar etmez
  const codes = parts.flatMap((p) => p.outcomes)
  assert.equal(new Set(codes).size, codes.length)
  for (const p of parts) assert.ok(p.outcomes.length > 0)
})

test('examParts: az soru tek parça; az kazanım parçalar arasında paylaşılır', () => {
  const s: ExamSettings = { ...defaultExamSettings(), count: 5 }
  assert.equal(examParts(s).length, 1)
  const few: ExamSettings = { ...defaultExamSettings(), count: 13, outcomes: ['MAT.8.1.1', 'MAT.8.1.2'] }
  const parts = examParts(few, seeded(7))
  assert.deepEqual(
    parts.map((p) => p.to - p.from + 1),
    partSizes(13, parts.length),
  )
  for (const p of parts) assert.ok(p.outcomes.length > 0 && p.outcomes.every((c) => few.outcomes.includes(c)))
})

test('examPartContext: yalnızca parçanın soru sayısı, harfleri ve kazanımları', () => {
  const s = defaultExamSettings()
  const [p] = examParts(s, seeded())
  const ctx = examPartContext(s, p, 20)
  assert.match(ctx, /SORU SAYISI: 4/)
  assert.match(ctx, /1–4\. soruları/)
  assert.match(ctx, new RegExp(`DOĞRU CEVAP HARFLERİ.*${p.answers.join(', ')}`))
  assert.doesNotMatch(ctx, /SORU SAYISI: 20/)
})

test('canlı deneme: çıktının her kesim noktasında çökmeden, soru sırası bozulmadan çözülür', () => {
  const full = readFileSync(new URL('./fixtures/exam-part.json', import.meta.url), 'utf8').trim()
  let prevCount = 0
  let prevAnswered = 0
  for (let i = 1; i <= full.length; i++) {
    const d = mergeExam([partialDoc(full.slice(0, i))], { grade: 8, durationMin: 40, instructions: 'x' }, [4])
    assert.equal(d.questions.length, 4, 'yer tutucularla sabit uzunluk')
    const written = d.questions.filter((q) => q.text).length
    const answered = d.questions.filter((q) => q.answer !== undefined).length
    assert.ok(written >= prevCount, `yazılan soru geri gitmemeli (${i})`)
    assert.ok(answered >= prevAnswered, `cevaplanan geri gitmemeli (${i})`)
    for (const q of d.questions) assert.ok(q.figure === null || q.figure.trim().endsWith('</svg>'))
    prevCount = written
    prevAnswered = answered
  }
  const final = mergeExam([partialDoc(full)], { grade: 8, durationMin: 40, instructions: 'x' })
  assert.equal(final.questions.length, 4)
  assert.ok(final.questions.every((q) => q.answer !== undefined && q.choices.length === 4))
  assert.doesNotMatch(final.title, /Bölüm|Soru 1/)
})

test('mergeExam: paralel parçalar sırayla birleşir, süre/yönerge ayarlardan', () => {
  const part = (t: string, k: number) => ({ title: 'Deneme – Bölüm 2 (Soru 5–8)', grade: 8, durationMin: 99, instructions: 'model', questions: Array.from({ length: k }, (_, i) => ({ text: `${t}${i}`, choices: ['A) a', 'b', 'c', 'd'], answer: 1, explain: '', outcome: 'MAT.8.1.1', difficulty: 'kolay', figure: null })) })
  const d = mergeExam([part('x', 2), null, part('y', 1)], { grade: 8, durationMin: 40, instructions: 'ayar' }, [2, 2, 2])
  assert.deepEqual(
    d.questions.map((q) => q.text),
    ['x0', 'x1', '', '', 'y0', ''],
  )
  assert.equal(d.durationMin, 40)
  assert.equal(d.instructions, 'ayar')
  assert.equal(d.title, 'Deneme')
  assert.equal(d.questions[0].choices[0], 'a')
})

test('cleanPartTitle ve thoughtTitle', () => {
  assert.equal(cleanPartTitle('8. Sınıf LGS Matematik Deneme – Bölüm 1 (Soru 1–5)'), '8. Sınıf LGS Matematik Deneme')
  assert.equal(cleanPartTitle('Üslü İfadeler Denemesi'), 'Üslü İfadeler Denemesi')
  assert.equal(thoughtTitle('**Planning the exam**\n\nI need to…'), 'Planning the exam')
  assert.equal(thoughtTitle(''), '')
})

test('fillPlan: yarım plan güvenli varsayılanlarla dolar', () => {
  const d = fillPlan(partialDoc('{"reply":"","doc":{"title":"Elif","student":{"name":"Elif","grade":6},"goals":["Kes'))
  assert.equal(d.title, 'Elif')
  assert.equal(d.student.summary, '')
  assert.deepEqual(d.goals, ['Kes'])
  assert.deepEqual(d.sessions, [])
  assert.deepEqual(d.worksheet.sections, [])
  assert.equal(fillPlan(null).parentNote, '')
})
