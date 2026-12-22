import { useState } from 'react'
import { Users, Plus, X, Shuffle, ChevronDown, Play } from 'lucide-react'
import {
  avatars,
  teams,
  cats,
  symbols,
  levels,
  filters,
  initial,
  compatible,
  valid,
  mix,
  fmt,
  type Profile,
  type Config,
} from '../model'
import { Sheet, Toggle, AudioSettings, Top } from './Common'
export const person = (i: number): Profile => ({ name: '', avatar: avatars[i], team: i % 2 })
export function Identity({
  p,
  i,
  change,
  remove,
  team,
}: {
  p: Profile
  i: number
  change: (d: Partial<Profile>) => void
  remove?: () => void
  team?: boolean
}) {
  const [show, set] = useState(false)
  return (
    <div className="row identity">
      <button className="avatar" aria-label={'Avatar de jugador ' + (i + 1)} onClick={() => set(true)}>
        {p.avatar}
      </button>
      <input
        value={p.name}
        autoComplete="off"
        maxLength={18}
        placeholder={'Jugador ' + (i + 1)}
        aria-label={'Nombre del jugador ' + (i + 1)}
        onChange={(e) => change({ name: e.target.value })}
      />
      {team && (
        <select aria-label="Equipo" value={p.team} onChange={(e) => change({ team: +e.target.value })}>
          {teams.map((t, j) => (
            <option value={j} key={t}>
              {t}
            </option>
          ))}
        </select>
      )}
      {remove && (
        <button aria-label="Quitar jugador" className="text" onClick={remove}>
          <X />
        </button>
      )}
      {show && (
        <Sheet title="Elige tu avatar" close={() => set(false)}>
          <div className="avatarGrid">
            {avatars.map((a) => (
              <button
                key={a}
                className={'avatar ' + (p.avatar === a ? 'selected' : '')}
                onClick={() => {
                  change({ avatar: a })
                  set(false)
                }}
              >
                {a}
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  )
}
export function Rules({ c, change }: { c: Config; change: (v: Partial<Config>) => void }) {
  const [custom, set] = useState<string[]>([])
  function num(
    k: 'bank' | 'rounds' | 'level' | 'min' | 'betTime' | 'special' | 'timeout',
    label: string,
    list: number[],
    unit = '',
  ) {
    const val = c[k],
      own = ['bank', 'rounds'].includes(k),
      other = custom.includes(k) || !list.includes(val)
    return (
      <label>
        {label}
        <select
          value={other ? 'other' : val}
          onChange={(e) => {
            const x = e.target.value
            if (x === 'other') {
              set([...custom, k])
              return
            }
            set(custom.filter((i) => i !== k))
            change({ [k]: +x })
          }}
        >
          {list.map((i) => (
            <option key={i} value={i}>
              {k === 'level'
                ? levels[i]
                : !i
                  ? k === 'special'
                    ? 'Desactivadas'
                    : 'Sin límite'
                  : (k === 'special' ? 'Cada ' : '') + fmt(i) + unit}
            </option>
          ))}
          {own && <option value="other">Personalizar</option>}
        </select>
        {other && (
          <input
            aria-label={label + ' personalizado'}
            type="number"
            min="1"
            max="1000000"
            value={val || ''}
            onChange={(e) => change({ [k]: +e.target.value })}
          />
        )}
      </label>
    )
  }
  function choices(k: 'cats' | 'filters', arr: string[]) {
    return (
      <div className="choices">
        {arr.map((label, i) => (
          <button
            key={label}
            aria-pressed={c[k].includes(i)}
            onClick={() =>
              change({ [k]: c[k].includes(i) ? c[k].filter((x) => x !== i) : [...c[k], i] })
            }
          >
            {k === 'cats' ? symbols[i] + ' ' : ''}
            {label}
          </button>
        ))}
      </div>
    )
  }
  return (
    <>
      <div className="two">
        {num('bank', 'Fichas iniciales', [500, 1000, 2000, 5000])}
        {num('rounds', 'Rondas', [5, 10, 15, 20, 25, 30, 0])}
        {num('level', 'Dificultad', [0, 1, 2, 3])}
        <label>
          Modalidad
          <select value={+c.teams} onChange={(e) => change({ teams: !!+e.target.value })}>
            <option value="0">Individual</option>
            <option value="1">Por equipos</option>
          </select>
        </label>
      </div>
      <details>
        <summary>
          Apuestas y reglas <ChevronDown />
        </summary>
        <div className="stack pad">
          <div className="two">
            {num('min', 'Apuesta mínima', [10, 25, 50, 100])}
            <label>
              Máxima · 0 sin límite
              <input
                type="number"
                min="0"
                value={c.max || ''}
                placeholder="Sin límite"
                onChange={(e) => change({ max: +e.target.value })}
              />
            </label>
            {num('betTime', 'Tiempo para apostar', [10, 15, 30, 45, 60, 0], ' s')}
            {num('special', 'Rondas especiales', [3, 5, 10, 0])}
            {num('timeout', 'Espera por desconexión', [15, 30, 60, 120, 300], ' s')}
          </div>
          <Toggle label="Comodines" on={c.wild} click={() => change({ wild: !c.wild })} />
          <Toggle
            label="Recuperación de fichas"
            on={c.recover}
            click={() => change({ recover: !c.recover })}
          />
          <AudioSettings />
        </div>
      </details>
      <details>
        <summary>
          Categorías y filtros · {compatible(c).length} pruebas
          <ChevronDown />
        </summary>
        <div className="stack pad">
          <div className="between">
            <h3>Categorías</h3>
            <button className="text" onClick={() => change({ cats: c.cats.length ? [] : initial.cats })}>
              {c.cats.length ? 'Quitar todas' : 'Todas'}
            </button>
          </div>
          {choices('cats', cats)}
          <h3>Filtros</h3>
          {choices('filters', filters)}
          {!compatible(c).length && <p className="error">Esta combinación no permite ninguna prueba.</p>}
        </div>
      </details>
    </>
  )
}
export function Setup({
  kind,
  back,
  submit,
  profiles,
  config,
}: {
  kind: string
  back: () => void
  submit: (people: Profile[], c: Config) => void
  profiles?: Profile[]
  config?: Config
}) {
  const online = kind === 'create',
    quick = kind === 'quick'
  const [c, update] = useState(
    config || { ...initial, ...(quick ? { rounds: 5, filters: [3], betTime: 15 } : {}) },
  )
  const [people, set] = useState(profiles || Array.from({ length: online ? 1 : 2 }, (_, i) => person(i)))
  const [error, warn] = useState('')
  const change = (x: Partial<Config>) => update({ ...c, ...x })
  function launch() {
    try {
      valid(c)
      const ready = people.map((p, i) => ({ ...p, name: p.name.trim() || 'Jugador ' + (i + 1) }))
      if (new Set(ready.map((p) => p.name.toLowerCase())).size !== ready.length)
        throw Error('Usa nombres distintos.')
      if (c.teams && !online && new Set(ready.map((p) => p.team)).size < 2)
        throw Error('Crea al menos dos equipos.')
      warn('')
      submit(ready, c)
    } catch (e) {
      warn((e as Error).message)
    }
  }
  return (
    <div className="page narrow enter">
      <Top
        title={online ? 'Crear sala' : quick ? 'Partida rápida' : 'Un solo dispositivo'}
        back={back}
      />
      <div className="panel stack">
        <h2 className="row">
          <Users />
          {online ? 'Tu perfil de anfitrión' : 'Jugadores · ' + people.length}
        </h2>
        {people.map((p, i) => (
          <Identity
            key={i}
            p={p}
            i={i}
            team={c.teams}
            change={(d) => set(people.map((q, j) => (i === j ? { ...q, ...d } : q)))}
            remove={people.length > 2 ? () => set(people.filter((_, j) => i !== j)) : undefined}
          />
        ))}
        {!online && people.length < 20 && (
          <button className="secondary" onClick={() => set([...people, person(people.length)])}>
            <Plus />
            Añadir jugador
          </button>
        )}
        {c.teams && !online && (
          <button
            className="secondary"
            onClick={() =>
              set(
                mix(people).map((p, i) => ({
                  ...p,
                  team: i % Math.max(2, new Set(people.map((p) => p.team)).size),
                })),
              )
            }
          >
            <Shuffle />
            Repartir equipos
          </button>
        )}
        {quick ? (
          <p className="center">5 rondas digitales · 1.000 fichas · 15 s para apostar</p>
        ) : (
          <Rules c={c} change={change} />
        )}
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <button className="primary" onClick={launch}>
          <Play fill="currentColor" />
          {online ? 'Crear sala' : 'Empezar partida'}
        </button>
        <p className="small center">Solo se juega con fichas virtuales sin valor económico.</p>
      </div>
    </div>
  )
}
