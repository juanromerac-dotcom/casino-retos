import { add, create, apply, advance, view } from './engine.ts'
import { check, initial, valid, type Config } from './catalog.ts'
import { byId } from './economy.ts'
import type { State, Action, Profile } from './types.ts'
export type Room = {
  code: string
  watch: string
  version: number
  touched: number
  state: State
  keys: Record<string, string>
  last: Record<string, number>
  nonces: string[]
}
export type RequestData = {
  op: 'create' | 'join' | 'sync' | 'act' | 'watch'
  code: string
  watch?: string
  profile: Profile
  action: Action
  config: Config
  token?: string
  nonce?: string
}
export const code6 = () => String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000))
const key = () => crypto.randomUUID() + crypto.randomUUID()
export function newRoom(b: RequestData, now: number, uid?: string) {
  const code = code6(),
    watch = code6()
  valid(b.config || initial)
  const id = crypto.randomUUID(),
    token = uid || key()
  const state = create('online', id, b.config)
  add(state, b.profile, id)
  const room: Room = {
    code,
    watch,
    version: 1,
    touched: now,
    state,
    keys: { [token]: id },
    last: { [id]: now },
    nonces: [],
  }
  return { room, response: reply(room, id, token, now) }
}
function reply(r: Room, id: string, token: string, now: number) {
  return {
    state: view(r.state, id, now),
    session: { code: r.code, watch: r.watch, id, token },
    now,
    version: r.version,
  }
}
export function processRoom(r: Room, b: RequestData, now: number, uid?: string) {
  check(r && now - r.touched < 24 * 3600000, 'La sala no existe o ha caducado')
  const s = r.state
  const watch = b.op === 'watch' || b.token === 'tv'
  let token = watch ? 'tv' : uid || b.token || '',
    id = watch ? 'tv' : r.keys[token]
  if (watch)
    check(
      (b.op === 'watch' ? b.code : b.watch) === r.watch && ['watch', 'sync'].includes(b.op),
      'La TV solo puede ver la partida',
    )
  else if (b.op === 'join' && !id) {
    token = uid || key()
    id = crypto.randomUUID()
    add(s, { ...b.profile, team: s.players.length % 2 }, id)
    r.keys[token] = id
  }
  check(watch || (id && byId(s, id)), 'La sesión no es válida en esta sala')
  const before = s.phase
  const previous = JSON.stringify(s)
  let changed = b.op === 'join' || b.op === 'act'
  if (!watch) {
    if (now - (r.last[id] || 0) > 4000 || changed || !byId(s, id).online) {
      r.last[id] = now
      changed = true
    }
  }
  for (const p of s.players) p.online = now - (r.last[p.id] || 0) < s.config.timeout * 1000
  if (!byId(s, s.host)?.online) {
    const next = s.players.find((x) => x.online)
    if (next) s.host = next.id
  }
  advance(s, now)
  if (!s.paused && s.phase === 'bet')
    for (const p of s.players)
      if (s.phase === 'bet' && !p.online && !s.bets[p.id])
        apply(s, p.id, { type: 'bet', amount: 0 }, now)
  if (b.op === 'act' && before === s.phase) {
    check(
      !watch && b.action && typeof b.nonce === 'string' && b.nonce.length <= 120 && b.nonce.length >= 6,
    )
    const marker = id + ':' + b.nonce
    if (!r.nonces.includes(marker)) {
      check(b.action.key === s.roundKey, 'Ha cambiado la ronda. Actualizando…')
      if (b.action.type === 'kick') {
        const u = b.action.target!
        check(byId(s, u), 'No se encuentra al jugador')
      }
      apply(s, id, b.action, now)
      if (b.action.type === 'kick')
        for (const k of Object.keys(r.keys)) if (r.keys[k] === b.action.target) delete r.keys[k]
      r.nonces = [...r.nonces.slice(-1023), marker]
    }
  }
  changed = changed || previous !== JSON.stringify(s)
  if (changed) {
    r.touched = now
    r.version++
  }
  return { changed, response: reply(r, id, token, now) }
}
