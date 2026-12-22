import { check, mix, numeric, pick, rand } from './catalog.ts'
import type { Puzzle } from './types.ts'
import { result } from './puzzle.ts'
export function chance(id: number, p: Puzzle) {
  switch (id) {
    case 111:
      p.kind = 'boxes'
      p.cols = 3
      p.buttons = Array(5).fill('🎁')
      p.secret = mix(['5', '15', '30', '50', '80'])
      p.prompt = 'Elige una caja'
      break
    case 112:
    case 113:
    case 120: {
      const path = id === 120,
        dice = id === 112
      p.kind = path ? 'path' : dice ? 'dice' : 'twenty'
      p.prompt = path
        ? 'Avanza o asegura tus puntos'
        : dice
          ? 'Suma sin sacar un uno'
          : 'Acércate a 21 sin pasarte'
      p.buttons = [path ? 'Avanzar' : dice ? 'Lanzar dado' : 'Pedir carta', 'Plantarse']
      p.info = '0 puntos'
      break
    }
    case 114:
      p.kind = 'risk'
      p.buttons = ['40 seguros', 'Al azar · 0 a 100']
      p.prompt = '¿Te arriesgas?'
      break
    case 115:
      p.kind = 'code'
      p.answer = mix(numeric(10)).slice(0, 4).join('')
      p.prompt = 'Adivina cuatro cifras distintas'
      p.info = 'La primera cifra es ' + (+p.answer[0] % 2 ? 'impar.' : 'par.')
      break
    case 116:
      p.kind = 'traps'
      p.buttons = [...Array(15).fill('◆'), 'Parar']
      p.cols = 4
      p.secret = mix(numeric(15).map((i) => (i < 3 + p.stage ? '0' : String(5 + rand(25)))))
      p.prompt = 'Esquiva las trampas'
      break
    case 117:
      p.kind = 'share'
      p.buttons = ['Compartir', 'Traicionar']
      p.prompt = '¿Confías en tu rival?'
      break
    case 118:
      p.kind = 'bid'
      p.prompt = 'Puja de 1 a 100 puntos por el tesoro. Su valor está entre 20 y 100.'
      break
    case 119:
      p.kind = 'cards'
      p.cols = 3
      p.buttons = Array(9).fill('🂠')
      p.secret = mix(numeric(36).map((i) => String((i % 9) + 1))).slice(0, 9)
      p.prompt = 'Da la vuelta a tres cartas'
      break
  }
}
export function actChance(p: Puzzle, id: number, v: string, _now: number) {
  const i = +v
  const win = (score: number, ok = true, label = score + ' puntos') => result(p, score, label, ok)
  const stop = () => win(p.count, p.count >= (id === 113 ? 17 : 12))
  const lose = (why: string) => {
    if (p.penalty === -1) {
      p.penalty = 0
      p.info = 'Te ha salvado la protección'
      return
    }
    win(0, false, why + ' · 0 puntos')
  }
  if (id === 115) {
    if (!/^\d{4}$/.test(v) || new Set(v).size !== 4) {
      p.info = 'Escribe cuatro cifras distintas.'
      return
    }
    const exact = [...v].filter((x, j) => p.answer[j] === x).length,
      near = [...v].filter((x) => p.answer.includes(x)).length - exact
    p.step++
    p.info = v + ' · ' + exact + ' en su sitio · ' + near + ' en otra posición'
    if (exact === 4) win(1000 - p.step, true, p.step + ' intentos')
    return
  }
  if (id === 118) {
    if (!Number.isInteger(i) || i < 1 || i > 100) {
      p.info = 'Elige una cifra entera de 1 a 100.'
      return
    }
    win(i, true, 'Puja enviada')
    return
  }
  if ([111, 116, 119].includes(id))
    check(Number.isInteger(i) && i >= 0 && i < p.buttons.length && !p.seen.includes(i))
  else check(p.buttons.includes(v))
  if (id === 111 || id === 114) {
    const pts = id === 111 ? +p.secret[i] : v === p.buttons[0] ? 40 : rand(101)
    win(pts, pts >= 40)
    return
  }
  if (id === 117) {
    win(0, true, v)
    return
  }
  if (id === 119) {
    p.seen.push(i)
    p.buttons[i] = p.secret[i] + ' ' + pick(['♠', '♥', '♣', '♦'])
    if (p.seen.length === 3) {
      const a = p.seen.map((j) => +p.secret[j]),
        n = new Set(a).size
      win(
        (3 - n) * 100 + Math.max(...a),
        n < 3,
        ['', 'Trío', 'Pareja', 'Carta alta'][n] + ' · ' + a.join(' / '),
      )
    }
    return
  }
  if (v === 'Plantarse' || (id === 116 && i === 15)) {
    stop()
    return
  }
  if (id === 116) {
    p.seen.push(i)
    p.buttons[i] = +p.secret[i] ? p.secret[i] : '💥'
    if (!+p.secret[i]) {
      lose('Trampa')
      return
    }
    p.count += +p.secret[i]
    p.info = p.count + ' puntos'
    return
  }
  if (id === 120 && rand(100) < Math.min(65, 10 + p.step * 5)) {
    lose('Caída')
    return
  }
  const pts = id === 112 ? 1 + rand(6) : id === 113 ? Math.min(rand(13) + 1, 10) : rand(9) + 2
  if (id === 112 && pts === 1) {
    lose('Ha salido un uno')
    return
  }
  p.step++
  p.count += pts
  p.info =
    (id === 112 ? '⚀⚁⚂⚃⚄⚅'[pts - 1] : id === 113 ? '🂠 ' + pts : 'Casilla ' + p.step) +
    ' · ' +
    p.count +
    ' puntos'
  if (id === 113 && p.count > 21) lose('Te has pasado de 21')
  else if ((id === 113 && p.count === 21) || (id === 120 && p.step >= 12)) stop()
}
export function finishChance(p: Puzzle, id: number) {
  if ([112, 113, 116, 120].includes(id)) {
    result(p, p.count, p.count + ' puntos', p.count >= (id === 113 ? 17 : 12))
    return true
  }
  return false
}
