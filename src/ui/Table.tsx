import { useEffect, useState } from 'react'
import { Menu, ArrowRight, Pause, Play, Home, RefreshCw, Clock, Check, Tv } from 'lucide-react'
import {
  powers,
  hints,
  rank,
  privatePrompt,
  taskFor,
  rules,
  type State,
  type Send,
  type Config,
  byId,
  game,
  nextId,
  compatible,
  isBoard,
  cats,
  symbols,
  events,
  fmt,
  teams,
  mix,
} from '../model'
import { Face, Timer, Top, Money, Sheet, Details, useClock } from './Common'
import { Betting, Gate, names, Powers } from './Betting'
import { Mini } from './Mini'
import { Results } from './Results'
import { Rules } from './Setup'
import { sound } from './audio'
import type { Nav } from './Menu'
import { Invite, type Session } from './Network'
const colors = ['#b73439', '#095440', '#48317e', '#ab291d', '#164f67', '#19252c']
function Spin({ s, skip }: { s: State; skip?: () => void }) {
  const cat = s.category
  useEffect(() => {
    sound(s.event >= 0 ? 'event' : 'spin')
  }, [])
  return (
    <div className="stack center">
      <div className="eyebrow">{s.event >= 0 ? 'Ronda especial' : 'Ronda ' + s.round}</div>
      <h2 className="big">{events[s.event] || '¡Que gire la ruleta!'}</h2>
      <div className="wheel">
        <div
          style={
            {
              '--end': 1800 - cat * 30 + 'deg',
              background:
                'conic-gradient(from -15deg,' +
                symbols
                  .map((_, i) => colors[i % 6] + ' ' + i * 30 + 'deg ' + (i + 1) * 30 + 'deg')
                  .join(',') +
                ')',
            } as React.CSSProperties
          }
        >
          {symbols.map((x, i) => (
            <i key={i} style={{ transform: 'rotate(' + i * 30 + 'deg)' }}>
              {x}
            </i>
          ))}
          <b>♠</b>
        </div>
      </div>
      {skip && (
        <button className="secondary" onClick={skip}>
          Ver reto
          <ArrowRight />
        </button>
      )}
    </div>
  )
}
type Props = {
  s: State
  send: Send
  go: Nav
  session?: Session
  online: boolean
  offset: number
  change: () => void
}
export function Table({ s, send, go, session, online, offset, change }: Props) {
  const local = s.mode === 'local',
    me = local ? s.host : session!.id,
    host = me === s.host,
    person = byId(s, me),
    tv = !person && !local
  const [menu, show] = useState(false),
    [link, invite] = useState(false),
    [cfg, update] = useState<Config>(),
    [hand, open] = useState(''),
    [owner, select] = useState('')
  const clock = useClock(120) + offset,
    now = s.paused || clock
  const phase = s.phase,
    g = game(s.challenge),
    secret = ['bet', 'vote'].includes(phase),
    board = isBoard(s)
  const id = local ? nextId(s) || '' : me,
    p = byId(s, id),
    q = s.puzzles[id]
  const individual = game(taskFor(s, id))
  const act = (type: string, target?: string) => send({ type, target })
  useEffect(() => {
    if (phase === 'bet') sound('deal')
    if (phase === 'play') sound('bet')
    window.scrollTo(0, 0)
    open('')
    select('')
  }, [phase, s.round, s.stage, local ? s.turn : ''])
  const cap = () => {
    if (local) change()
    else update(s.config)
  }
  function control() {
    return (
      <>
        <button
          className="secondary"
          onClick={() => {
            show(false)
            go('menu')
          }}
        >
          <Home />
          {local ? 'Guardar y salir' : 'Menú principal'}
        </button>
        {phase !== 'lobby' && (
          <details>
            <summary>Clasificación actual</summary>
            <div className="stack compact pad">
              {rank(s).map((u, i) => (
                <div className="between" key={u.id}>
                  <span>
                    {i + 1}. <Face p={u} />
                  </span>
                  <Money n={u.chips} />
                </div>
              ))}
            </div>
          </details>
        )}
        {!local && person && s.config.wild && (
          <details>
            <summary>Mis comodines · {person.wild.length}</summary>
            {person.wild.map((k, i) => (
              <p key={i}>
                {powers[k]} · {hints[k]}
              </p>
            ))}
          </details>
        )}
        {!local && (
          <button className="secondary" onClick={() => invite(true)}>
            <Tv />
            Invitación y televisión
          </button>
        )}
        {host && (
          <>
            {phase !== 'final' && (
              <button
                className="secondary"
                onClick={() => {
                  act('pause')
                  show(false)
                }}
              >
                {s.paused ? 'Reanudar' : 'Pausar partida'}
              </button>
            )}
            {phase === 'lobby' && (
              <button className="secondary" onClick={cap}>
                Cambiar configuración
              </button>
            )}
            {!s.paused && (
              <>
                {!local && (
                  <>
                    <button className="secondary" onClick={() => act('lock')}>
                      {s.locked ? 'Abrir acceso' : 'Bloquear acceso'}
                    </button>
                    {s.players
                      .filter((u) => u.id !== me)
                      .map((u) => (
                        <div key={u.id} className="between">
                          <Face p={u} />
                          <button className="text" onClick={() => act('transfer', u.id)}>
                            Dar control
                          </button>
                          {['lobby', 'rank', 'final'].includes(phase) && (
                            <button className="text error" onClick={() => act('kick', u.id)}>
                              Expulsar
                            </button>
                          )}
                        </div>
                      ))}
                  </>
                )}
                {secret && (
                  <button
                    className="secondary"
                    onClick={() => {
                      act('close')
                      show(false)
                    }}
                  >
                    Cerrar {phase === 'bet' ? 'apuestas' : 'votación'}
                  </button>
                )}
                {['play', 'judge', 'vote'].includes(phase) && (
                  <details>
                    <summary>Resolver disputa</summary>
                    <div className="stack pad">
                      {s.groups.map(([k]) => (
                        <button
                          className="secondary"
                          key={k}
                          onClick={() => {
                            act('award', k)
                            show(false)
                          }}
                        >
                          Gana {names(s, k)}
                        </button>
                      ))}
                    </div>
                  </details>
                )}
                {!['lobby', 'rank', 'final'].includes(phase) && (
                  <button
                    className="danger"
                    onClick={() => {
                      act('cancel')
                      show(false)
                    }}
                  >
                    Anular ronda y devolver apuestas
                  </button>
                )}
                {phase !== 'final' && phase !== 'lobby' && (
                  <details>
                    <summary>Finalizar partida</summary>
                    <button
                      className="danger"
                      onClick={() => {
                        act('finish')
                        show(false)
                      }}
                    >
                      Confirmar final
                    </button>
                  </details>
                )}
              </>
            )}
          </>
        )}
      </>
    )
  }
  function progress() {
    return (
      <div className="stack center">
        <Clock className="trophy" />
        <h2>
          {secret ? (phase === 'vote' ? 'Votación privada' : 'Apuestas privadas') : 'Reto en curso'}
        </h2>
        <p className="lead">
          {secret
            ? s.count + ' de ' + s.players.length + ' han confirmado'
            : s.ready.length + ' de ' + s.candidates.length + ' han terminado'}
        </p>
        <progress
          max={secret ? s.players.length : s.candidates.length}
          value={secret ? s.count : s.ready.length}
        />
        {s.started > now && <div className="countdown">{Math.ceil((s.started - now) / 1000)}</div>}
        {s.until > 0 && <Timer end={s.until} total={s.until - s.started} now={now} />}
        {!secret && g && (
          <>
            {s.event === 15 ? <h2>Especialistas</h2> : <Details g={g} compact />}
            {s.started <= now && (
              <Timer now={now} total={g.seconds * 1000} end={s.started + g.seconds * 1000} />
            )}{' '}
            {s.candidates.map((k) => (
              <div key={k} className="between">
                <Face p={byId(s, k)} />
                {s.ready.includes(k) ? <Check /> : <Clock />}
              </div>
            ))}
          </>
        )}
        {host && secret && (
          <button className="secondary" onClick={() => act('close')}>
            Cerrar {phase === 'bet' ? 'apuestas' : 'votación'}
          </button>
        )}
      </div>
    )
  }
  function content() {
    if (s.paused)
      return (
        <div className="stack center">
          <Pause className="trophy" />
          <h2>Partida en pausa</h2>
          {host && (
            <button className="primary" onClick={() => act('pause')}>
              Reanudar partida
            </button>
          )}
        </div>
      )
    if (phase === 'lobby')
      return (
        <>
          <h2 className="center">Sala de espera</h2>
          {session && <Invite session={session} tv={tv} />}
          <div className="between">
            <h3>Jugadores · {s.players.length}/20</h3>
            <span className="gold">{s.config.rounds || '∞'} rondas</span>
          </div>
          {s.players.map((u) => (
            <div className="between" key={u.id}>
              <Face p={u} />
              {s.config.teams && host ? (
                <select
                  className="team"
                  value={u.team}
                  onChange={(e) => send({ type: 'team', target: u.id, amount: +e.target.value })}
                >
                  {teams.map((t, i) => (
                    <option key={i} value={i}>
                      {t}
                    </option>
                  ))}
                </select>
              ) : (
                s.config.teams && teams[u.team]
              )}
              <small>{u.id === s.host ? 'Anfitrión' : u.online ? 'En línea' : 'Sin conexión'}</small>
            </div>
          ))}
          {host && s.config.teams && (
            <button
              className="secondary"
              onClick={() =>
                mix(s.players).forEach((u, i) => send({ type: 'team', target: u.id, amount: i % 2 }))
              }
            >
              Repartir equipos al azar
            </button>
          )}
          {host ? (
            <button className="primary" disabled={s.players.length < 2} onClick={() => act('start')}>
              <Play />
              Empezar partida
            </button>
          ) : (
            <p className="center">Esperando al anfitrión…</p>
          )}
        </>
      )
    if (phase === 'rank' || phase === 'final')
      return <Results {...{ s, host, go, send, me, offset, config: cap }} />
    if (phase === 'spin') return <Spin s={s} skip={host ? () => act('skipSpin') : undefined} />
    if (phase === 'intro')
      return (
        <>
          {s.event >= 0 && (
            <div className="badge purple center">
              <b>{events[s.event]}</b>
              <div>{rules[s.event]}</div>
            </div>
          )}
          {s.event === 7 ? (
            <h2 className="center">{cats[s.category]}</h2>
          ) : (
            <Details g={g} level={s.level} compact />
          )}
          <div className="actions">
            {s.groups.map(([k]) => (
              <span className="badge" key={k}>
                {names(s, k)}
              </span>
            ))}
          </div>
          <div className="between">
            <b>Premio por victoria</b>
            {s.event === 14 ? 'Sorpresa' : <Money n={s.prize} />}
          </div>
          {s.event === 15 &&
            s.actors
              .filter((k) => local || k === me)
              .map((k) => (
                <label key={k}>
                  {byId(s, k).name}
                  <select
                    disabled={!!s.specialties[k]}
                    value={game(s.specialties[k])?.cat ?? -1}
                    onChange={(e) => send({ type: 'specialty', amount: +e.target.value, as: k })}
                  >
                    <option disabled value={-1}>
                      Elige categoría
                    </option>
                    {cats.map(
                      (c, i) =>
                        compatible(s.config).some((x) => x.cat === i && !x.live && x.id < 91) && (
                          <option key={i} value={i}>
                            {c}
                          </option>
                        ),
                    )}
                  </select>
                </label>
              ))}
          {s.picker && (local || me === s.picker) && (
            <>
              <p>{byId(s, s.picker).name}, elige rival</p>
              {s.players
                .filter((u) => u.id !== s.picker)
                .map((u) => (
                  <button
                    key={u.id}
                    className="secondary"
                    onClick={() => send({ type: 'rival', target: u.id, as: s.picker })}
                  >
                    {u.name}
                  </button>
                ))}
            </>
          )}
          {!tv && s.config.wild && (
            <>
              {local && (
                <select
                  aria-label="Consultar comodines"
                  value={owner}
                  onChange={(e) => select(e.target.value)}
                >
                  <option value="">Consultar comodines personales…</option>
                  {s.players.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              )}
              {(!local || owner) && <Powers s={s} p={local ? byId(s, owner) : person} send={send} />}
            </>
          )}
          {host ? (
            <>
              <button className="primary" onClick={() => act('accept')}>
                Abrir apuestas
                <ArrowRight />
              </button>
              {compatible(s.config).length > 1 && (
                <button className="secondary" onClick={() => act('swap')}>
                  <RefreshCw />
                  Cambiar prueba
                </button>
              )}
            </>
          ) : (
            <p className="center">Esperando a que se abran las apuestas…</p>
          )}
        </>
      )
    if (secret) {
      if (!p || (phase === 'bet' ? s.bets[id] : s.votes[id])) return progress()
      if (local && s.turn !== id)
        return (
          <Gate
            p={p}
            what={phase === 'bet' ? 'Apuesta en secreto.' : 'Vota en secreto.'}
            open={() => send({ type: 'open', as: id })}
          />
        )
      if (phase === 'bet') return <Betting key={id} {...{ s, p, send, now }} />
      return (
        <>
          <h2>Voto de {p.name}</h2>
          <p>Elige la mejor actuación. El voto es anónimo.</p>
          {s.actors
            .filter((k) => k !== id)
            .map((k) => (
              <button
                className="secondary"
                key={k}
                onClick={() => send({ type: 'vote', target: k, as: id })}
              >
                <Face p={byId(s, k)} />
              </button>
            ))}
          <button className="text" onClick={() => send({ type: 'vote', target: 'skip', as: id })}>
            Abstenerse
          </button>
        </>
      )
    }
    if (phase === 'judge')
      return (
        <>
          <h2>¿Quién ha ganado?</h2>
          {host ? (
            s.groups.map(([k]) => (
              <button className="primary" key={k} onClick={() => act('award', k)}>
                {names(s, k)}
              </button>
            ))
          ) : (
            <p>El anfitrión confirmará el resultado.</p>
          )}
        </>
      )
    if (g.live)
      return now < s.started ? (
        <div className="countdown">{Math.ceil((s.started - now) / 1000)}</div>
      ) : (
        <>
          <Details g={g} compact />
          <Timer end={s.until} total={g.seconds * 1000} now={now} />
          {privatePrompt(g.id) && local ? (
            <details>
              <summary>Solo para quien interpreta</summary>
              <h2>{s.puzzles.live?.prompt}</h2>
            </details>
          ) : (
            <h2 className="center">{s.puzzles.live?.prompt}</h2>
          )}
          {host && (
            <button className="primary" onClick={() => act('validate')}>
              {g.vote ? 'Abrir votación' : 'Confirmar resultado'}
            </button>
          )}
        </>
      )
    if (board) {
      if (s.started > now) return <div className="countdown">{Math.ceil((s.started - now) / 1000)}</div>
      if (local && g.id === 91 && hand !== id)
        return <Gate p={p} what="Elige tu jugada." open={() => open(id)} />
      return (
        <>
          <h2>{g.name}</h2>
          <p>{s.note}</p>
          <Face p={byId(s, s.turn)} />
          <Timer end={s.until} total={g.seconds * 1000} now={now} />
          <div className="gridplay board" style={{ '--n': g.id === 99 ? 7 : 3 } as React.CSSProperties}>
            {(g.id === 91 ? ['Piedra', 'Papel', 'Tijera'] : s.board).map((v, i) => (
              <button
                className="secondary"
                key={i}
                disabled={id !== s.turn || (g.id !== 91 && !!v)}
                onClick={() => send({ type: 'move', as: id, value: g.id === 91 ? v : String(i) })}
              >
                {g.id === 91 ? v : v ? (v === s.actors[0] ? '🔴' : '🟡') : '·'}
              </button>
            ))}
          </div>
        </>
      )
    }
    if (!p || !q || s.scores[id]) return progress()
    if (local && s.turn !== id)
      return (
        <Gate
          p={p}
          what={individual.name + ' · ' + individual.instructions}
          open={() => send({ type: 'open', as: id })}
        />
      )
    return (
      <>
        <div className="between">
          <Face p={p} />
          <b className="gold">{individual.name}</b>
        </div>
        <Mini
          key={id + q.start}
          p={q}
          id={individual.id}
          send={(value) => {
            if (value !== '') send({ type: 'move', value, as: id })
          }}
          offset={offset}
        />
        {q.start <= now && <Powers {...{ s, p, send }} />}
      </>
    )
  }
  return (
    <div className={'page narrow enter ' + (tv ? 'tv' : '')}>
      <Top
        title={
          phase === 'lobby'
            ? 'Sala ' + session?.code
            : phase === 'final'
              ? 'Fin de partida'
              : 'Ronda ' + s.round + (s.config.rounds ? ' / ' + s.config.rounds : '')
        }
        back={() => show(true)}
        right={
          <button className="tool" aria-label="Menú de partida" onClick={() => show(true)}>
            <Menu />
          </button>
        }
      />
      {!local && (
        <div className="between net">
          <span className={online ? 'green' : 'error'}>
            ● {online ? (tv ? 'Televisión' : 'En línea') : 'Reconectando…'}
          </span>
          {person && (
            <>
              <Face p={person} />
              <Money n={person.chips} />
            </>
          )}
          <span>{session?.code}</span>
        </div>
      )}
      {s.players.some((u) => !u.online) && (
        <p className="warning">
          Sin conexión ·{' '}
          {s.players
            .filter((u) => !u.online)
            .map((u) => u.name)
            .join(', ')}
        </p>
      )}
      {s.phase === 'play' && s.stage > 0 && (
        <div className="badge purple center">
          {events[s.event]} · Fase {s.stage + 1}
        </div>
      )}
      {s.carry > 0 && <div className="badge center">Bote acumulado · {fmt(s.carry)}</div>}
      <div className="panel stack enter" key={phase + s.round + s.stage}>
        {content()}
      </div>
      {menu && (
        <Sheet title={host ? 'Panel de anfitrión' : 'Menú de partida'} close={() => show(false)}>
          {control()}
        </Sheet>
      )}
      {link && session && (
        <Sheet title="Conectar a la sala" close={() => invite(false)}>
          <Invite session={session} tv={tv} />
        </Sheet>
      )}
      {cfg && (
        <Sheet title="Cambiar configuración" close={() => update(undefined)}>
          <Rules c={cfg} change={(d) => update({ ...cfg, ...d })} />
          <button
            className="primary"
            onClick={() => {
              send({ type: 'configure', config: cfg })
              update(undefined)
              show(false)
            }}
          >
            Guardar configuración
          </button>
        </Sheet>
      )}
    </div>
  )
}
