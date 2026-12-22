import {
  BookOpen,
  ChartNoAxesColumn,
  Gamepad2,
  CircleHelp,
  Settings,
  Volume2,
  VolumeX,
  Music2,
  Music4,
  Zap,
  Play,
  ChevronRight,
} from 'lucide-react'
import { usePrefs } from './audio'
export type Page =
  | 'menu'
  | 'local'
  | 'quick'
  | 'create'
  | 'join'
  | 'screen'
  | 'library'
  | 'practice'
  | 'settings'
  | 'help'
  | 'stats'
  | 'continue'
  | 'game'
export type Nav = (p: Page) => void
const modes = [
  ['local', 'Un solo dispositivo', 'Pasad el móvil por turnos'],
  ['create', 'Crear sala', 'Invita a tus amigos'],
  ['join', 'Unirse a una sala', 'Entra con un código'],
  ['screen', 'Conectar TV', 'Juega en pantalla grande'],
] as const
export const art = (id: string) =>
  (globalThis as { casinoArt?: Record<string, string> }).casinoArt?.[id] || './art/' + id + '.webp'
export function Menu({ go, resume }: { go: Nav; resume: boolean }) {
  const [p, change] = usePrefs()
  return (
    <div className="home enter">
      <header className="top">
        <button className="tool help" onClick={() => go('help')}>
          <CircleHelp />
          Cómo jugar
        </button>
        <div className="row tools">
          <button
            className={'tool ' + (p.music ? 'lit' : '')}
            aria-label={p.music ? 'Desactivar música' : 'Activar música'}
            title="Música"
            onClick={() => change({ music: !p.music })}
          >
            {p.music ? (
              <Music4 />
            ) : (
              <>
                <Music2 />
                <span className="slash" />
              </>
            )}
          </button>
          <button
            className="tool"
            aria-label={p.sound ? 'Silenciar efectos' : 'Activar efectos'}
            title="Efectos de sonido"
            onClick={() => change({ sound: !p.sound })}
          >
            {p.sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            className="tool"
            aria-label="Configuración"
            title="Configuración"
            onClick={() => go('settings')}
          >
            <Settings />
          </button>
        </div>
      </header>
      <main className="menu">
        <h1 className="brand">
          <img fetchPriority="high" src={art('marca')} alt="El Casino de los Retos" />
        </h1>
        <div className="modes">
          {modes.map(([id, title, sub], i) => (
            <button onClick={() => go(id)} className={'mode mode' + i} key={id}>
              <i className="shine" />
              <img src={art(id)} alt="" />
              <strong>{title}</strong>
              <span>{sub}</span>
              <b className="gem">◆</b>
            </button>
          ))}
        </div>
        <div className="actions">
          {resume && (
            <button className="primary quick" onClick={() => go('continue')}>
              <Play fill="currentColor" />
              Continuar partida
            </button>
          )}
          <button className={resume ? 'secondary quick' : 'primary quick'} onClick={() => go('quick')}>
            <Zap fill="currentColor" />
            Partida rápida
          </button>
        </div>
        <nav className="links">
          {(
            [
              ['library', 'Biblioteca de pruebas', BookOpen],
              ['practice', 'Practicar minijuegos', Gamepad2],
              ['stats', 'Estadísticas', ChartNoAxesColumn],
            ] as const
          ).map(([id, label, Icon]) => (
            <button key={id} onClick={() => go(id)}>
              <Icon />
              {label}
              <ChevronRight className="more" />
            </button>
          ))}
        </nav>
      </main>
    </div>
  )
}
