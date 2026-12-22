import { useState } from 'react'
import { Copy, Share2, Tv, Check } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { type Profile } from '../model'
import { person, Identity } from './Setup'
import { art } from './Menu'
import { Top } from './Common'
export type Session = { code: string; watch: string; id: string; token: string }
export function Connect({
  tv,
  back,
  join,
}: {
  tv: boolean
  back: () => void
  join: (code: string, p: Profile) => void
}) {
  const [p, set] = useState(person(1)),
    [code, change] = useState(new URLSearchParams(location.search).get(tv ? 'tv' : 'sala') || '')
  return (
    <div className="page narrow enter">
      <Top title={tv ? 'Conectar TV' : 'Unirse a una sala'} back={back} />
      <div className="panel stack center">
        <img className="miniart" src={art(tv ? 'screen' : 'join')} alt="" />
        <h2>{tv ? 'Código de espectador' : 'Código de sala'}</h2>
        <p>
          {tv
            ? 'Introduce el código de TV que aparece en el móvil del anfitrión.'
            : 'Pide al anfitrión el código de seis cifras.'}
        </p>
        <input
          className="code"
          aria-label="Código"
          placeholder="000000"
          inputMode="numeric"
          maxLength={6}
          value={code}
          onChange={(e) => change(e.target.value.replace(/\D/g, '').slice(0, 6))}
        />
        {!tv && <Identity p={p} i={1} change={(d) => set({ ...p, ...d })} />}
        <button
          className="primary"
          disabled={code.length !== 6 || (!tv && !p.name.trim())}
          onClick={() => join(code, p)}
        >
          {tv ? 'Conectar pantalla' : 'Entrar en la sala'}
        </button>
      </div>
    </div>
  )
}
export function Invite({ session, tv }: { session: Session; tv: boolean }) {
  const [watch, toggle] = useState(false),
    [copied, set] = useState(false)
  const code = watch ? session.watch : session.code,
    url = new URL(import.meta.env.VITE_PUBLIC_URL || location.href)
  url.search = ''
  url.hash = ''
  url.searchParams.set(watch ? 'tv' : 'sala', code)
  const link = url.href
  async function copy() {
    try {
      await navigator.clipboard.writeText(link)
      set(true)
      setTimeout(() => set(false), 2000)
    } catch {
      window.prompt('Copia este enlace', link)
    }
  }
  return (
    <div className="stack center compact">
      <span className="eyebrow">{watch ? 'Código para la TV' : 'Código de sala'}</span>
      <div className="digits">{code}</div>
      <QRCodeSVG className="qr" value={link} marginSize={3} size={160} />
      {!tv && (
        <>
          <div className="actions">
            <button className="text" onClick={copy}>
              {copied ? <Check /> : <Copy />}
              {copied ? 'Copiado' : 'Copiar enlace'}
            </button>
            <button
              className="text"
              onClick={() =>
                navigator.share
                  ? navigator.share({ title: 'El Casino de los Retos', url: link }).catch(() => {})
                  : window.open('https://wa.me/?text=' + encodeURIComponent(link), '_blank', 'noopener')
              }
            >
              <Share2 />
              Compartir
            </button>
          </div>
          <button className="secondary" onClick={() => toggle(!watch)}>
            <Tv />
            {watch ? 'Volver a la invitación' : 'Código de TV · ' + session.watch}
          </button>
        </>
      )}
    </div>
  )
}
