import { useEffect, useRef, useState } from 'react'
import {
  type Puzzle,
  type Challenge,
  type Result,
  play,
  generate,
  emptyHistory,
  avatars,
  initial,
  add,
  create,
  apply,
} from '../model'
import { type State, advance, pick, isBoard } from '../model'
import { Timer, useClock, Top, Details } from './Common'
import { sound } from './audio'
export function Mini({
  p,
  id,
  send,
  offset = 0,
}: {
  p: Puzzle
  id: number
  send: (v: string) => void
  offset?: number
}) {
  const now = useClock(p.kind === 'clock' ? 25 : 55) + offset
  const [value, set] = useState('')
  const ms = now - p.start,
    n = Math.ceil(-ms / 1000),
    memorise = ms < p.wait,
    react = p.kind === 'react'
  const fired = useRef(false)
  useEffect(() => {
    if (n > 0 && n <= 3) sound('timer')
  }, [n])
  useEffect(() => {
    if (now >= p.end && p.start && !fired.current && !p.done) {
      fired.current = true
      send('')
    }
  }, [now, p.end, p.start, p.done, send])
  if (ms < 0 || !p.kind)
    return (
      <div className="countdown" key={n}>
        {n > 0 ? n : '¡Ya!'}
      </div>
    )
  if (p.done) return <div className="big">{p.done.label}</div>
  const elapsed = (ms / 1000).toFixed(2).replace('.', ',')
  const target = p.kind === 'target'
  const choice = [
    'grid',
    'even',
    'pairs',
    'order',
    'maze',
    'lights',
    'traps',
    'diff',
    'sequence',
    'cups',
    'positions',
    'cards',
    'boxes',
  ].includes(p.kind)
  const input = ['estimate', 'text', 'code', 'bid'].includes(p.kind)
  const flash = !react && memorise
  const signal = react
    ? memorise
      ? id === 1
        ? '🔴'
        : p.items[1 + (Math.floor(ms / 660) % (p.items.length - 1))]
      : p.items[0]
    : ''
  const instant = ['react', 'tap', 'clock', 'target'].includes(p.kind)
  return (
    <div className="stack center arena">
      {id !== 4 && id !== 1 && <Timer now={now} total={p.duration} end={p.end} />}
      {p.limit > 1 && (
        <div className="eyebrow">
          {p.step + 1} / {p.limit} · {p.count} aciertos
        </div>
      )}
      <h2 className={p.prompt.length > 62 ? '' : 'big'}>{p.prompt}</h2>
      {p.kind === 'clock' && <div className="digits">{id === 4 ? '?,??' : elapsed} s</div>}
      {p.kind === 'tap' && <div className="digits">{p.count}</div>}
      {flash && p.kind !== 'cups' && (
        <div className={'memorise ' + p.kind} style={{ '--n': p.cols } as React.CSSProperties}>
          {p.items.map((v, i) => (
            <span key={i}>{v}</span>
          ))}
        </div>
      )}
      {p.kind === 'ink' && (
        <strong className="digits" style={{ color: p.items[0] }}>
          {p.items[1]}
        </strong>
      )}
      {['silhouette', 'reveal'].includes(p.kind) && <div className={p.kind}>{p.items[0]}</div>}
      {p.kind === 'figures' && (
        <div className="shapes">
          {p.items.map((v, i) => (
            <i
              key={i}
              style={{
                left: v.split(',')[0] + '%',
                top: v.split(',')[1] + '%',
                borderRadius: v.split(',')[2] + '%',
                borderColor: 'hsl(' + i * 43 + ' 80% 70%)',
              }}
            />
          ))}
        </div>
      )}
      {p.kind === 'diff' && (
        <div className="gridplay diff" style={{ '--n': p.cols } as React.CSSProperties}>
          {p.items.map((x, i) => (
            <span key={i}>{x}</span>
          ))}
        </div>
      )}
      {p.kind === 'cups' && (
        <div className="cupsAnim">
          {p.items.map((x, i) => (
            <div key={i} style={{ left: (ms < 1000 ? i : +x) * 33.33 + '%' }}>
              {i === p.count && ms < 1000 ? '🔴' : '🥤'}
            </div>
          ))}
        </div>
      )}
      {p.info && !flash && (
        <div key={p.info} className="info">
          {p.info}
        </div>
      )}
      {p.kind === 'sequence' && !flash && !p.info && <p>Tu turno</p>}
      {target ? (
        <div className="targetZone">
          <button
            className="target"
            aria-label="Diana"
            style={{ left: p.items[0] + '%', top: p.items[1] + '%' }}
            onPointerDown={() => send('hit')}
            onClick={(e) => {
              if (!e.detail) send('hit')
            }}
          />
        </div>
      ) : !flash && input ? (
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault()
            if (value.trim()) {
              send(value.trim())
              set('')
            }
          }}
        >
          <input
            aria-label="Tu respuesta"
            placeholder={p.kind === 'code' ? 'Cuatro cifras' : 'Tu respuesta'}
            value={value}
            maxLength={70}
            onChange={(e) => set(e.target.value)}
            inputMode={p.kind === 'text' ? 'text' : 'decimal'}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
          />
          <button className="primary" disabled={!value.trim()}>
            Confirmar
          </button>
        </form>
      ) : (
        !flash && (
          <div
            className={'gridplay ' + p.kind}
            style={{ '--n': p.buttons.length === 1 ? 1 : p.cols } as React.CSSProperties}
          >
            {p.buttons.map((b, i) => {
              const v = choice ? String(i) : b
              const act = () => send(p.kind === 'sequence' ? b : v)
              return (
                <button
                  key={i}
                  disabled={!b || b === '▪'}
                  className={
                    'secondary ' +
                    (instant ? 'padBtn ' : '') +
                    (react && !memorise ? 'go ' : '') +
                    (b === '●' ? 'selected' : '')
                  }
                  onPointerDown={instant ? act : undefined}
                  onClick={(e) => {
                    if (!instant || e.detail === 0) act()
                  }}
                >
                  {signal || b}
                </button>
              )
            })}
          </div>
        )
      )}
    </div>
  )
}
function SoloDuel({ g, level, back }: { g: Challenge; level: number; back: () => void }) {
  const now = useClock()
  const [s, set] = useState<State>()
  function start() {
    const t = create('online', 'me', { ...initial, level, special: 0, rounds: 1 })
    add(t, { name: 'Tú', avatar: avatars[0], team: 0 }, 'me')
    add(t, { name: 'Banca', avatar: '🤖', team: 1 }, 'bot')
    apply(t, 'me', { type: 'start' })
    t.actors = t.candidates = ['me', 'bot']
    t.groups = [['me'], ['bot']]
    t.challenge = t.original = g.id
    t.category = g.cat
    apply(t, 'me', { type: 'skipSpin' })
    apply(t, 'me', { type: 'accept' })
    apply(t, 'me', { type: 'close' })
    set(t)
  }
  function action(who: string, value: string) {
    if (!s || s.phase !== 'play') return
    try {
      apply(s, who, { type: 'move', value })
      set({ ...s })
    } catch {}
  }
  useEffect(() => {
    if (!s || s.phase !== 'play' || now < s.started) return
    if ((s.until && s.until <= now) || s.puzzles.me?.end <= now) {
      advance(s, now)
      set({ ...s })
      return
    }
    if (!isBoard(s)) {
      if (!s.scores.bot)
        action(
          'bot',
          g.id === 117 ? pick(['Compartir', 'Traicionar']) : String(10 + Math.floor(Math.random() * 60)),
        )
      return
    }
    if (s.turn === 'bot' && s.until - now < g.seconds * 1000 - 520) {
      const k = s.board.map((x, i) => (x ? '' : String(i))).filter(Boolean)
      action(
        'bot',
        g.id === 91 ? pick(['Piedra', 'Papel', 'Tijera']) : g.id === 92 && !s.board[4] ? '4' : pick(k),
      )
    }
  }, [s, now])
  const cells = g.id === 91 ? ['Piedra', 'Papel', 'Tijera'] : s?.board || []
  const record = s?.records[0]
  return (
    <div className="page narrow enter">
      <Top title="Práctica contra la banca" back={back} />
      <div className="panel stack center">
        {!s ? (
          <>
            <Details g={g} level={level} />
            <button className="primary" onClick={start}>
              Empezar práctica
            </button>
          </>
        ) : record ? (
          <>
            <div className="huge">{record.winners[0] === 'me' ? '🏆' : '🤖'}</div>
            <h2>{record.winners[0] === 'me' ? '¡Has ganado!' : 'Gana la banca'}</h2>
            <p>{record.reason}</p>
            {Object.entries(record.scores).map(([k, r]) => (
              <p key={k}>
                {k === 'me' ? 'Tú' : 'Banca'} · {r.label}
              </p>
            ))}
            <button className="primary" onClick={start}>
              Volver a intentar
            </button>
          </>
        ) : s.started > now ? (
          <div className="countdown">{Math.ceil((s.started - now) / 1000)}</div>
        ) : isBoard(s) ? (
          <>
            <h2>{g.name}</h2>
            <p>{s.note}</p>
            <h3>{s.turn === 'me' ? 'Tu turno' : 'Turno de la banca'}</h3>
            <Timer total={g.seconds * 1000} end={s.until} now={now} />
            <div
              className="gridplay board"
              style={{ '--n': g.id === 99 ? 7 : 3 } as React.CSSProperties}
            >
              {cells.map((v, i) => (
                <button
                  key={i}
                  className="secondary"
                  disabled={s.turn !== 'me' || (g.id !== 91 && !!v)}
                  onClick={() => action('me', g.id === 91 ? v : String(i))}
                >
                  {g.id === 91 ? v : v === 'me' ? '🔴' : v ? '🟡' : '·'}
                </button>
              ))}
            </div>
          </>
        ) : (
          <Mini id={g.id} p={s.puzzles.me} send={(v) => action('me', v)} />
        )}
        <button className="secondary" onClick={back}>
          Elegir otro reto
        </button>
      </div>
    </div>
  )
}
export function Practice({ g, back, level }: { g: Challenge; back: () => void; level: number }) {
  const [p, set] = useState<Puzzle>(),
    [attempt, setAttempt] = useState(0)
  const h = useRef(emptyHistory())
  function start() {
    set(generate(g.id, level, h.current, Date.now() + 3000))
    setAttempt((x) => x + 1)
  }
  function answer(v: string) {
    if (!p || p.done) return
    try {
      play(p, g.id, v, Date.now(), h.current)
      set({ ...p })
      if (p.done) sound((p.done as Result).ok ? 'win' : 'bad')
    } catch {}
  }
  if ([91, 92, 99, 117, 118].includes(g.id)) return <SoloDuel {...{ g, level, back }} />
  return (
    <div className="page narrow enter">
      <Top title="Práctica" back={back} />
      <div className="stack panel center">
        {p && !p.done ? (
          <>
            <h3 className="gold">{g.name}</h3>
            <Mini key={attempt} p={p} id={g.id} send={answer} />
          </>
        ) : (
          <>
            {p?.done ? (
              <>
                <div className="huge">{p.done.ok ? '🏆' : '🎯'}</div>
                <h2 className="big">{p.done.ok ? '¡Conseguido!' : 'Sigue practicando'}</h2>
                <p className="lead">{p.done.label}</p>
              </>
            ) : (
              <Details g={g} level={level} />
            )}
            <button className="primary" onClick={start}>
              {p ? 'Volver a intentar' : 'Empezar práctica'}
            </button>
            <button className="secondary" onClick={back}>
              Elegir otro reto
            </button>
          </>
        )}
      </div>
    </div>
  )
}
