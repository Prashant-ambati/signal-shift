import test from 'node:test'
import assert from 'node:assert/strict'
import { compare, exact } from './research.mjs'
import { fixture } from './model.mjs'
test('Exact error test agrees with hand enumeration', () => {
  assert.equal(exact(0, 0), 1)
  assert.equal(exact(0, 5), 0.0625)
  assert.equal(exact(6, 1), 0.125)
  assert.equal(exact(1, 6), exact(6, 1))
})
test('Synthetic speed advantage crosses zero at 819 ms', () => {
  const r = fixture()
  assert.equal(compare(r, 819)[1][7], 0)
  assert.equal(compare(r, 2000)[1][7], -295.25)
  assert.equal(compare(r, 5000)[0][7], compare(r, 0)[0][7])
})
test('Partial and shuffled sessions preserve matching', () => {
  const x = fixture()
  assert.deepEqual(compare(x.slice().reverse()), compare(x))
  assert.deepEqual(compare(x.slice(0, 1)), [])
  assert.equal(
    compare(x.slice(0, -1)).reduce((s, r) => s + r[2], 0),
    7,
  )
})
test('Timeouts are charged once', () => {
  const x = fixture().map((r) => ({ ...r, ms: 4000, answer: -1 }))
  assert.ok(
    compare(x, 500).every((r) => r[5] === 4500 && r[8] === 0 && r[9] === 1),
  )
})
