import { fixture } from './model.mjs'
export const headers = [
  'penalty_ms',
  'target_present',
  'complete_pairs',
  'plain_errors',
  'cued_errors',
  'plain_loss',
  'cued_loss',
  'gain_ms',
  'discordant_pairs',
  'exact_p',
]
export function exact(a, b) {
  const n = a + b
  let p = 2 ** -n,
    tail = p
  for (let i = 1; i <= Math.min(a, b); i++) {
    p *= (n - i + 1) / i
    tail += p
  }
  return Math.min(1, 2 * tail)
}
export function compare(data = fixture(), penalty = 2000) {
  if (!Number.isFinite(penalty) || penalty < 0) throw Error('Invalid penalty')
  const result = []
  for (const present of [0, 1]) {
    let n = 0,
      A = 0,
      B = 0,
      both = 0,
      plain = 0,
      cued = 0
    for (const pair of new Set(data.map((r) => r.pair))) {
      const match = data.filter((r) => r.pair === pair)
      const a = match.find((r) => r.layout === 'Plain'),
        b = match.find((r) => r.layout === 'Cued')
      if (!a || !b || Number(a.target >= 0) !== present) continue
      if (b.target >= 0 !== a.target >= 0 || match.length !== 2)
        throw Error('Invalid pair')
      const x = Number(a.answer !== present),
        y = Number(b.answer !== present)
      n++
      A += x
      B += y
      both += x * y
      plain += a.ms + penalty * x
      cued += b.ms + penalty * y
    }
    if (n)
      result.push([
        penalty,
        present,
        n,
        A,
        B,
        plain / n,
        cued / n,
        (plain - cued) / n,
        A + B - 2 * both,
        exact(A - both, B - both),
      ])
  }
  return result
}
export const settings = ['Error penalty · equivalent ms', 0, 5000, 100, 2000]
export function view([data, demo], penalty) {
  const rows = compare(data, penalty),
    positive = rows.find((r) => r[1] === 1)
  const title = !positive
    ? 'No complete target-present pairs'
    : Math.abs(positive[7]).toFixed(0) +
      ' ms ' +
      (positive[7] > 0
        ? 'in favor of cues'
        : positive[7] < 0
          ? 'in favor of plain'
          : 'difference')
  return {
    rows,
    title,
    summary:
      (demo ? 'Synthetic example' : 'This session') +
      ' · headline uses target-present pairs only. Loss = response time + chosen penalty for an error or timeout.',
    chart: rows.map((r) => [
      r[1] ? 'Target present' : 'Target absent',
      r[5],
      r[6],
    ]),
    legend: ['Plain', 'Cued'],
    columns: [
      'Target',
      'Pairs',
      'Plain errors',
      'Cued errors',
      'Gain (ms)',
      'Discordant',
      'Exact p',
    ],
    table: rows.map((r) => [
      r[1] ? 'Present' : 'Absent',
      r[2],
      r[3],
      r[4],
      r[7].toFixed(1),
      r[8],
      r[9].toFixed(3),
    ]),
  }
}
export const reference = () =>
  Array.from({ length: 51 }, (_, i) => compare(fixture(), 100 * i)).flat()
