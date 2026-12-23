import { analyze } from './display.mjs'
const $ = (s) => document.querySelector(s)
const controls = $('#controls'),
  plot = $('#plot'),
  info = $('#insight'),
  panel = $('#analysis')
let rows = []
function sliders(names, initial, bounds, update) {
  const query = new URLSearchParams(location.search)
  names.forEach((name, i) => {
    const [min, max, step] = bounds[i],
      x = query.get('v' + i)
    const value =
      x !== null && Number.isFinite(+x) && +x >= min && +x <= max
        ? +x
        : initial[i]
    controls.insertAdjacentHTML(
      'beforeend',
      '<label>' +
        name +
        '<output></output><input type="range" value="' +
        value +
        '" min="' +
        min +
        '" max="' +
        max +
        '" step="' +
        step +
        '"></label>',
    )
  })
  const inputs = [...controls.querySelectorAll('input')]
  function change() {
    const args = inputs.map((el) => {
      el.previousElementSibling.value = el.value
      return +el.value
    })
    update(args)
  }
  inputs.forEach((el, i) => {
    el.oninput = change
    el.onchange = () => {
      const u = new URL(location.href)
      inputs.forEach((v, k) => u.searchParams.set('v' + k, v.value))
      history.replaceState(null, '', u)
    }
  })
  change()
}
function metrics(values) {
  $('#metrics').innerHTML = values
    .map(
      ([k, v]) =>
        '<div><small>' + k + '</small><strong>' + v + '</strong></div>',
    )
    .join('')
}
function bar(name, v, max, text) {
  return (
    '<div class="row"><span>' +
    name +
    '</span><b>' +
    text +
    '</b></div><div class="scale"><i style="width:' +
    (100 * v) / (max || 1) +
    '%"></i></div>'
  )
}
function svg(content, label) {
  return (
    '<svg role="img" aria-label="' +
    label +
    '" viewBox="0 0 640 260" fill="#eefafa" font-size="15">' +
    content +
    '</svg>'
  )
}
$('#reset').onclick = () => location.assign(location.pathname)
$('#csv').onclick = () => {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([rows.map((r) => r.join(',')).join('\n') + '\n'], {
      type: 'text/csv',
    }),
  )
  a.download = document.title.split(' ·')[0] + '.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
import { schedule, summary, fixture, report } from './model.mjs'
let trials = [],
  records = [],
  active = false,
  onset = 0,
  timer,
  frame,
  running = false
controls.innerHTML =
  '<label>Session length<select id="pairs"><option value="8">16 trials</option><option value="16">32 trials</option><option value="24">48 trials</option></select></label><button id="start">Start experiment</button>'
function results(data, demo) {
  analyze([data, demo])
  rows = report(data)
  const s = summary(data)
  $('#sweep').textContent =
    (demo ? 'Simulated' : 'Recorded') +
    ' trials · ' +
    s.groups
      .map((g) => {
        const a = data
          .filter((r) => r.layout === g.layout && r.answer !== -1)
          .map((r) => r.ms)
          .sort((a, b) => a - b)
        return (
          g.layout +
          ' 90th percentile response time with errors included and timeouts excluded · ' +
          (a.length ? a[Math.ceil(a.length * 0.9) - 1] + ' ms' : 'unavailable')
        )
      })
      .join(' / ')
  $('#kicker').textContent = demo
    ? 'EXAMPLE ONLY / SIMULATED RESPONSES'
    : 'YOUR SESSION / UNSAVED UNTIL YOU SAVE A SNAPSHOT'
  metrics([
    ['Plain − cued median', s.median === null ? '—' : s.median + ' ms'],
    ['Correct pairs', s.diffs.length],
    ['95% bootstrap', s.interval ? s.interval.join(' to ') + ' ms' : 'Too few'],
  ])
  plot.innerHTML =
    '<div class="board">' +
    Array.from({ length: 16 }, (_, i) =>
      i === 6 ? '<span class="cue">81</span>' : '<span>18</span>',
    ).join('') +
    '</div>'
  info.innerHTML =
    '<p>Look for <b>81</b> among 18s. Choose Present or Absent within 4 seconds. Half the trials add a border and color cue to the target. Use P or A on a keyboard.</p><small>Positive differences mean faster correct responses with the cue. Compare error counts before interpreting speed.</small>'
  panel.innerHTML =
    '<h2>' +
    (demo ? 'Example' : 'Session') +
    ' accuracy and timing</h2><div class="scroll"><table><thead><tr><th>Layout</th><th>Correct</th><th>Hits</th><th>Misses</th><th>False alarms</th><th>Timeouts</th></tr></thead><tbody>' +
    s.groups
      .map(
        (x) =>
          '<tr><td>' +
          x.layout +
          '</td><td>' +
          x.correct +
          '/' +
          x.total +
          '</td><td>' +
          x.hits +
          '</td><td>' +
          x.misses +
          '</td><td>' +
          x.falseAlarms +
          '</td><td>' +
          x.timeouts +
          '</td></tr>',
      )
      .join('') +
    '</tbody></table></div><p>Matched differences in ms · both responses correct</p>' +
    (s.diffs.join(' · ') || 'No qualifying pairs') +
    '<p>Timeouts on present trials also count as misses. Export the CSV before resetting.</p>'
}
function stop() {
  running = active = false
  clearTimeout(timer)
  cancelAnimationFrame(frame)
  document.body.classList.remove('test')
  if (records.length) results(records, false)
  else results(fixture(), true)
  window.scrollTo(0, 0)
}
function next() {
  active = false
  if (records.length === trials.length) {
    stop()
    return
  }
  const trial = trials[records.length]
  $('#kicker').textContent =
    'TRIAL ' + (1 + records.length) + ' OF ' + trials.length + ' · FIND 81'
  $('#metrics').innerHTML = ''
  plot.innerHTML =
    '<div class="board">' + '<span>·</span>'.repeat(16) + '</div>'
  info.innerHTML =
    '<div class="actions"><button id="yes" disabled>Present · P</button><button id="no" disabled>Absent · A</button></div><p><button class="secondary" id="stop">End session</button></p>'
  $('#yes').onclick = () => answer(1)
  $('#no').onclick = () => answer(0)
  $('#stop').onclick = stop
  timer = setTimeout(() => {
    frame = requestAnimationFrame(() => {
      plot.querySelectorAll('span').forEach((el, j) => {
        el.textContent = j === trial.target ? '81' : '18'
        if (j === trial.target && trial.layout === 'Cued') el.className = 'cue'
      })
      $('#yes').disabled = $('#no').disabled = false
      onset = performance.now()
      active = true
      timer = setTimeout(() => answer(-1), 4000)
    })
  }, 450)
}
function answer(a) {
  if (!active) return
  const elapsed = performance.now() - onset
  active = false
  clearTimeout(timer)
  records.push({
    ...trials[records.length],
    answer: elapsed >= 4000 ? -1 : a,
    ms: Math.min(4000, Math.round(elapsed)),
  })
  next()
}
$('#start').onclick = () => {
  trials = schedule(
    crypto.getRandomValues(new Uint32Array(1))[0],
    +$('#pairs').value,
  )
  records = []
  running = true
  document.body.classList.add('test')
  window.scrollTo(0, 0)
  next()
}
document.addEventListener('keydown', (e) => {
  if (!e.repeat && active && ['p', 'a'].includes(e.key.toLowerCase()))
    answer(Number(e.key.toLowerCase() === 'p'))
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && running) stop()
})
results(fixture(), true)
