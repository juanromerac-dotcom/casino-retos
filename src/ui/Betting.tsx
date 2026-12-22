import { useState } from 'react'
import { LockKeyhole, Undo2, Check, Hand, Eye, Sparkles } from 'lucide-react'
import {
  type State,
  type Send,
  type Player,
  byId,
  targets,
  fmt,
  game,
  powers,
  hints,
  cats,
  compatible,
} from '../model'
import { Money, Timer, Face } from './Common'
export function names(s: State, k: string) {
  return k === 'fail'
    ? 'No lo consigue'
    : (s.groups.find((g) => g[0] === k) || [k])
        .map((i) => {
          const p = byId(s, i)
          return p ? p.avatar + ' ' + p.name : 'Jugador anterior'
        })
        .join(' + ')
}
export function Powers({ s, p, send }: { s: State; p: Player; send: Send }) {
  const [x, set] = useState(-1),
    q = s.puzzles[p.id]
  if (!p || !s.config.wild) return null
  const id = p.id,
    g = game(s.challenge)
  if (s.active[id] !== undefined)
    return (
      <div className="badge purple">
        {powers[s.active[id]]} · Activado {s.active[id] === 5 && s.spy[id]}
      </div>
    )
  const allowed = p.wild.filter((k) => {
    if (s.phase === 'intro')
      return (
        s.event === -1 &&
        ((k === 4 && compatible(s.config).length > 1) ||
          k === 7 ||
          (k === 10 &&
            s.actors.length === 2 &&
            s.actors.includes(id) &&
            !s.config.teams &&
            s.players.length > 2))
      )
    if (s.phase === 'bet')
      return (
        [0, 1, 14].includes(k) ||
        (k === 5 && s.count > 0) ||
        (s.actors.includes(id) &&
          (k === 13 || ([2, 3].includes(k) && !g?.live && ![91, 92, 99].includes(g?.id))))
      )
    if (!q || s.phase !== 'play') return false
    return (
      k === 9 ||
      (k === 6 && ['path', 'dice', 'traps'].includes(q.kind)) ||
      (k === 8 && q.buttons.length === 4 && q.kind === 'choice') ||
      (k === 11 && q.kind === 'choice') ||
      (k === 12 && ['text', 'choice'].includes(q.kind))
    )
  })
  const inventory =
    s.phase === 'intro' ? (
      <div className="stack compact">
        {p.wild.length ? (
          p.wild.map((k, i) => (
            <div key={i}>
              <b>{powers[k]}</b>
              <small>
                {hints[k]}{' '}
                {allowed.includes(k)
                  ? 'Disponible ahora.'
                  : [4, 7, 10].includes(k)
                    ? 'Antes de las apuestas en un reto compatible.'
                    : [0, 1, 2, 3, 5, 13, 14].includes(k)
                      ? 'Durante las apuestas.'
                      : 'Durante el reto si es compatible.'}
              </small>
            </div>
          ))
        ) : (
          <p>Sin comodines restantes.</p>
        )}
      </div>
    ) : null
  return !allowed.length ? (
    inventory
  ) : (
    <details className="joker">
      <summary>
        <Sparkles />
        Comodines disponibles · {allowed.length}
      </summary>
      <div className="stack pad">
        {inventory}
        <div className="choices">
          {allowed.map((k, i) => (
            <button key={i} aria-pressed={x === k} onClick={() => set(k)}>
              {powers[k]}
            </button>
          ))}
        </div>
        {allowed.includes(x) && (
          <>
            <p>{hints[x]}</p>
            {x === 7 ? (
              <div className="choices">
                {cats.map(
                  (c, i) =>
                    compatible(s.config).some((t) => t.cat === i) && (
                      <button
                        key={i}
                        onClick={() => send({ type: 'wild', power: x, as: id, amount: i })}
                      >
                        {c}
                      </button>
                    ),
                )}
              </div>
            ) : x === 10 ? (
              s.players
                .filter((t) => !s.actors.includes(t.id))
                .map((t) => (
                  <button
                    key={t.id}
                    className="secondary"
                    onClick={() => send({ type: 'wild', power: x, as: id, target: t.id })}
                  >
                    {t.name}
                  </button>
                ))
            ) : (
              <button className="secondary" onClick={() => send({ type: 'wild', power: x, as: id })}>
                Usar comodín
              </button>
            )}
          </>
        )}
      </div>
    </details>
  )
}
export function Gate({ p, what, open }: { p: Player; what: string; open: () => void }) {
  return (
    <div className="stack center">
      <div className="eyebrow">
        <LockKeyhole />
        Turno privado
      </div>
      <div className="huge">{p.avatar}</div>
      <h2 className="big">Pasa el móvil a {p.name}</h2>
      <p>{what} Solo tú debes ver la siguiente pantalla.</p>
      <button className="primary" onClick={open}>
        Soy {p.name}
        <Eye />
      </button>
    </div>
  )
}
export function Betting({ s, p, send, now }: { s: State; p: Player; send: Send; now: number }) {
  const options = targets(s, p.id),
    [target, set] = useState(options.length === 1 ? options[0] : ''),
    [log, change] = useState([0])
  const amount = log.at(-1)!,
    max = Math.min(p.chips, s.config.max || p.chips),
    min = s.config.min
  function push(v: number) {
    change([...log, Math.min(max, Math.floor(v))])
  }
  return (
    <div className="stack compact">
      <div className="between">
        <Face p={p} />
        <Money n={p.chips} />
      </div>
      <Timer end={s.deadline || s.until} total={s.config.betTime * 1000} now={now} />
      <h2>{options.length === 1 ? 'Apuesta por tu victoria' : '¿Quién ganará?'}</h2>
      <div className="choices">
        {options.map((k) => (
          <button key={k} aria-pressed={k === target} onClick={() => set(k)}>
            {names(s, k)}
          </button>
        ))}
      </div>
      <div className="between stake">
        <div>
          <small>Apuesta secreta</small>
          <Money n={amount} />
        </div>
        <button className="text" disabled={!amount} onClick={() => change(log.slice(0, -1))}>
          <Undo2 />
          Deshacer
        </button>
      </div>
      <div className="chips">
        {[10, 25, 50, 100, 250, 500, 1000].map((n, i) => (
          <button
            className={'chip chip' + i}
            key={n}
            disabled={n + amount > max}
            onClick={() => push(n + amount)}
          >
            {fmt(n)}
          </button>
        ))}
      </div>
      <div className="percents">
        {[25, 50, 75, 100].map((n) => (
          <button key={n} disabled={max < min} onClick={() => push((p.chips * n) / 100)}>
            {n === 100 ? 'Todo' : n + ' %'}
          </button>
        ))}
      </div>
      <p className="small">
        {max < min
          ? 'No tienes fichas suficientes. Puedes pasar y seguir jugando.'
          : 'Mínimo ' + fmt(min) + ' · Máximo ' + fmt(max) + ' fichas'}
      </p>
      <Powers p={p} s={s} send={send} />
      <button
        className="primary"
        disabled={!target || amount < min}
        onClick={() => send({ type: 'bet', as: p.id, target, amount })}
      >
        <Check />
        Confirmar apuesta
      </button>
      <button className="secondary" onClick={() => send({ type: 'bet', as: p.id, amount: 0 })}>
        <Hand />
        Pasar sin apostar
      </button>
    </div>
  )
}
