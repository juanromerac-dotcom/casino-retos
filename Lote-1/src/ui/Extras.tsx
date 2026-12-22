import { useState } from 'react'
import { ChevronRight, Trash2, Gamepad2 } from 'lucide-react'
import { catalog, cats, symbols, clean, levels, type Challenge, type State, fmt } from '../model'
import { Top, Sheet, Details, AudioSettings } from './Common'
import { Practice } from './Mini'
export function Library({ practice, back }: { practice: boolean; back: () => void }) {
  const [filter, set] = useState(-1),
    [q, search] = useState(''),
    [info, select] = useState<Challenge>(),
    [active, start] = useState<Challenge>(),
    [level, difficulty] = useState(1)
  const can = (g: Challenge) => !g.live
  const pool = catalog.filter(
    (g) =>
      (!practice || can(g)) &&
      (filter < 0 || g.cat === filter) &&
      clean(g.name + ' ' + g.instructions).includes(clean(q)),
  )
  if (active) return <Practice g={active} level={level} back={() => start(undefined)} />
  return (
    <div className="page enter">
      <Top title={practice ? 'Practicar minijuegos' : 'Biblioteca de pruebas'} back={back} />
      <div className="panel stack">
        <div className="two">
          <input
            aria-label="Buscar prueba"
            placeholder="Buscar prueba…"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <select aria-label="Categoría" value={filter} onChange={(e) => set(+e.target.value)}>
            <option value="-1">Todas las categorías</option>
            {cats.map((x, i) => (
              <option key={i} value={i}>
                {x}
              </option>
            ))}
          </select>
        </div>
        <div className="between">
          <b>{pool.length} pruebas</b>
          <span className="muted">
            {practice ? 'Entrenamiento individual' : 'Elige una para ver las reglas'}
          </span>
        </div>
        <div className="two list">
          {pool.map((g) => (
            <button className="tile" key={g.id} onClick={() => select(g)}>
              <i>{symbols[g.cat]}</i>
              <div>
                {g.name}
                <small>
                  {g.live ? 'Presencial' : 'Digital'} · {g.seconds} s
                </small>
              </div>
              <ChevronRight />
            </button>
          ))}
        </div>
        {info && (
          <Sheet title={'Prueba ' + info.id} close={() => select(undefined)}>
            <Details g={info} />
            {can(info) && (
              <>
                <select
                  aria-label="Dificultad"
                  value={level}
                  onChange={(e) => difficulty(+e.target.value)}
                >
                  {levels.slice(0, 3).map((x, i) => (
                    <option key={i} value={i}>
                      {x}
                    </option>
                  ))}
                </select>
                <button
                  className="primary"
                  onClick={() => {
                    start(info)
                    select(undefined)
                  }}
                >
                  <Gamepad2 />
                  Practicar
                </button>
              </>
            )}
          </Sheet>
        )}
      </div>
    </div>
  )
}
const help = [
  [
    'Prepara la mesa',
    'Reunid de 2 a 20 personas. En un dispositivo, pasad el móvil cuando aparezca el siguiente nombre. Si cada persona tiene uno, cread una sala y compartid el código. Para la TV usad el código de espectador.',
  ],
  [
    'Descubrid el reto',
    'La ruleta decide la categoría. Leed las reglas y comprobad si tenéis el material. Podéis cambiar de prueba o anular la ronda si no es seguro.',
  ],
  [
    'Apostad en secreto',
    'Usad fichas ficticias o pasad sin apostar. Si participas, solo puedes apostar por ti o por tu grupo. En un reto individual, el resto puede apostar al éxito o al fracaso.',
  ],
  [
    'Jugad',
    'Esperad a la cuenta atrás. Los retos digitales se puntúan en el juego. En los presenciales el anfitrión confirma el resultado o se vota en secreto. No puedes votarte a ti mismo.',
  ],
  [
    'Repartid el bote',
    'El bote se reparte en proporción a lo apostado a la opción ganadora. Si nadie acierta, pasa a la siguiente ronda. La banca da 50 fichas por victoria salvo premios especiales. Un empate exacto se decide por sorteo.',
  ],
  [
    'Ganad la partida',
    'Gana quien tenga más fichas al final. En equipos, se suman los saldos. Si te quedas sin fichas, puedes recuperarlas con un reto cada tres rondas. Todas las fichas son ficticias, sin valor ni intercambio por dinero.',
  ],
]
export function More({
  page,
  back,
  reset,
  stats,
}: {
  page: string
  back: () => void
  reset: () => void
  stats: State[]
}) {
  const [done, set] = useState(false)
  return (
    <div className="page narrow enter">
      <Top
        title={page === 'settings' ? 'Configuración' : page === 'help' ? 'Cómo jugar' : 'Estadísticas'}
        back={back}
      />
      <div className="panel stack">
        {page === 'settings' ? (
          <>
            <AudioSettings full />
            <hr />
            <button
              className="secondary"
              disabled={done}
              onClick={() => {
                reset()
                set(true)
              }}
            >
              <Trash2 />
              {done ? 'Historial reiniciado' : 'Reiniciar historial de selección'}
            </button>
            <p className="small">
              La próxima partida local volverá a sortear todo el catálogo. Las estadísticas y las
              partidas guardadas se conservan.
            </p>
          </>
        ) : page === 'help' ? (
          help.map(([t, d], i) => (
            <article key={t} className="stack compact">
              <h3 className="gold">
                {i + 1}. {t}
              </h3>
              <p>{d}</p>
            </article>
          ))
        ) : (
          <>
            <h2>Partidas en este dispositivo</h2>
            {stats.length === 0 ? (
              <p>
                Cuando terminéis la primera partida veréis aquí las victorias, los aciertos y los saldos.
              </p>
            ) : (
              stats.map((s) => (
                <div key={s.id} className="stack">
                  <h3 className="gold">
                    {s.round} rondas · {s.players.length} jugadores
                  </h3>
                  {s.players.map((p) => (
                    <div className="between" key={p.id}>
                      <div>
                        {p.avatar} {p.name}
                        <small>
                          {p.wins} victorias · {p.hits}/{p.bets} apuestas acertadas
                        </small>
                      </div>
                      <b>{fmt(p.chips)}</b>
                    </div>
                  ))}
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  )
}
