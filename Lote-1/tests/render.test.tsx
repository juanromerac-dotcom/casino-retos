import { it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Table } from '../src/ui/Table'
import { create, apply, add, view, initial, catalog, avatars, privatePrompt } from '../src/model'
vi.mock('../src/ui/audio', () => ({
  sound: () => {},
  prefs: { reduced: true },
  usePrefs: () => [{ sound: false }, () => {}],
}))
for (const g of catalog)
  it('Vistas móvil y TV · ' + g.id + ' ' + g.name, () => {
    const s = create('online', 'p0', { ...initial, special: 0, rounds: 1 })
    add(s, { name: 'Hugo', avatar: avatars[0], team: 0 })
    add(s, { name: 'Elisa', avatar: avatars[1], team: 1 })
    const at = Date.now() - 4000
    apply(s, s.host, { type: 'start' }, at)
    s.actors = s.candidates = ['p0', 'p1']
    s.groups = [['p0'], ['p1']]
    s.challenge = s.original = g.id
    s.category = g.cat
    apply(s, s.host, { type: 'skipSpin' }, at)
    apply(s, s.host, { type: 'accept' }, at)
    apply(s, 'p0', { type: 'bet', target: 'p0', amount: 50 }, at)
    const render = (id: string) =>
      renderToStaticMarkup(
        <Table
          s={view(s, id, Date.now())}
          send={() => {}}
          go={() => {}}
          online={true}
          offset={0}
          change={() => {}}
          session={{ id, watch: '123456', code: '654321', token: '' }}
        />,
      )
    const bets = render('tv')
    expect(bets).toContain('Apuestas privadas')
    expect(bets).not.toContain('Confirmar apuesta')
    apply(s, s.host, { type: 'close' }, at)
    const mobile = render('p0'),
      tv = render('tv')
    expect(mobile.length).toBeGreaterThan(300)
    expect(tv).not.toContain('Panel de anfitrión')
    expect(tv).not.toContain('Confirmar resultado')
    if (g.live && privatePrompt(g.id)) expect(view(s, 'tv', Date.now()).puzzles.live).toBeUndefined()
    if (!g.live && ![91, 92, 99].includes(g.id)) {
      expect(mobile).toContain('arena')
      expect(tv).not.toContain('arena')
      expect(view(s, 'p1', Date.now()).puzzles.p0).toBeUndefined()
      expect(view(s, 'p1', Date.now()).puzzles.p1.answer).toBe('')
    }
  })
