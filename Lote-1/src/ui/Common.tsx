import { ArrowLeft, Check, X, Volume2, VolumeX, Coins } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { type Challenge, type Profile, levels, cats, symbols, fmt } from '../model'
import { usePrefs } from './audio'
export function Top({ title, back, right }: { title: string; back: () => void; right?: ReactNode }) {
  const [p, set] = usePrefs()
  return (
    <div className="bar row">
      <button className="tool" aria-label="Volver" onClick={back}>
        <ArrowLeft />
      </button>
      <h1>{title}</h1>
      {right ?? (
        <button
          className="tool"
          aria-label={p.sound ? 'Silenciar' : 'Activar sonido'}
          onClick={() => set({ sound: !p.sound })}
        >
          {p.sound ? <Volume2 /> : <VolumeX />}
        </button>
      )}
    </div>
  )
}
export function Sheet({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      className="panel"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="stack">
        <div className="between">
          <h2>{title}</h2>
          <button className="tool" aria-label="Cerrar" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Face({ p }: { p: Profile }) {
  return (
    <span className="face">
      <i>{p?.avatar}</i>
      {p?.name || 'Jugador anterior'}
    </span>
  )
}
export function Money({ n }: { n: number }) {
  const [amount, show] = useState(n)
  const last = useRef(n)
  useEffect(() => {
    const start = performance.now(),
      from = last.current
    last.current = n
    if (from === n || document.documentElement.classList.contains('reduced')) {
      show(n)
      return
    }
    let frame: number
    function count(t: number) {
      const f = Math.min(1, (t - start) / 340)
      show(Math.round(from + (n - from) * (1 - (1 - f) ** 3)))
      if (f < 1) frame = requestAnimationFrame(count)
    }
    frame = requestAnimationFrame(count)
    return () => cancelAnimationFrame(frame)
  }, [n])
  return (
    <span className="money">
      <Coins />
      {fmt(amount)}
    </span>
  )
}
export function Toggle({ label, on, click }: { label: string; on: boolean; click: () => void }) {
  return (
    <button
      type="button"
      className={'between toggle ' + (on ? 'on' : '')}
      role="switch"
      aria-checked={on}
      onClick={click}
    >
      {label}
      <i>{on && <Check />}</i>
    </button>
  )
}
export function AudioSettings({ full = false }: { full?: boolean }) {
  const [p, change] = usePrefs()
  return (
    <>
      <Toggle label="Efectos de sonido" on={p.sound} click={() => change({ sound: !p.sound })} />
      <Toggle label="Música ambiental" on={p.music} click={() => change({ music: !p.music })} />
      {full && (
        <>
          <label className="between">
            Volumen · {p.volume} %
            <input
              type="range"
              min="0"
              max="100"
              value={p.volume}
              onChange={(e) => change({ volume: +e.target.value })}
            />
          </label>
          <Toggle label="Vibración" on={p.vibrate} click={() => change({ vibrate: !p.vibrate })} />
          <Toggle
            label="Reducir animaciones"
            on={p.reduced}
            click={() => change({ reduced: !p.reduced })}
          />
        </>
      )}
    </>
  )
}
export function Details({
  g,
  level,
  compact = false,
}: {
  g: Challenge
  level?: number
  compact?: boolean
}) {
  return (
    <div className="stack center">
      <div className="eyebrow">
        {symbols[g.cat]} {cats[g.cat]}
      </div>
      <h2 className="big">{g.name}</h2>
      <div className="actions">
        <span className="badge">{g.live ? 'Presencial' : 'Digital'}</span>
        <span className="badge">{g.seconds} s</span>
        {level !== undefined && <span className="badge">{levels[level]}</span>}
      </div>
      <p className="lead">
        {g.instructions} {g.win}
      </p>
      {g.live && (
        <p>
          {g.material ? 'Necesitáis ' + g.material.toLowerCase() + '. ' : 'Sin material. '}Si no es
          seguro, cambiad de prueba.
        </p>
      )}
      {!compact && (
        <p className="small">
          Compatible con un móvil, sala y TV. Los empates exactos se resuelven por sorteo entre quienes
          empaten.
        </p>
      )}
    </div>
  )
}
export function useClock(period = 100) {
  const [now, set] = useState(Date.now)
  useEffect(() => {
    const t = window.setInterval(() => set(Date.now()), period)
    return () => clearInterval(t)
  }, [period])
  return now
}
export function Timer({ end, now, total }: { end: number; now: number; total: number }) {
  return !end ? null : (
    <div className={'clock ' + (end - now < 4000 ? 'urgent' : '')}>
      <progress max={total} value={Math.max(0, end - now)} />
      <b>{Math.ceil(Math.max(0, end - now) / 1000)} s</b>
    </div>
  )
}
export function Dust() {
  return (
    <div className="dust" aria-hidden>
      {Array.from({ length: 47 }, (_, i) => (
        <i
          key={i}
          style={{
            width: 1 + (i % 3),
            height: 1 + (i % 3),
            left: ((i * 31.7) % 100) + '%',
            top: ((i * i * 3.71) % 100) + '%',
            animationDelay: -i * 0.6 + 's',
          }}
        />
      ))}
    </div>
  )
}
