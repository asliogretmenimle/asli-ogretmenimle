/** LGS puanlaması: 3 yanlış 1 doğruyu götürür, kazanım bazlı döküm */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cleanExam, level, scoreExam } from '../src/components/exam/score.ts'

const qs = [{ outcome: 'MAT.8.1.1' }, { outcome: 'MAT.8.1.1' }, { outcome: 'MAT.8.1.2' }, { outcome: 'MAT.8.1.2' }, { outcome: 'MAT.8.1.2' }, { outcome: 'MAT.8.1.3' }]
const key = [0, 1, 2, 3, 0, 1]

test('net ve doğru/yanlış/boş sayıları', () => {
  const s = scoreExam(qs, key, [0, 1, 0, 0, 0, null])
  assert.equal(s.correct, 3)
  assert.equal(s.wrong, 2)
  assert.equal(s.blank, 1)
  assert.equal(s.net, 2.33)
  assert.equal(s.percent, 39)
})

test('kazanım dökümü', () => {
  const s = scoreExam(qs, key, [0, 1, 0, 0, 0, null])
  const byCode = Object.fromEntries(s.byOutcome.map((r) => [r.code, r]))
  assert.deepEqual([byCode['MAT.8.1.1'].correct, byCode['MAT.8.1.1'].total], [2, 2])
  assert.deepEqual([byCode['MAT.8.1.2'].correct, byCode['MAT.8.1.2'].wrong], [1, 2])
  assert.equal(byCode['MAT.8.1.3'].blank, 1)
  assert.equal(level(byCode['MAT.8.1.1']).tone, 'ok')
  assert.equal(level(byCode['MAT.8.1.2']).tone, 'bad')
})

test('net eksiye düşse de başarı yüzdesi 0 olur', () => {
  const s = scoreExam(qs.slice(0, 3), key.slice(0, 3), [3, 3, 3])
  assert.equal(s.net, -1)
  assert.equal(s.percent, 0)
})

test('cleanExam: soru numarası ve şık harfi öneklerini siler', () => {
  const q = { text: 'Soru 1: (MAT.8.1.1 – Üslü ifadeler)\n\nHangisi doğrudur?', choices: ['A) 2', 'B) 3', 'C. 4', 'D) 5'], outcome: 'MAT.8.1.1', difficulty: 'kolay' as const, figure: null }
  const r = cleanExam({ questions: [q, { ...q, text: 'Bir merdiven 5 m', choices: ['Ayşe', 'Berk', 'Can', 'A) değil'] }] })
  assert.equal(r.questions[0].text, 'Hangisi doğrudur?')
  assert.deepEqual(r.questions[0].choices, ['2', '3', '4', '5'])
  assert.equal(r.questions[1].text, 'Bir merdiven 5 m')
  assert.deepEqual(r.questions[1].choices, ['Ayşe', 'Berk', 'Can', 'değil'])
})
