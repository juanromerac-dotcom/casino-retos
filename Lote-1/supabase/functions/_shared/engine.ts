import {
  nonce,
  privatePrompt,
  avatars,
  check,
  game,
  initial,
  mix,
  pick,
  rand,
  valid,
  compatible,
} from './catalog.ts'
import { byId, bet, debit, move, settle } from './economy.ts'
import { choose, begin, rememberPairs } from './draw.ts'
import { generate, play, finish, startPuzzle, publicPuzzle } from './puzzle.ts'
import {
  emptyHistory,
  type State,
  type Action,
  type Profile,
  type Player,
  type Puzzle,
} from './types.ts'
export function create(mode: State['mode'] = 'local', host = 'p0', config = initial): State {
  valid(config)
  return {
    category: 0,
    specialties: {},
    passed: {},
    mode,
    id: nonce(),
    config,
    host,
    players: [],
    locked: false,
    round: 0,
    phase: 'lobby',
    records: [],
    history: emptyHistory(),
    carry: 0,
    ledger: [],
    paused: 0,
    started: 0,
    until: 0,
    challenge: 0,
    actors: [],
    groups: [],
    bets: {},
    votes: {},
    puzzles: {},
    recovery: {},
    scores: {},
    active: {},
    turn: '',
    count: 0,
    deadline: 0,
    ready: [],
    note: '',
    event: -1,
    board: [],
    hands: {},
    duel: [],
    prize: 50,
    level: 0,
    paid: false,
    stage: 0,
    chosen: -1,
    serial: 0,
    baseline: {},
    order: [],
    eliminated: [],
    candidates: [],
    picker: '',
    spy: {},
    roundKey: '',
    original: 0,
    totals: {},
  }
}
export function add(s: State, profile: Profile, id = 'p' + s.players.length) {
  const name = profile.name.trim().replace(/\s+/g, ' ')
  check(
    name.length > 0 &&
      name.length <= 18 &&
      !s.players.some((p) => p.name.toLowerCase() === name.toLowerCase() || p.id === id),
    'Usa nombres distintos de 1 a 18 caracteres',
  )
  check(
    s.players.length < 20 && !s.locked && ['lobby', 'rank'].includes(s.phase),
    'La sala está cerrada o la ronda ya ha empezado',
  )
  check(
    avatars.includes(profile.avatar) &&
      Number.isInteger(profile.team) &&
      profile.team >= 0 &&
      profile.team < 10,
    'Perfil no válido',
  )
  const p = {
    name,
    avatar: profile.avatar,
    team: profile.team,
    id,
    chips: 0,
    wild: s.config.wild ? mix([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]).slice(0, 2) : [],
    played: 0,
    wins: 0,
    bets: 0,
    hits: 0,
    lastRecovery: -3,
    online: true,
  }
  s.players.push(p)
  move(s, p, s.config.bank, 'Saldo inicial')
}
export const isBoard = (s: State) => [91, 92, 99].includes(s.challenge)
export function nextId(s: State) {
  if (s.phase === 'bet') return s.players.find((p) => !s.bets[p.id])?.id
  if (s.phase === 'vote') return s.players.find((p) => !s.votes[p.id])?.id
  if (s.phase === 'play') return isBoard(s) ? s.turn : s.candidates.find((id) => !s.scores[id])
}
export const canRecover = (s: State, p: Player) =>
  p && s.config.recover && p.chips === 0 && s.round - p.lastRecovery >= 3 && s.phase === 'rank'
