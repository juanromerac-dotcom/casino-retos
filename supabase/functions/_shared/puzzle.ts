import { game, mix, pick, rand, numeric, check } from './catalog.ts'
import type { Puzzle, History, Result } from './types.ts'
import { quiz, estimates } from './content/base.ts'
import words from './content/words.json' with { type: 'json' }
import { extra, actExtra, finishExtra } from './variations.ts'
export const clean = (v: string) =>
  v
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/n\u0303/g, 'ñ')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/^(el |la |los |las )/, '')
export const colors = ['🔴', '🔵', '🟢', '🟡', '🟣', '🟠']
export function fresh(pool: string[], h: History) {
  const blocked = new Set(h.recent.slice(-Math.max(1, Math.min(150, pool.length - 1))))
  const x = pick(pool.filter((x) => !blocked.has(x))) || pick(pool)
  h.recent = [...h.recent.slice(-149), x]
  return x
}
export function generate(id: number, level: number, h: History, at: number): Puzzle {
  const duration = game(id).seconds * 1000
  const p: Puzzle = {
    kind: 'choice',
    prompt: '',
    buttons: [],
    items: [],
    cols: 2,
    duration,
    answer: '',
    secret: [],
    note: '',
    wait: 0,
    end: at + duration,
    start: at,
    step: 0,
    count: 0,
    stage: level,
    info: '',
    points: 0,
    penalty: 0,
    seen: [],
    limit: 1,
  }
  const length = 4 + level * 2
  if ([1, 2, 9].includes(id)) {
    p.kind = 'react'
    p.wait = 1600 + rand(3300)
    p.items = id === 1 ? ['🟢'] : mix(id === 2 ? colors : ['⭐', '💎', '🧡', '⚡', '🍏', '🔺'])
    p.prompt = 'Pulsa al ver ' + p.items[0]
    p.buttons = ['¡Pulsa!']
  } else if (id === 3 || id === 93) {
    p.kind = 'tap'
    p.prompt = 'Pulsa tantas veces como puedas'
    p.buttons = ['¡Pulsa!']
  } else if ([4, 5, 98].includes(id)) {
    p.kind = 'clock'
    p.answer = id === 4 ? '10000' : '7500'
    p.prompt = id === 4 ? 'Detén el reloj a los 10 segundos' : 'Para en 7,50 segundos'
    p.buttons = ['Detener']
  } else if ([11, 12, 14, 97].includes(id)) {
    const palette = id === 12 ? colors : numeric(10).map(String)
    p.kind = 'sequence'
    p.cols = id === 12 ? 3 : 5
    p.wait = 4000 + level * 700
    p.items = numeric(length).map(() => pick(palette))
    p.secret = id === 14 ? p.items.slice().reverse() : p.items
    p.buttons = palette
    p.prompt = id === 14 ? 'Repite en orden inverso' : 'Repite la secuencia'
  } else if ((quiz[id] && !estimates[id]) || id === 95) {
    const pool = id === 95 ? numeric(9).flatMap((i) => quiz[21 + i]) : quiz[id]
    const [q, a, ...rest] = fresh(pool, h).split('|')
    p.prompt = q
    p.answer = a
    p.buttons = mix([a, ...rest])
    if (id === 95) p.limit = 4
    if (level === 2 && id >= 21 && id <= 29) {
      p.kind = 'text'
      p.buttons = []
    }
  } else if (estimates[id] || id === 79) {
    const [q, a, source] =
      id === 79
        ? ['¿Cuántos puntos has visto?', String(13 + rand(13 + level * 15)), 'Recuento de puntos']
        : fresh(estimates[id], h).split('|')
    p.prompt = q
    p.answer = a
    p.note = source
    p.kind = 'estimate'
    if (id === 79) {
      p.wait = 2200
      p.items = numeric(+a).map(() => '●')
    }
  } else if ([31, 32, 33, 34, 35, 39, 94].includes(id)) {
    const n = 10 + level * 15,
      x = rand(n) + 2,
      y = rand(Math.min(15, n)) + 2,
      z = x + y
    const [q, a] = (
      {
        31: rand(2) ? [x + ' + ' + y, z] : [z + ' − ' + y, x],
        32: [x + ' × ' + y, x * y],
        33: [x * y + ' ÷ ' + y, x],
        34: [[x, z, x + y * 2, x + y * 3, '?'].join(' · '), x + y * 4],
        35: [x + ' + ? = ' + z, y],
        39: [y * 5 + ' % de ' + x * 20, x * y],
        94: [x + ' + ' + y, z],
      } as Record<number, [string, number]>
    )[id]
    p.prompt = q
    p.answer = String(a)
    p.buttons = mix([a, ...mix([a + 1, a - 1, a + 2, a + 3, a - 2, a + 5]).slice(0, 3)]).map(String)
    p.limit = 4 + level
  } else if (id === 41 || id === 42) {
    const w = fresh(
      words.filter((x) => x.length >= length && x.length <= length + 3),
      h,
    ).toUpperCase()
    let jumble = mix([...w]).join('')
    if (jumble === w) jumble = w.slice(1) + w[0]
    p.kind = 'text'
    p.prompt = (id === 41 ? jumble : w.replace(/[ÁÉÍÓÚAEIOUÜ]/g, '_')).split('').join(' ')
    p.answer = w
  } else if ([81, 82, 90].includes(id)) {
    const [a, b] = pick(
      id === 81
        ? [
            ['😎', '🤓'],
            ['😋', '😛'],
            ['😄', '😃'],
            ['🐵', '🐒'],
            ['🍊', '🍑'],
          ]
        : id === 82
          ? [
              ['69', '96'],
              ['38', '83'],
              ['86', '68'],
            ]
          : [
              ['◇', '◆'],
              ['✩', '✭'],
              ['△', '▽'],
            ],
    )
    p.cols = 5 + level
    p.kind = 'grid'
    p.answer = String(rand(p.cols ** 2))
    p.buttons = numeric(p.cols ** 2).map((i) => (+p.answer === i ? b : a))
    p.prompt = 'Encuentra ' + b
  } else extra(id, p, h)
  return p
}
export function startPuzzle(p: Puzzle, t: number) {
  p.start = t
  p.end = t + p.duration
}
export const fail = (label = 'Tiempo agotado'): Result => ({ score: -1e12, label, ok: false })
export function result(p: Puzzle, v: number, label: string, ok = true) {
  p.done = { score: v, label, ok }
}
export function finish(p: Puzzle, id: number, now: number) {
  if (p.done) return
  if (p.kind === 'tap') result(p, p.count, p.count + ' pulsaciones', p.count >= 25 + 10 * p.stage)
  else if (p.limit > 1 && p.step > 0)
    result(
      p,
      p.count * 100000 - (Math.min(p.end, now) - p.start),
      p.count + ' de ' + p.limit,
      p.count >= Math.ceil(p.limit * 0.6),
    )
  else if (!finishExtra(p, id, now)) p.done = fail()
}
export function play(p: Puzzle, id: number, v: string, now: number, h: History) {
  check(!p.done && p.start && now >= p.start, 'Espera la señal')
  if (now >= p.end) {
    finish(p, id, now)
    return
  }
  const ms = now - p.start
  const done = (ok: boolean, label: string) => result(p, (ok ? 100000 : 0) - ms, label, ok)
  if (p.kind === 'react') {
    const diff = ms - p.wait
    if (diff < 0) p.done = fail('Te has adelantado')
    else done(diff <= 800 - 150 * p.stage, diff + ' ms')
  } else if (p.kind === 'clock') {
    const d = Math.abs(ms - Number(p.answer))
    result(p, -d, (ms / 1000).toFixed(3).replace('.', ',') + ' s', d <= 750 - 200 * p.stage)
  } else if (p.kind === 'tap') {
    if (!p.seen.length || ms - p.seen[0] >= 25) {
      p.count++
      p.seen = [ms]
    }
  } else if (ms < p.wait) return
  else if (p.kind === 'sequence') {
    check(p.buttons.includes(v))
    if (v === p.secret[p.step]) p.count++
    p.step++
    p.info += v + ' '
    if (p.step === p.secret.length)
      result(p, p.count * 100000 - ms, p.count + ' de ' + p.step + ' aciertos', p.count === p.step)
  } else if (p.kind === 'estimate') {
    const x = Number(v.replace(',', '.'))
    check(v.trim() && Number.isFinite(x) && Math.abs(x) < 1e10, 'Escribe una cifra válida')
    const d = Math.abs(x - Number(p.answer))
    result(
      p,
      -d,
      v + ' · Real ' + p.answer.replace('.', ',') + ' · ' + p.note,
      d <= Math.abs(+p.answer) * [0.25, 0.15, 0.08][p.stage],
    )
  } else if (['grid', 'choice', 'text'].includes(p.kind)) {
    const ok = clean(p.answer) === clean(v)
    if (p.limit === 1) {
      done(
        ok,
        ok
          ? '¡Acierto! ' + (ms / 1000).toFixed(2).replace('.', ',') + ' s'
          : p.kind === 'grid'
            ? 'Casilla incorrecta'
            : 'Respuesta correcta · ' + p.answer,
      )
    } else {
      const step = p.step + 1,
        count = p.count + Number(ok)
      if (step === p.limit) {
        p.step = step
        p.count = count
        finish(p, id, now)
      } else
        Object.assign(p, generate(id, p.stage, h, p.start), {
          end: p.end,
          step,
          count,
          info: ok ? '¡Acierto!' : 'Era ' + p.answer,
        })
    }
  } else actExtra(p, id, v, now, h)
}
export function publicPuzzle(p: Puzzle, now: number): Puzzle {
  if (!p || now < p.start)
    return (
      p && {
        ...p,
        kind: '',
        answer: '',
        items: [],
        secret: [],
        prompt: '',
        note: '',
        buttons: [],
        info: '',
      }
    )
  const visible = { ...p, answer: '', secret: [], note: '' }
  if (p.wait && now >= p.start + p.wait && p.kind !== 'react') visible.items = []
  return visible
}
