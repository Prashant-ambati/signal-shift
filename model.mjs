function rng(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
// Balance present/absent and which layout appears first within each block of four pairs.
export function schedule(seed, pairs = 8) {
  if (!Number.isInteger(pairs) || pairs < 4 || pairs % 4)
    throw Error('Use multiples of four pairs')
  const rand = rng(seed),
    trials = []
  for (let j = 0; j < pairs; j += 4) {
    const order = [0, 1, 2, 3]
    for (let i = 3; i > 0; i--) {
      const k = Math.floor(rand() * (i + 1))
      ;[order[i], order[k]] = [order[k], order[i]]
    }
    for (const x of order) {
      const pair = trials.length / 2 + 1,
        target = x < 2 ? Math.floor(rand() * 16) : -1
      const offset = 1 + Math.floor(rand() * 15)
      for (let k = 0; k < 2; k++)
        trials.push({
          seed,
          pair,
          layout: (x + k) % 2 ? 'Cued' : 'Plain',
          target: target < 0 ? -1 : (target + k * offset) % 16,
        })
    }
    // Separate matches by at least one intervening trial. Keep the
    // assigned within-pair order while randomizing the second half.
    const block = trials.splice(-8)
    const second = [1, 3, 5, 7]
    do {
      for (let i = 3; i > 0; i--) {
        const k = Math.floor(rand() * (i + 1))
        ;[second[i], second[k]] = [second[k], second[i]]
      }
    } while (second[0] === 7)
    trials.push(...[0, 2, 4, 6, ...second].map((i) => block[i]))
  }
  return trials
}
export function summary(rows) {
  const groups = ['Plain', 'Cued'].map((layout) => {
    const a = rows.filter((r) => r.layout === layout)
    const hits = a.filter((r) => r.target >= 0 && r.answer === 1).length
    const misses = a.filter((r) => r.target >= 0 && r.answer !== 1).length
    const falseAlarms = a.filter((r) => r.target < 0 && r.answer === 1).length
    const timeouts = a.filter((r) => r.answer === -1).length
    const correct = a.filter((r) => r.answer === Number(r.target >= 0))
    return {
      layout,
      hits,
      misses,
      falseAlarms,
      timeouts,
      total: a.length,
      correct: correct.length,
    }
  })
  const diffs = []
  for (const id of new Set(rows.map((r) => r.pair))) {
    const pair = rows.filter(
      (r) => r.pair === id && r.answer === Number(r.target >= 0),
    )
    const a = pair.find((r) => r.layout === 'Plain'),
      b = pair.find((r) => r.layout === 'Cued')
    if (a && b) diffs.push(a.ms - b.ms)
  }
  const median = (a) => {
    const b = a.slice().sort((x, y) => x - y)
    return (b[Math.floor(b.length / 2)] + b[Math.floor((b.length - 1) / 2)]) / 2
  }
  let interval = null
  if (diffs.length >= 6) {
    const rand = rng(1001)
    const b = Array.from({ length: 4000 }, () =>
      median(diffs.map(() => diffs[Math.floor(rand() * diffs.length)])),
    ).sort((x, y) => x - y)
    interval = [b[99], b[3899]]
  }
  return {
    groups,
    diffs,
    median: diffs.length ? median(diffs) : null,
    interval,
  }
}
export function fixture() {
  return schedule(72).map((x, i) => ({
    ...x,
    answer: i === 3 ? Number(x.target < 0) : Number(x.target >= 0),
    ms: (x.layout === 'Cued' ? 480 : 690) + ((i * 73) % 240),
  }))
}
export function report(rows = fixture()) {
  const keys = ['seed', 'pair', 'layout', 'target', 'answer', 'ms']
  return [keys, ...rows.map((r) => keys.map((k) => r[k]))]
}
