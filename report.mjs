import { report } from './model.mjs'
const rows = report()
console.log(rows.map((r) => r.join(',')).join('\n'))
