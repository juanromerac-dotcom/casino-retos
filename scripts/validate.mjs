import fs from 'node:fs'
import { quiz, estimates } from '../supabase/functions/_shared/content/base.ts'
import * as p from '../supabase/functions/_shared/content/party.ts'
import words from '../supabase/functions/_shared/content/words.json' with { type: 'json' }
const norm = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/n\u0303/g, 'ñ')
    .replace(/\p{M}/gu, '')
    .replace(/[^a-zñ0-9\p{Extended_Pictographic}\p{Regional_Indicator}]/gu, '')
const errors = []
function unique(v, k) {
  const seen = new Set()
  for (const s of v) {
    const key = norm(s)
    if (!s.trim() || !key || seen.has(key)) errors.push(k + ' · Ausencia o duplicado · ' + s)
    seen.add(key)
  }
}
const all = []
for (const [id, rows] of Object.entries(quiz)) {
  for (const row of rows) {
    const [q, a, ...alt] = row.split('|')
    all.push(q)
    if (!a || !q || !alt.length) errors.push(row)
    if (estimates[id]) {
      if (alt.length !== 1 || !alt[0] || !Number.isFinite(+a)) errors.push(row)
    } else {
      if (alt.length !== (id === '30' ? 1 : 3)) errors.push(row)
      unique([a, ...alt], q)
    }
  }
}
unique(all, 'Enunciado')
for (const [k, v] of Object.entries(p)) unique(v, k)
unique(words, 'Vocabulario')
unique(
  quiz[106].map((q) => q.split('|')[1]),
  'Película',
)
for (const row of p.stories) {
  const [t, q, ...options] = row.split('|')
  if (options.length !== 4 || !q || t.length < 30) errors.push(row)
  unique(options, q)
}
unique(
  p.forbidden.map((q) => q.split(' · ')[0]),
  'Objetivo prohibido',
)
for (const row of p.forbidden) {
  const [q, t] = row.split(' · ')
  if (!t || t.split(', ').length < 3) errors.push(row)
  else unique([q, ...t.split(', ')], q)
}
if (errors.length) {
  console.error(errors.slice(0, 30), errors.length + ' problemas')
  process.exit(1)
}
const counts = [
  Object.entries(quiz)
    .filter(([id]) => +id >= 21 && +id <= 29 && +id !== 27)
    .flatMap(([, a]) => a).length,
  words.length,
  Object.values(estimates).flat().length,
  quiz[36].length,
  p.twists.length,
  p.scenes.length,
  p.categories.length,
  quiz[106].length,
  p.movies.length,
  quiz[30].length,
  quiz[27].length,
  p.forbidden.length,
  p.ideas.length,
  p.gadgets.length,
  p.stories.length,
]
const goals = Array.from(
  fs.readFileSync('ESPECIFICACION.txt', 'utf8').matchAll(/^([^\t\n]+)\t([\d.]+)$/gm),
  ([, s, n]) => [s, Number(n.replace('.', ''))],
)
if (goals.length !== counts.length) throw Error('Inventario incompleto')
const table = goals
  .map(([s, n], i) => '|' + s + '|' + n + '|' + counts[i] + '|' + Math.max(0, n - counts[i]) + '|')
  .join('\n')
console.log('Banco validado. Sin duplicados de enunciado ni errores de formato.\n' + table)
if (process.argv.includes('--report'))
  fs.writeFileSync(
    'CONTENIDO.md',
    '# Inventario de contenido\n\n|Tipo|Objetivo|Disponible|Pendiente|\n|---|---:|---:|---:|\n' +
      table +
      '\n\nLos recuentos se calculan sobre los archivos de supabase/functions/_shared/content. Cultura general excluye automoción y verdadero o falso. Los títulos de cine se pueden usar también para mímica. No se cuentan todas las combinaciones algorítmicas de cálculo, reflejos, posiciones, secuencias o laberintos. El validador revisa estructura, respuestas y duplicados normalizados, sin sustituir la revisión humana de datos o equivalencias de significado. Consulta FUENTES.md.\n',
  )
