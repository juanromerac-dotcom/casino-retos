import { useEffect, useState } from 'react'
import { ArrowRight, Trophy, Share2, Home, RotateCcw, Settings } from 'lucide-react'
import { rank, fmt, byId, teams, game, canRecover, type State, type Send, type Player } from '../model'
import { Money, Face, Sheet } from './Common'
import { names } from './Betting'
import { Mini } from './Mini'
import { prefs, sound } from './audio'
import confetti from 'canvas-confetti'
import type { Nav } from './Menu'
const pct = (p: Player) => (p.bets ? Math.round((p.hits * 100) / p.bets) : 0)
function prizes(s: State) {
  const rows: [string, (p: Player) => number][] = [
    ['Más pruebas ganadas', (p) => p.wins],
    ['Mejor apostador', (p) => p.hits],
    ['Más apuestas fallidas', (p) => p.bets - p.hits],
    ['Mayor porcentaje de aciertos', pct],
    [
      'Mayor racha',
      (p) => {
        let best = 0,
          n = 0
        for (const r of s.records) {
          n = r.winners.includes(p.id) ? n + 1 : 0
          best = Math.max(n, best)
        }
        return best
      },
    ],
    [
      'Mayor remontada',
      (p) => Math.max(0, ...s.records.map((r) => r.order.indexOf(p.id) - rank(s).indexOf(p))),
    ],
    ['Mayor pérdida', (p) => Math.max(0, ...s.records.map((r) => -r.changes[p.id] || 0))],
    ['Más arriesgado', (p) => Math.max(0, ...s.records.map((r) => r.bets[p.id]?.amount || 0))],
    ['Más conservador', (p) => s.records.filter((r) => r.bets[p.id]?.amount === 0).length],
  ]
  const groups: [string, number[]][] = [
    ['Más inteligente', [2, 3]],
    ['Más rápido', [0]],
    ['Más afortunado', [11]],
    ['Más divertido', [6, 10]],
    ['Mejor memoria', [1]],
    ['Mayor precisión', [7]],
    ['Mejor estratega', [9, 11]],
  ]
  for (const [name, categories] of groups)
    rows.push([
      name,
      (p) =>
        s.records.filter((r) => r.winners.includes(p.id) && categories.includes(game(r.id).cat)).length,
    ])
  return rows.map(([name, score]) => {
    const best = Math.max(...s.players.map(score))
    return best > 0 ? (
      <p key={name}>
        {name} ·{' '}
        <b>
          {s.players
            .filter((p) => score(p) === best)
            .map((p) => p.name)
            .join(', ')}
        </b>
      </p>
    ) : null
  })
}
async function share(s: State) {
  const c = document.createElement('canvas')
  c.width = 900
  c.height = 280 + 66 * s.players.length
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#06352a'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.strokeStyle = '#e3ba63'
  ctx.lineWidth = 3
  ctx.strokeRect(18, 18, c.width - 36, c.height - 36)
  ctx.font = 'bold 54px sans-serif'
  ctx.fillStyle = '#ffdc7f'
  ctx.fillText('El Casino de los Retos', 60, 105)
  ctx.font = '32px sans-serif'
  ctx.fillText('Clasificación final · ' + s.round + ' rondas', 60, 165)
  rank(s).forEach((p, i) => {
    ctx.fillStyle = i ? '#fff' : '#ffdc7f'
    ctx.fillText(i + 1 + '.  ' + p.avatar + ' ' + p.name, 64, 244 + i * 66, 540)
    ctx.fillText(fmt(p.chips), 655, 244 + i * 66, 175)
  })
  const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!)))
  const file = new File([blob], 'resultados.png', { type: 'image/png' })
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
    } catch {}
    return
  }
  const a = document.createElement('a')
  a.download = file.name
  a.href = URL.createObjectURL(file)
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
export function Results({
  s,
  host,
  go,
  send,
  me,
  offset,
  config,
}: {
  s: State
  host: boolean
  go: Nav
  send: Send
  me: string
  offset: number
  config: () => void
}) {
  const final = s.phase === 'final',
    order = rank(s),
    r = s.records.at(-1)
  const [recover, set] = useState('')
  const top = order[0]
  useEffect(() => {
    sound(final ? 'final' : r?.winners.includes(me) || s.mode === 'local' ? 'win' : 'lose')
    if (!prefs.reduced && (final || r?.winners.length))
      confetti({
        particleCount: final ? 140 : 48,
        spread: 95,
        origin: { y: 0.5 },
        colors: ['#ffd568', '#f55d63', '#3cffa7', '#fdf7e0'],
      })
  }, [final, s.round])
  const max = Math.max(s.config.bank, ...s.records.flatMap((t) => Object.values(t.balances)))
  const opts = s.players.filter((p) => canRecover(s, p) && (s.mode === 'local' || me === p.id))
  const teamTotals = [...new Set(s.players.map((p) => p.team))]
    .map((k) => ({
      name: teams[k],
      n: s.players.filter((p) => p.team === k).reduce((a, p) => a + p.chips, 0),
    }))
    .sort((a, b) => b.n - a.n)
  return (
    <div className="stack">
      {final ? (
        <>
          <div className="center stack compact">
            <Trophy className="trophy" />
            <div className="eyebrow">{s.config.teams ? 'Equipo campeón' : 'Campeón absoluto'}</div>
            <h2 className="big">{s.config.teams ? teamTotals[0]?.name : top.name}</h2>
          </div>
          <div className="podium">
            {[1, 0, 2].map(
              (i) =>
                order[i] && (
                  <div className={'pod pod' + i} key={i}>
                    <div>{order[i].avatar}</div>
                    <b>{order[i].name}</b>
                    <Money n={order[i].chips} />
                    <i>{i + 1}</i>
                  </div>
                ),
            )}
          </div>
        </>
      ) : (
        <div className="center stack compact">
          <div className="eyebrow">Resultado · {game(r!.id).name}</div>
          <h2 className="big">
            {r?.winners.length
              ? '¡Gana ' + r.winners.map((i) => byId(s, i)?.name).join(' + ') + '!'
              : 'Sin ganador'}
          </h2>
          <p>{r?.reason}</p>
          <p>
            Bote de la ronda · <Money n={r!.pot} />
          </p>
        </div>
      )}
      {r?.event === 14 && (
        <div className="badge purple center">Premio misterioso · {fmt(s.prize)} fichas</div>
      )}
      {r && (
        <details open={!final}>
          <summary>Resultados y apuestas</summary>
          <div className="stack compact pad">
            {s.players.map((p) => (
              <div key={p.id} className="between">
                <div>
                  <Face p={p} />
                  <small>{r.scores[p.id]?.label}</small>
                </div>
                <div className="small">
                  {r.bets[p.id]?.amount
                    ? r.bets[p.id].amount + ' → ' + names(s, r.bets[p.id].target)
                    : 'Sin apuesta'}
                </div>
              </div>
            ))}
          </div>
        </details>
      )}
      <h2>Clasificación</h2>
      {s.config.teams &&
        teamTotals.map((t) => (
          <div className="between" key={t.name}>
            <b>{t.name}</b>
            <Money n={t.n} />
          </div>
        ))}
      {order.map((p, i) => {
        const delta = r?.changes[p.id] || 0,
          up = (r?.order.indexOf(p.id) ?? i) - i
        return (
          <div className="between standing" key={p.id}>
            <div>
              <div className="row">
                <b>{i + 1}.</b>
                <Face p={p} />
                {!!up && (
                  <small>
                    {up > 0 ? '▲' : '▼'}
                    {Math.abs(up)}
                  </small>
                )}
              </div>
              <small>
                {p.wins} victorias · {p.hits}/{p.bets} apuestas · {pct(p)} %
              </small>
            </div>
            <div className="right">
              <Money n={p.chips} />
              <small className={delta < 0 ? 'error' : 'green'}>
                {delta >= 0 ? '+' : ''}
                {fmt(delta)}
              </small>
            </div>
          </div>
        )
      })}
      {opts.map((p) => (
        <button
          className="secondary"
          key={p.id}
          onClick={() => {
            set(p.id)
            if (!s.recovery[p.id]) send({ type: 'recover', as: p.id })
          }}
        >
          Recuperar fichas · {p.name}
        </button>
      ))}
      {recover && s.recovery[recover] && (
        <Sheet title="Pulsa al ver el verde" close={() => set('')}>
          <Mini
            id={1}
            p={s.recovery[recover]}
            offset={offset}
            send={(value) => send({ type: 'recover', value, as: recover })}
          />
        </Sheet>
      )}
      {s.ledger.length > 0 && (
        <details>
          <summary>{s.mode === 'local' ? 'Movimientos de fichas' : 'Mis movimientos'}</summary>
          {s.ledger
            .slice()
            .reverse()
            .map((m, i) => (
              <div key={i} className="between pad">
                <small>
                  {m.round ? 'Ronda ' + m.round : 'Inicio'} · {byId(s, m.id)?.name} · {m.reason}
                </small>
                <b className={m.amount < 0 ? 'error' : 'green'}>
                  {m.amount > 0 ? '+' : ''}
                  {fmt(m.amount)}
                </b>
              </div>
            ))}
        </details>
      )}
      {final && (
        <>
          <details>
            <summary>Premios de la noche</summary>
            <div className="stack pad">{prizes(s)}</div>
          </details>
          <details>
            <summary>Evolución de las fichas</summary>
            {order.map((p) => (
              <div key={p.id}>
                <Face p={p} />
                <svg className="chart" viewBox="0 0 310 70">
                  <polyline
                    stroke="#fdd276"
                    strokeWidth={2}
                    fill="none"
                    points={[s.config.bank, ...s.records.map((t) => t.balances[p.id] ?? s.config.bank)]
                      .map((n, i) =>
                        [(i * 300) / Math.max(1, s.round) + 5, 65 - (60 * n) / max].join(','),
                      )
                      .join(' ')}
                  />
                </svg>
              </div>
            ))}
          </details>
          <details>
            <summary>Historial de rondas</summary>
            {s.records.map((t) => (
              <div className="pad" key={t.round}>
                <h3>
                  {t.round}. {game(t.id).name} · {fmt(t.pot)} fichas
                </h3>
                <p>
                  {t.winners.map((i) => byId(s, i)?.name).join(', ')} {t.reason}
                </p>
                {order.map((p) => (
                  <small key={p.id}>
                    {p.name} · Apuesta {t.bets[p.id]?.amount || 0} · Saldo {t.balances[p.id] ?? '—'}
                  </small>
                ))}
              </div>
            ))}
          </details>
          <button className="secondary" onClick={() => share(s)}>
            <Share2 />
            Compartir resultados
          </button>
        </>
      )}
      {host &&
        (final ? (
          <>
            <button className="primary" onClick={() => send({ type: 'rematch' })}>
              <RotateCcw />
              Revancha con los mismos jugadores
            </button>
            <button className="secondary" onClick={config}>
              <Settings />
              Cambiar configuración
            </button>
          </>
        ) : (
          <button className="primary" onClick={() => send({ type: 'start' })}>
            Siguiente ronda
            <ArrowRight />
          </button>
        ))}
      {final && (
        <button className="secondary" onClick={() => go('menu')}>
          <Home />
          Menú principal
        </button>
      )}
    </div>
  )
}
