import test from 'node:test'
import assert from 'node:assert/strict'
import { schedule, summary, fixture, report } from './model.mjs'
test('Balance and paired targets over 100 seeds', () => {
  for (let seed = 0; seed < 100; seed++) {
    const rows = schedule(seed, 24)
    for (let i = 0; i < 48; i += 8) {
      const block = rows.slice(i, i + 8)
      for (const mode of ['Cued', 'Plain']) {
        const subset = block.filter((x) => x.layout === mode)
        assert.equal(subset.length, 4)
        assert.equal(subset.filter((r) => r.target >= 0).length, 2)
      }
      for (let j = 0; j < 4; j++) {
        const a = block[j],
          b = block.slice(4).find((x) => x.pair === a.pair)
        assert.ok(block.indexOf(b) - j > 1)
        assert.notEqual(a.layout, b.layout)
        assert.equal(a.target < 0, b.target < 0)
        if (a.target >= 0) assert.notEqual(a.target, b.target)
      }
    }
  }
})
test('Seed replay and invalid design', () => {
  assert.deepEqual(schedule(8), schedule(8))
  assert.throws(() => schedule(1, 5))
})
test('Time differences exclude incorrect trials', () => {
  const r = summary(fixture())
  assert.equal(r.diffs.length, 7)
  assert.equal(r.median, 231)
  assert.deepEqual(r.interval, [189, 325])
  assert.equal(report().length, 17)
})
test('Timeouts are errors on absent and present trials', () => {
  const r = summary(fixture().map((x) => ({ ...x, answer: -1 })))
  assert.equal(r.median, null)
  assert.equal(r.interval, null)
  for (const g of r.groups) {
    assert.equal(g.timeouts, 8)
    assert.equal(g.misses, 4)
    assert.equal(g.correct, 0)
  }
})
test('False alarms and unmatched trials tracked', () => {
  const r = summary([
    { pair: 1, layout: 'Plain', target: -1, answer: 1, ms: 400 },
  ])
  assert.equal(r.groups[0].falseAlarms, 1)
  assert.equal(r.diffs.length, 0)
})
