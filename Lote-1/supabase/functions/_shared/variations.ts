import { check, game, mix, numeric, pick, rand } from './catalog.ts'
import type { History, Puzzle } from './types.ts'
import { livePrompt } from './live.ts'
import { fresh, result } from './puzzle.ts'
import words from './content/words.json' with { type: 'json' }
import { stories } from './content/party.ts'
import { chance, actChance, finishChance } from './chance.ts'
const objects = [
  '🎁',
  '🌻',
  '🍇',
  '🍍',
  '⚽',
  '🎈',
  '🦊',
  '🍎',
  '💎',
  '👑',
  '🎸',
  '🍋',
  '🚗',
  '🌙',
  '⚓',
  '⭐',
]
const images = [
  '🐘 Elefante',
  '🚲 Bicicleta',
  '🎺 Trompeta',
  '🍐 Pera',
  '🦒 Jirafa',
  '🦆 Pato',
  '🌲 Pino',
  '🏠 Casa',
  '🦀 Cangrejo',
  '🐓 Gallo',
  '✈️ Avión',
  '🛴 Patinete',
  '🔑 Llave',
  '🚀 Cohete',
  '☂️ Paraguas',
  '👠 Zapato',
  '🏆 Trofeo',
  '⏰ Despertador',
  '🐫 Camello',
  '🎻 Violín',
]
const many = (n: number, fn: () => string) => numeric(n).map(fn)
function choice(p: Puzzle, prompt: string, a: string, rest: string[]) {
  p.prompt = prompt
  p.answer = a
  p.buttons = mix([a, ...rest.slice(0, 3)])
}
function jump(p: Puzzle) {
  p.items = [String(4 + rand(72)), String(4 + rand(73))]
  p.info = p.count + ' aciertos'
}
function arrow(p: Puzzle) {
  const i = rand(2)
  p.prompt = i ? '→' : '←'
  p.answer = p.buttons[1 - i]
}
function maze(p: Puzzle) {
  const n = (p.cols = 5 + p.stage * 2),
    b = (p.buttons = numeric(n * n).map(() => '▪'))
  const visit = (i: number) => {
    b[i] = '·'
    for (const d of mix([1, -1, n, -n])) {
      const k = i + 2 * d
      if (k < 0 || k >= n * n || Math.abs((i % n) - (k % n)) > 2 || b[k] !== '▪') continue
      b[i + d] = '·'
      visit(k)
    }
  }
  visit(0)
  b[0] = '🔵'
  b[n * n - 1] = '🏁'
  p.kind = 'maze'
  p.prompt = 'Avanza de casilla en casilla hasta la meta'
}
export function extra(id: number, p: Puzzle, h: History) {
  const d = p.stage,
    n = 4 + d,
    items = mix(objects),
    cols = 3 + d
  if (game(id).live) {
    p.kind = 'live'
    p.prompt = livePrompt(id, h)
    return
  }
  if (id >= 111) {
    chance(id, p)
    return
  }
  switch (id) {
    case 6:
    case 37: {
      p.kind = 'order'
      p.cols = id === 6 ? 5 : 3
      const nums =
        id === 6
          ? numeric(20).map((i) => i + 1)
          : mix(numeric(50 + 25 * d))
              .slice(0, 6 + d * 3)
              .sort((a, b) => a - b)
      p.buttons = mix(nums).map(String)
      p.secret = nums.map(String)
      p.prompt = 'Pulsa de menor a mayor'
      break
    }
    case 7:
    case 100:
      p.kind = 'target'
      p.prompt = '¡Atrapa las dianas!'
      jump(p)
      break
    case 8:
      p.kind = 'even'
      p.prompt = 'Toca los números pares'
      p.cols = 4
      p.buttons = mix(numeric(16).map((i) => String(i + d * 16 + 1)))
      break
    case 10:
      p.kind = 'arrow'
      p.buttons = ['Izquierda', 'Derecha']
      p.limit = 10
      arrow(p)
      break
    case 13: {
      const list = mix(words.slice(0, 550)).slice(0, n + 3)
      p.wait = 5000
      p.items = list.slice(0, n)
      choice(p, '¿Qué palabra estaba en la lista?', pick(p.items), list.slice(n))
      break
    }
    case 15:
    case 19: {
      p.wait = 4000
      p.cols = cols
      p.kind = id === 15 ? 'positions' : 'lights'
      p.secret = mix(numeric(cols ** 2))
        .slice(0, n)
        .map(String)
      p.buttons = many(cols ** 2, () => '·')
      p.items = p.buttons.map((_, i) =>
        p.secret.includes(String(i)) ? (id === 15 ? items[p.secret.indexOf(String(i))] : '🟨') : '⬛',
      )
      p.prompt = id === 15 ? 'Memoriza las posiciones' : 'Pulsa las casillas iluminadas'
      if (id === 15) {
        p.answer = pick(p.secret)
        p.note = p.items[+p.answer]
        p.prompt = '¿Dónde está ' + p.note + '?'
      }
      break
    }
    case 16:
      p.wait = 4000
      p.items = items.slice(0, n + 1)
      p.answer = pick(p.items)
      p.kind = 'missing'
      p.prompt = '¿Qué objeto ha desaparecido?'
      p.buttons = mix([p.answer, ...items.slice(n + 1, n + 4)])
      p.info = p.items.filter((x) => x !== p.answer).join(' ')
      break
    case 17:
      p.kind = 'pairs'
      p.cols = 4
      p.secret = mix([...items.slice(0, 4 + d * 2), ...items.slice(0, 4 + d * 2)])
      p.buttons = p.secret.map(() => '♠')
      p.prompt = 'Descubre las parejas'
      break
    case 18:
      p.kind = 'text'
      p.wait = 3500 - d * 350
      p.answer =
        many(4, () => String(rand(10))).join('') +
        many(3, () => pick([...'BCDFGHJKLMNPRSTVWXYZ'])).join('')
      p.items = [p.answer]
      p.prompt = 'Escribe la matrícula sin espacios'
      break
    case 20: {
      const [story, q, a, ...others] = fresh(stories, h).split('|')
      p.wait = 11000
      p.items = [story]
      choice(p, q, a, others)
      break
    }
    case 38: {
      const err = rand(4),
        rows = numeric(4).map((i) => {
          const x = 1 + rand(22) + i * 25,
            y = 2 + rand(n * 4)
          return x + ' + ' + y + ' = ' + (x + y + Number(i === err))
        })
      p.buttons = rows
      p.answer = rows[err]
      p.prompt = '¿Qué operación es incorrecta?'
      break
    }
    case 40: {
      const vals = mix(numeric(12))
        .slice(0, 4)
        .map((i) => i + 1)
      p.kind = 'calc'
      p.prompt = 'Consigue ' + ((vals[0] + vals[1]) * vals[2] - vals[3])
      p.answer = p.prompt.slice(9)
      p.buttons = [...mix(vals).map(String), '+', '−', '×', '÷', 'Reiniciar', 'Listo']
      p.cols = 4
      p.secret = p.buttons.slice()
      p.info = 'Calcula de izquierda a derecha.'
      break
    }
    case 83: {
      const colors = ['Rojo', 'Verde', 'Amarillo', 'Azul'],
        i = rand(4)
      p.kind = 'ink'
      p.buttons = colors
      p.answer = colors[i]
      p.items = [
        ['#ff4f57', '#54ef90', '#ffe256', '#56aaff'][i],
        pick(colors.filter((x) => x !== p.answer)),
      ]
      p.prompt = '¿De qué color es la tinta?'
      break
    }
    case 84: {
      p.kind = 'diff'
      p.cols = 4
      p.items = items
      p.buttons = items.slice()
      p.secret = mix(numeric(16))
        .slice(0, 2 + d)
        .map(String)
      for (const i of p.secret) p.buttons[+i] = pick(objects.filter((x) => x !== items[+i]))
      p.prompt = 'Toca las ' + p.secret.length + ' diferencias en la segunda imagen'
      break
    }
    case 85: {
      p.kind = 'figures'
      const a = 2 + rand(4 + d),
        qty = 7 + d * 2
      p.items = mix(numeric(qty).map((i) => [rand(71), rand(55), i < a ? 50 : 0].join(',')))
      choice(
        p,
        'Cuenta los círculos',
        String(a),
        mix(
          numeric(qty)
            .map(String)
            .filter((x) => +x !== a),
        ),
      )
      break
    }
    case 86:
    case 87: {
      const sample = mix(images)
        .slice(0, 4)
        .map((i) => i.split(' '))
      p.kind = id === 86 ? 'silhouette' : 'reveal'
      p.items = [sample[0][0]]
      choice(
        p,
        '¿Qué ves?',
        sample[0][1],
        sample.slice(1).map((x) => x[1]),
      )
      break
    }
    case 88:
      p.kind = 'cups'
      p.wait = 3000
      p.cols = 3
      p.buttons = ['Izquierda', 'Centro', 'Derecha']
      p.count = rand(3)
      p.items = mix(['0', '1', '2'])
      p.answer = p.items[p.count]
      p.prompt = '¿Dónde se esconde la bola?'
      break
    case 89:
      maze(p)
      break
    case 91:
    case 92:
    case 99:
      p.kind = 'board'
      p.prompt = game(id).instructions
      break
    default:
      throw Error('Falta el reto ' + id)
  }
}
export function actExtra(p: Puzzle, id: number, v: string, now: number, _h: History) {
  const i = +v,
    ms = now - p.start,
    kind = p.kind
  const finish = (ok: boolean) =>
    result(
      p,
      ok ? 100000 - ms : -ms,
      ok ? '¡Acierto! ' + (ms / 1000).toFixed(2) + ' s' : 'Respuesta incorrecta',
      ok,
    )
  const cell = () => check(Number.isInteger(i) && i >= 0 && i < p.buttons.length && !!p.buttons[i])
  if (id >= 111) return actChance(p, id, v, now)
  if (['ink', 'silhouette', 'reveal', 'figures', 'positions', 'missing', 'cups'].includes(kind))
    return finish(p.answer === v)
  if (kind === 'arrow') {
    check(p.buttons.includes(v))
    p.count += Number(v === p.answer)
    p.step++
    if (p.step === p.limit) finishExtra(p, id, now)
    else arrow(p)
    return
  }
  if (kind === 'target') {
    if (v === 'hit' && (!p.step || ms - p.step > 90)) {
      p.count++
      p.step = ms
      jump(p)
    }
    return
  }
  if (kind === 'calc') {
    check(p.buttons.includes(v))
    if (v === 'Reiniciar') {
      p.buttons = p.secret.slice()
      p.count = p.step = 0
      p.note = p.info = ''
      return
    }
    if (v === 'Listo') {
      const diff = Math.abs(+p.answer - p.count)
      result(p, -diff, p.count + ' · Diferencia ' + diff, diff === 0)
      return
    }
    if (Number.isFinite(+v)) {
      if (p.step && !p.note) return
      p.buttons[p.buttons.indexOf(v)] = ''
      p.count =
        (
          { '+': p.count + +v, '−': p.count - +v, '×': p.count * +v, '÷': p.count / +v } as Record<
            string,
            number
          >
        )[p.note] ?? +v
      p.step++
      p.note = ''
      p.info = String(+p.count.toFixed(3))
    } else if (p.step) {
      p.note = v
      p.info = p.count + ' ' + v
    }
    return
  }
  cell()
  if (kind === 'maze') {
    const last = p.buttons.indexOf('🔵')
    if (
      p.buttons[i] === '▪' ||
      Math.abs((i % p.cols) - (last % p.cols)) +
        Math.abs(Math.floor(i / p.cols) - Math.floor(last / p.cols)) !==
        1
    )
      return
    if (p.buttons[i] === '🏁') finish(true)
    p.buttons[last] = '·'
    p.buttons[i] = '🔵'
    return
  }
  if (kind === 'order' || kind === 'even') {
    if (kind === 'even' ? +p.buttons[i] % 2 === 0 : p.buttons[i] === p.secret[p.count]) {
      p.count++
      p.buttons[i] = ''
    } else p.penalty++
    p.info = p.count + ' aciertos · ' + p.penalty + ' fallos'
    if (p.count === (kind === 'even' ? 8 : p.buttons.length)) finishExtra(p, id, now)
    return
  }
  if (kind === 'pairs') {
    if (p.seen.length === 2) {
      p.seen.forEach((j) => (p.buttons[j] = '♠'))
      p.seen = []
    }
    if (p.buttons[i] !== '♠') return
    p.buttons[i] = p.secret[i]
    p.seen.push(i)
    if (p.seen.length === 2) {
      p.step++
      if (p.secret[p.seen[0]] === p.secret[i]) {
        p.count++
        p.seen = []
      }
      if (p.count === p.buttons.length / 2) finishExtra(p, id, now)
    }
    return
  }
  if (['lights', 'diff'].includes(kind) && !p.seen.includes(i)) {
    p.seen.push(i)
    if (p.secret.includes(v)) {
      p.count++
      p.buttons[i] = '✅'
    } else {
      p.penalty++
      p.buttons[i] = '✖'
    }
    if (p.seen.length === p.secret.length) finishExtra(p, id, now)
  }
}
export function finishExtra(p: Puzzle, id: number, now: number) {
  if (id >= 111) return finishChance(p, id)
  if (['order', 'even', 'target', 'pairs', 'lights', 'diff', 'arrow'].includes(p.kind)) {
    const n = p.count - p.penalty
    result(
      p,
      n * 100000 - Math.min(now - p.start, p.duration) - (id === 17 ? p.step * 100 : 0),
      p.count + ' aciertos' + (p.penalty ? ' · ' + p.penalty + ' fallos' : ''),
      n >=
        (p.kind === 'target'
          ? 8 + p.stage * 3
          : id === 17
            ? p.buttons.length / 2
            : id === 10
              ? 7
              : id === 8
                ? 8
                : p.secret.length),
    )
    return true
  }
  return false
}
