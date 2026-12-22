import { useEffect, useRef, useState } from 'react'
import { get, set } from 'idb-keyval'
import { Menu, type Page } from './ui/Menu'
import { Setup } from './ui/Setup'
import { Library, More } from './ui/Extras'
import { Table } from './ui/Table'
import { Connect, type Session } from './ui/Network'
import { Dust, Sheet } from './ui/Common'
import {
  add,
  apply,
  create,
  advance,
  emptyHistory,
  type State,
  type Action,
  type Config,
  type Profile,
  type History,
} from './model'
import { request, listen } from './game/network'
import { sound } from './ui/audio'
import './game.css'
const url = new URL(location.href)
const route: Page = url.searchParams.has('tv')
  ? 'screen'
  : url.searchParams.has('sala')
    ? 'join'
    : 'menu'
export default function App() {
  const [page, navigate] = useState<Page>(route),
    [s, render] = useState<State>(),
    ref = useRef<State | undefined>(undefined)
  const [session, attach] = useState<Session>(),
    [hasLocal, local] = useState(false),
    [existing, stored] = useState<Session>(),
    [choose, prompt] = useState(false)
  const [error, warn] = useState(''),
    [online, connected] = useState(true),
    [offset, sync] = useState(0),
    [busy, wait] = useState(false)
  const [stats, record] = useState<State[]>([]),
    [custom, configure] = useState<State>()
  const revision = useRef(0),
    queue = useRef(Promise.resolve()),
    gen = useRef(0),
    hist = useRef<History>(emptyHistory())
  function fail(e: unknown) {
    warn((e as Error).message || 'No se ha podido completar la acción.')
  }
  useEffect(() => {
    if (error) {
      const id = setTimeout(() => warn(''), 4500)
      return () => clearTimeout(id)
    }
  }, [error])
  function change(state: State) {
    ref.current = state
    render({ ...state })
    if (state.mode === 'local') {
      local(state.phase !== 'final')
      hist.current = state.history
      set('history', state.history).catch(fail)
      set('local', state).catch(fail)
    }
    if (state.phase === 'final' && state.round && !stats.some((x) => x.id === state.id)) {
      record((old) => {
        const list = [
          { ...state, ledger: [], puzzles: {}, history: emptyHistory() },
          ...old.filter((x) => x.id !== state.id),
        ].slice(0, 30)
        set('stats', list).catch(fail)
        return list
      })
    }
  }
  async function network(payload: Record<string, unknown>, saved?: Session, enter = false) {
    const version = gen.current
    const start = Date.now()
    const x = await request({
      ...payload,
      code: saved?.code || payload.code,
      token: saved?.token,
      watch: saved?.watch,
    })
    if (version !== gen.current || (!enter && x.version < revision.current)) return
    revision.current = x.version
    connected(true)
    sync(x.now - (start + Date.now()) / 2)
    if (enter) {
      if (location.protocol !== 'file:') window.history.replaceState(null, '', location.pathname)
      const info = x.session || saved!
      attach(info)
      stored(info)
      await set('session', info)
      navigate('game')
      sessionStorage.setItem('current', 'network')
    }
    change(x.state)
  }
  function enter(payload: Record<string, unknown>, saved?: Session) {
    wait(true)
    network(payload, saved, true)
      .catch((e) => {
        fail(e)
        sessionStorage.removeItem('current')
      })
      .finally(() => wait(false))
  }
  async function resume(kind: string) {
    prompt(false)
    if (kind === 'network') {
      const info = await get<Session>('session')
      if (info) enter({ op: 'sync' }, info)
      return
    }
    const old = await get<State>('local')
    if (old) {
      attach(undefined)
      sync(0)
      change(old)
      navigate('game')
      sessionStorage.setItem('current', 'local')
    }
  }
  useEffect(() => {
    void Promise.all([get('history'), get('stats'), get('local'), get('session')])
      .then(([history, results, last, saved]) => {
        if (history) hist.current = history
        if (results) record(results)
        if (saved) stored(saved)
        if (last) local(last.phase !== 'final')
        const which = sessionStorage.getItem('current')
        if (which && route === 'menu') void resume(which)
        else if (saved && url.searchParams.get('sala') === saved.code && saved.id !== 'tv')
          void resume('network')
      })
      .catch(fail)
  }, [])
  function go(next: Page) {
    if (
      ('casinoArt' in globalThis || location.protocol === 'file:') &&
      ['create', 'join', 'screen'].includes(next)
    ) {
      warn(
        'Para las salas y la TV, abre la versión web. Este archivo permite jugar en un solo dispositivo y practicar sin conexión.',
      )
      return
    }
    if (next === 'continue') {
      if (hasLocal && existing) prompt(true)
      else void resume(hasLocal ? 'local' : 'network')
      return
    }
    if (next === 'menu') {
      if (
        ref.current?.mode === 'local' &&
        page === 'game' &&
        !ref.current.paused &&
        ref.current.phase !== 'final'
      )
        send({ type: 'pause' })
      gen.current++
      attach(undefined)
      configure(undefined)
      sessionStorage.removeItem('current')
      if (location.protocol !== 'file:') window.history.replaceState(null, '', location.pathname)
    }
    warn('')
    navigate(next)
    window.scrollTo(0, 0)
  }
  function send(a: Action) {
    const st = ref.current
    if (!st) return
    if (a.type === 'wild') sound('wild')
    if (a.type === 'bet') sound('bet')
    if (session) {
      const key = st.roundKey,
        version = gen.current,
        nonce = crypto.randomUUID?.() || Date.now() + '' + Math.random()
      queue.current = queue.current
        .then(async () => {
          if (version !== gen.current) return
          await network({ op: 'act', action: { ...a, key }, nonce }, session)
        })
        .catch(fail)
    } else {
      try {
        apply(st, st.host, a)
        if (a.type === 'move') {
          const r = st.scores[a.as || st.host]
          if (r) sound(r.ok ? 'ok' : 'bad')
        }
        if (st.phase === 'lobby' && a.type === 'rematch') apply(st, st.host, { type: 'start' })
        change(st)
      } catch (e) {
        fail(e)
      }
    }
  }
  useEffect(() => {
    if (page !== 'game') return
    if (session) {
      let active = true,
        inFlight = false
      async function tick() {
        if (!active || inFlight) return
        inFlight = true
        const pending = queue.current
        await pending
        if (active && queue.current === pending)
          try {
            await network({ op: 'sync' }, session)
          } catch (e) {
            connected(false)
            if ((e as Error).message.includes('sesión')) fail(e)
          }
        inFlight = false
      }
      const unsubscribe = listen(session.code, tick)
      const id = window.setInterval(tick, 750)
      window.addEventListener('online', tick)
      document.addEventListener('visibilitychange', tick)
      return () => {
        active = false
        unsubscribe()
        clearInterval(id)
        window.removeEventListener('online', tick)
        document.removeEventListener('visibilitychange', tick)
      }
    }
    const timer = window.setInterval(() => {
      const t = ref.current,
        now = Date.now()
      if (!t || t.paused) return
      if (
        (t.until && t.until <= now) ||
        (t.deadline && t.deadline <= now) ||
        (t.phase === 'play' && Object.values(t.puzzles).some((p) => p.start && !p.done && p.end <= now))
      ) {
        advance(t, now)
        change(t)
      }
    }, 100)
    return () => clearInterval(timer)
  }, [page, session])
  function launch(people: Profile[], config: Config) {
    if (page === 'create') {
      enter({ op: 'create', profile: people[0], config })
      return
    }
    const t = create('local', 'p0', config)
    t.history = hist.current
    for (const p of people) add(t, p)
    apply(t, t.host, { type: 'start' })
    attach(undefined)
    sync(0)
    change(t)
    sessionStorage.setItem('current', 'local')
    go('game')
  }
  const back = () => go('menu')
  return (
    <>
      <Dust />
      {page === 'menu' ? (
        <Menu go={go} resume={hasLocal || !!existing} />
      ) : page === 'game' && s ? (
        <Table
          {...{ s, session, send, offset, online, go }}
          change={() => {
            configure(s)
            go('local')
          }}
        />
      ) : ['quick', 'local', 'create'].includes(page) ? (
        <Setup
          kind={page}
          profiles={custom?.players}
          config={custom?.config}
          back={back}
          submit={launch}
        />
      ) : page === 'join' || page === 'screen' ? (
        <Connect
          tv={page === 'screen'}
          back={back}
          join={(code, profile) => enter({ op: page === 'screen' ? 'watch' : 'join', code, profile })}
        />
      ) : page === 'library' || page === 'practice' ? (
        <Library practice={page === 'practice'} back={back} />
      ) : (
        <More
          page={page}
          back={back}
          stats={stats}
          reset={() => {
            hist.current = emptyHistory()
            void set('history', hist.current)
          }}
        />
      )}
      {choose && (
        <Sheet title="Continuar partida" close={() => prompt(false)}>
          <button className="secondary" onClick={() => resume('local')}>
            Un solo dispositivo
          </button>
          <button className="secondary" onClick={() => resume('network')}>
            Sala {existing?.code}
          </button>
        </Sheet>
      )}
      {busy && <div className="busy">Conectando…</div>}
      {error && (
        <button className="toast" role="alert" onClick={() => warn('')}>
          {error}
        </button>
      )}
    </>
  )
}