function stepPhase(s: State, phase: State['phase'], now: number, period = 0) {
  s.phase = phase
  s.started = now
  s.until = period ? now + period : 0
  s.turn = ''
  s.deadline = 0
}
export function taskFor(s: State, id: string) {
  return s.specialties[id] || s.challenge
}
function startStage(s: State, now: number) {
  if (s.stage > 0 && [13, 16].includes(s.event)) {
    const pool = compatible(s.config).filter((x) => !x.live && x.id < 91)
    const unused = pool.filter((x) => !s.history.used.includes(x.id))
    const next = pick(unused.length ? unused : pool.filter((x) => x.id !== s.challenge)) || pool[0]
    s.challenge = next.id
    s.history.used.push(next.id)
    s.history.frequency[next.id] = (s.history.frequency[next.id] || 0) + 1
  }
  if (s.stage > 0) s.roundKey = nonce()
  const g = game(s.challenge)
  const at = now + 3000
  stepPhase(s, 'play', at)
  s.scores = {}
  s.puzzles = {}
  s.ready = []
  if (isBoard(s)) {
    s.turn = s.candidates[0]
    s.board = Array(g.id === 99 ? 42 : 9).fill('')
    s.until = at + g.seconds * 1000
    return
  }
  if (g.live) {
    s.puzzles.live = generate(g.id, s.level, s.history, at)
    s.until = at + g.seconds * 1000
    return
  }
  for (const id of s.candidates) {
    const p = generate(taskFor(s, id), s.level, s.history, s.mode === 'online' ? at : 0)
    if (s.event === 16) {
      p.duration = Math.min(p.duration, 15000)
      p.end = p.start + p.duration
    }
    if (s.active[id] === 3) {
      p.duration += 5000
      p.end += 5000
    }
    s.puzzles[id] = p
  }
}
function afterSecret(s: State, now: number) {
  s.turn = ''
  s.deadline = 0
  const isBet = s.phase === 'bet'
  s.count = Object.keys(isBet ? s.bets : s.votes).length
  if (s.count < s.players.length) return
  if (isBet) {
    debit(s)
    startStage(s, now)
  } else {
    for (const id of s.actors) {
      const score = Object.values(s.votes).filter((v) => v === id).length
      s.scores[id] = { score, label: score + ' votos', ok: score > 0 }
    }
    decide(s, now)
  }
}
function decide(s: State, now: number) {
  const g = game(s.challenge)
  if (g.id === 117) {
    const a = s.actors.filter((id) => s.scores[id].label === 'Traicionar')
    for (const id of s.actors) {
      const score = a.length === 2 ? 10 : a.length ? (a.includes(id) ? 80 : 0) : 50
      s.scores[id] = { score, label: s.scores[id].label + ' · ' + score, ok: score > 0 }
    }
  }
  if (g.id === 118) {
    const bid = Math.max(...s.actors.map((id) => s.scores[id].score)),
      value = 20 + rand(81)
    for (const id of s.actors) {
      const old = s.scores[id].score,
        score = bid === old ? value - old : 0
      s.scores[id] = {
        score,
        label: 'Puja ' + Math.max(0, old) + ' · Valor ' + value + ' · ' + score + ' ptos.',
        ok: score > 0,
      }
    }
  }
  for (const i of s.candidates) {
    const single = s.scores[i],
      p = s.puzzles[i]
    s.passed[i] = (s.passed[i] || 0) + Number(single.ok)
    const points =
      [13, 15, 16].includes(s.event) && p
        ? Number(single.ok) * 100000 - Math.min(p.duration, now - p.start)
        : single.score
    s.totals[i] = (s.totals[i] || 0) + points
  }
  const sorted = mix(s.candidates).sort((a, b) => s.scores[b].score - s.scores[a].score)
  if ((s.event === 9 || s.event === 6) && sorted.length > 1) {
    const next =
      s.event === 6
        ? sorted
            .filter((id) => s.scores[id].ok)
            .slice(0, -(sorted.every((id) => s.scores[id].ok) ? 1 : 0) || undefined)
        : s.candidates.filter((id, i, list) => {
            const a = list[i - (i % 2)],
              b = list[i - (i % 2) + 1]
            return !b || id === (sorted.indexOf(a) < sorted.indexOf(b) ? a : b)
          })
    if (next.length > 1) {
      s.candidates = next
      s.stage++
      startStage(s, now)
      return
    }
    s.candidates = [next[0] || sorted[0]]
  }
  if ((s.event === 13 || s.event === 16) && s.stage < (s.event === 13 ? 1 : 2)) {
    s.stage++
    startStage(s, now)
    return
  }
  if (s.event === 13) {
    s.candidates = s.candidates.filter((id) => s.passed[id] === 2)
    if (!s.candidates.length) {
      settle(s, [], '', true)
      return
    }
  }
  if ([13, 16].includes(s.event))
    for (const id of s.actors) s.scores[id].label = s.passed[id] + ' retos superados'
  const groups = s.groups.filter((group) => group.some((id) => s.candidates.includes(id)))
  const value = (group: string[]) => group.reduce((v, id) => v + s.totals[id], 0) / group.length
  const best = Math.max(...groups.map(value))
  const tied = groups.filter((g) => value(g) === best)
  const winners = pick(tied)
  const miss = s.groups.length === 1 && !s.scores[winners[0]].ok
  settle(
    s,
    miss ? [] : winners,
    tied.length > 1
      ? 'Empate resuelto por sorteo entre los mejores'
      : miss
        ? 'No ha superado el reto'
        : '',
  )
}
function collect(s: State, now: number) {
  for (const [id, p] of Object.entries(s.puzzles)) {
    if (id === 'live' || !p.start || s.scores[id]) continue
    if (now >= p.end) finish(p, taskFor(s, id), now)
    if (p.done) {
      if (!p.done.ok && s.active[id] === 2) {
        delete s.active[id]
        s.puzzles[id] = generate(taskFor(s, id), s.level, s.history, now + 3000)
        s.puzzles[id].info = 'Segunda oportunidad'
        continue
      }
      s.scores[id] = p.done
      s.ready.push(id)
      if (s.mode === 'local') s.turn = ''
    }
  }
  if (s.candidates.every((id) => s.scores[id])) decide(s, now)
}
function endLive(s: State, now: number) {
  if (game(s.challenge).vote) {
    stepPhase(s, 'vote', now, s.mode === 'online' ? s.config.timeout * 1000 : 0)
    s.count = 0
    s.ready = []
  } else stepPhase(s, 'judge', now)
}
function boardMove(s: State, id: string, v: string, now: number) {
  check(s.turn === id && now >= s.started)
  const [a, b] = s.actors,
    other = id === a ? b : a
  let winner = ''
  if (s.challenge === 91) {
    const choices = ['Piedra', 'Papel', 'Tijera']
    check(choices.includes(v))
    s.hands[id] = v
    if (s.hands[other]) {
      const n = (choices.indexOf(s.hands[a]) - choices.indexOf(s.hands[b]) + 3) % 3
      if (n) s.duel[n === 1 ? 0 : 1]++
      s.note = s.hands[a] + ' frente a ' + s.hands[b] + ' · ' + s.duel.join(' – ')
      if (s.duel.includes(3)) winner = s.actors[s.duel.indexOf(3)]
      s.hands = {}
    }
  } else {
    const col = s.challenge === 99 ? 7 : 3,
      len = col === 7 ? 4 : 3,
      w = s.board
    let i = Number(v)
    check(Number.isInteger(i) && i >= 0 && i < w.length)
    if (col === 7) {
      i %= col
      while (i + col < w.length && !w[i + col]) i += col
    }
    check(!w[i])
    w[i] = id
    for (let j = 0; j < w.length; j++)
      for (const d of [1, col, col - 1, col + 1]) {
        if ((d === col - 1 && j % col < len - 1) || ([1, col + 1].includes(d) && (j % col) + len > col))
          continue
        if (Array.from({ length: len }, (_, k) => w[j + k * d]).every((x) => x === id)) winner = id
      }
    if (!winner && w.every(Boolean)) {
      s.board = w.map(() => '')
      s.note = 'Tablas. Se repite el tablero.'
    }
  }
  if (winner) settle(s, [winner], s.note)
  else {
    s.turn = other
    s.until = now + game(s.challenge).seconds * 1000
  }
}
export function advance(s: State, now: number) {
  if (s.paused) return
  const expired = !!s.until && s.until <= now
  if (s.phase === 'spin' && expired) stepPhase(s, 'intro', now)
  else if (s.phase === 'bet' || s.phase === 'vote') {
    const isBet = s.phase === 'bet'
    const due = !!s.deadline && s.deadline <= now
    for (const p of s.players)
      if (expired || (due && s.turn === p.id)) {
        if (isBet && !s.bets[p.id]) bet(s, p, 0, '')
        if (!isBet && !s.votes[p.id]) s.votes[p.id] = 'skip'
      }
    if (expired || due) afterSecret(s, now)
  } else if (s.phase === 'play') {
    if (isBoard(s)) {
      if (expired) settle(s, [s.actors.find((i) => i !== s.turn)!], 'Tiempo de turno agotado')
    } else if (game(s.challenge).live) {
      if (expired) endLive(s, now)
    } else collect(s, now)
  }
}
function togglePause(s: State, now: number) {
  if (!s.paused) {
    s.paused = now
    return
  }
  const delta = now - s.paused
  if (s.started) s.started += delta
  if (s.until) s.until += delta
  if (s.deadline) s.deadline += delta
  for (const p of [...Object.values(s.puzzles), ...Object.values(s.recovery)])
    if (p.start) {
      p.start += delta
      p.end += delta
    }
  s.paused = 0
}
function wild(s: State, p: Player, k: number, a: Action, now: number) {
  const id = p.id,
    g = game(s.challenge),
    q = s.puzzles[id]
  check(s.config.wild && p.wild.includes(k) && s.active[id] === undefined)
  if (k === 4 || k === 7 || k === 10) {
    check(s.phase === 'intro' && s.event === -1)
    if (k === 4) {
      check(compatible(s.config).length > 1)
      choose(s, -1, true)
      s.until = now + 3400
    }
    if (k === 7) {
      check(compatible(s.config).some((x) => x.cat === a.amount))
      s.chosen = a.amount!
    }
    if (k === 10) {
      check(
        s.actors.length === 2 &&
          s.actors.includes(id) &&
          a.target &&
          !s.actors.includes(a.target) &&
          byId(s, a.target) &&
          !s.config.teams,
      )
      s.actors = [id, a.target]
      s.candidates = s.actors
      s.groups = s.actors.map((i) => [i])
    }
  } else if ([0, 1, 2, 3, 5, 13, 14].includes(k)) {
    check(s.phase === 'bet' && !s.bets[id])
    if ([2, 3, 13].includes(k)) check(s.actors.includes(id) && (k === 13 || (!g.live && !isBoard(s))))
    if (k === 5) {
      const r = pick(Object.keys(s.bets))
      check(r, 'Aún no hay apuestas')
      const b = s.bets[r]
      s.spy[id] =
        byId(s, r).name +
        ' · ' +
        (b.amount ? b.amount + ' por ' + (byId(s, b.target)?.name || 'fracaso') : 'Ha pasado')
    }
    if (k === 14) p.wild.push(rand(14))
  } else {
    check(s.phase === 'play' && q && q.start && now >= q.start && !q.done)
    if (k === 8) {
      check(q.kind === 'choice' && q.buttons.length === 4)
      q.buttons = mix([q.answer, pick(q.buttons.filter((v) => v !== q.answer))])
    } else if (k === 9) {
      q.end += 5000
      q.info = 'Pide ayuda a otra persona'
    } else if (k === 11) {
      check(q.kind === 'choice')
      startPuzzle(q, now)
    } else if (k === 12) {
      check(['text', 'choice'].includes(q.kind))
      q.info = 'Empieza por ' + q.answer[0].toUpperCase()
    } else if (k === 6) {
      check(['path', 'dice', 'traps'].includes(q.kind))
      q.penalty = -1
    } else check(false)
  }
  s.active[id] = k
  p.wild.splice(p.wild.indexOf(k), 1)
}
export function apply(s: State, author: string, a: Action, now = Date.now()) {
  const local = s.mode === 'local',
    host = author === s.host
  const uid = local ? a.as || author : author,
    p = byId(s, uid)
  check(p && byId(s, author))
  if (a.type === 'pause') {
    check(host && s.phase !== 'final')
    togglePause(s, now)
    return
  }
  check(!s.paused, 'Partida en pausa')
  advance(s, now)
  const phase = s.phase,
    target = a.target || '',
    val = a.value || '',
    q = s.puzzles[uid]
  if (a.type === 'tick') return
  if (a.key) check(s.roundKey === a.key, 'La ronda ha cambiado')
  if (a.type === 'open') {
    check(local && nextId(s) === uid && !s.turn)
    s.turn = uid
    if (phase === 'bet' && s.config.betTime) s.deadline = now + s.config.betTime * 1000
    if (phase === 'play') {
      check(q)
      startPuzzle(q, now + 3000)
      s.started = now + 3000
    }
  } else if (a.type === 'bet') {
    check(phase === 'bet' && (!local || s.turn === uid))
    bet(s, p, a.amount!, target)
    afterSecret(s, now)
  } else if (a.type === 'vote') {
    check(
      phase === 'vote' &&
        (!local || s.turn === uid) &&
        !s.votes[uid] &&
        target !== uid &&
        (target === 'skip' || s.actors.includes(target)),
    )
    s.votes[uid] = target
    afterSecret(s, now)
  } else if (a.type === 'move') {
    check(phase === 'play' && val.length < 120)
    if (isBoard(s)) boardMove(s, uid, val, now)
    else {
      check(q && !s.scores[uid] && (!local || s.turn === uid))
      play(q, taskFor(s, uid), val, now, s.history)
      if (q.done && [13, 15, 16].includes(s.event)) q.duration = now - q.start
      collect(s, now)
    }
  } else if (a.type === 'recover') {
    check(canRecover(s, p))
    if (!s.recovery[uid]) s.recovery[uid] = generate(1, 1, s.history, now + 3000)
    else {
      const r = s.recovery[uid]
      play(r, 1, val, now, s.history)
      if (r.done) {
        move(s, p, r.done.ok ? 200 : 50, 'Recuperación')
        p.lastRecovery = s.round
        delete s.recovery[uid]
      }
    }
  } else if (a.type === 'wild') {
    wild(s, p, a.power!, a, now)
  } else if (a.type === 'specialty') {
    check(phase === 'intro' && s.event === 15 && s.actors.includes(uid) && !s.specialties[uid])
    const pool = compatible(s.config).filter((x) => !x.live && x.id < 91 && x.cat === a.amount)
    check(pool.length)
    s.specialties[uid] = (pick(pool.filter((x) => !s.history.used.includes(x.id))) || pick(pool)).id
    s.history.used.push(s.specialties[uid])
  } else if (a.type === 'rival') {
    check(phase === 'intro' && s.picker === uid && target !== uid && byId(s, target))
    s.actors = s.candidates = [uid, target]
    s.groups = s.actors.map((i) => [i])
    s.picker = ''
  } else {
    check(host, 'Solo puede hacerlo el anfitrión')
    switch (a.type) {
      case 'start':
        begin(s, now)
        break
      case 'skipSpin':
        check(phase === 'spin')
        stepPhase(s, 'intro', now)
        break
      case 'swap':
        check(['intro', 'spin'].includes(phase) && compatible(s.config).length > 1)
        choose(s, -1, true)
        s.until = now + 3400
        break
      case 'accept':
        check(phase === 'intro')
        if (s.event === 15)
          for (const id of s.actors) if (!s.specialties[id]) s.specialties[id] = s.challenge
        rememberPairs(s)
        stepPhase(s, 'bet', now, local ? 0 : s.config.betTime * 1000)
        break
      case 'close':
        check(phase === 'bet' || phase === 'vote')
        s.until = now
        advance(s, now)
        break
      case 'validate':
        check(phase === 'play' && game(s.challenge).live && now >= s.started)
        endLive(s, now)
        break
      case 'award':
        check(
          (phase === 'judge' || phase === 'play' || phase === 'vote') &&
            s.groups.some((g) => g[0] === target),
        )
        settle(
          s,
          s.groups.find((g) => g[0] === target)!,
          'Resultado confirmado por el anfitrión',
        )
        break
      case 'cancel':
        check(!['lobby', 'rank', 'final'].includes(phase))
        settle(s, [], '', true)
        break
      case 'finish':
        if (!['lobby', 'rank', 'final'].includes(phase)) settle(s, [], '', true)
        s.phase = 'final'
        break
      case 'transfer':
        check(byId(s, target) && !local)
        s.host = target
        break
      case 'lock':
        s.locked = !s.locked
        break
      case 'kick':
        check(target !== s.host && byId(s, target) && ['lobby', 'rank', 'final'].includes(phase))
        s.players = s.players.filter((u) => u.id !== target)
        break
      case 'team':
        check(
          byId(s, target) &&
            phase === 'lobby' &&
            Number.isInteger(a.amount) &&
            a.amount! >= 0 &&
            a.amount! < 10,
        )
        byId(s, target).team = a.amount!
        break
      case 'rematch':
      case 'configure': {
        check((phase === 'final' || phase === 'lobby') && (a.type === 'rematch' || a.config))
        const copy = create(s.mode, s.host, a.config || s.config)
        copy.history = s.history
        for (const [i, user] of s.players.entries()) {
          add(copy, { ...user, team: !s.config.teams && copy.config.teams ? i % 2 : user.team }, user.id)
          copy.players[i].online = user.online
        }
        Object.assign(s, copy)
        break
      }
      default:
        check(false)
    }
  }
  s.serial++
}
export function view(s: State, id: string, now: number) {
  const reveal = ['rank', 'final'].includes(s.phase)
  const blind = s.event === 7 && ['intro', 'bet', 'spin'].includes(s.phase)
  const t = s.paused || now
  const visible = (pool: Record<string, Puzzle>) =>
    Object.fromEntries(
      Object.entries(pool)
        .filter(
          ([k]) =>
            k === id ||
            (k === 'live' &&
              t >= s.started &&
              s.phase === 'play' &&
              (!privatePrompt(s.challenge) || s.actors.includes(id))),
        )
        .map(([k, p]) => [k, publicPuzzle(p, t)]),
    )
  return {
    ...s,
    specialties: s.specialties[id] ? { [id]: s.specialties[id] } : {},
    original: blind ? 0 : s.original,
    challenge: blind ? 0 : s.challenge,
    prize: s.event === 14 && !reveal ? 0 : s.prize,
    players: s.players.map((p) => (p.id === id ? p : { ...p, wild: [] })),
    history: emptyHistory(),
    ledger: s.ledger.filter((m) => m.id === id),
    bets: reveal ? s.bets : s.bets[id] ? { [id]: s.bets[id] } : {},
    votes: s.votes[id] ? { [id]: 'ok' } : {},
    hands: {},
    spy: s.active[id] === 5 ? { [id]: s.spy[id] } : {},
    active: s.active[id] !== undefined ? { [id]: s.active[id] } : {},
    puzzles: visible(s.puzzles),
    recovery: visible(s.recovery),
    scores: reveal ? s.scores : s.scores[id] ? { [id]: s.scores[id] } : {},
    totals: {},
    chosen: -1,
  }
}
