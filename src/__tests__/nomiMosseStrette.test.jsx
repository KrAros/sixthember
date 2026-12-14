// III: in una cella stretta il nome della mossa prende tutta la riga, potenza e tipo vanno sotto
// (mockup III, variante C). jsdom non misura: qui solo le classi, la misura vera è in Chrome.
import { describe, it, expect, beforeAll, afterEach } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { caricaLingua } from '../i18n.js'
import useCalcStore from '../store/useCalcStore'
import PokemonPanel from '../components/editor/SlotEditor.jsx'

beforeAll(() => caricaLingua('it'))
const iniziale = useCalcStore.getInitialState()
const copia = { ...iniziale }
afterEach(() => Object.assign(iniziale, copia))

describe('mosse in cella stretta', () => {
  it('la cella è un contenitore e sotto i 352 px la riga va a capo, col chip a tutta larghezza', () => {
    iniziale.team1 = [{ ...iniziale.team1[0], key: 'pikachu', moves: ['last respects', null, null, null] }, ...iniziale.team1.slice(1)]
    const cella = renderToStaticMarkup(<PokemonPanel team="team1" index={0} />).split('data-cella-mossa')[1]
    expect(cella).toMatch(/^[^>]*class="[^"]*@container/)
    for (const c of ['@max-[22rem]:flex-wrap', '@max-[22rem]:h-auto', '@max-[22rem]:justify-end', '@max-[22rem]:gap-y-1', '@max-[22rem]:basis-full']) {
      expect(cella).toContain(c)
    }
  })
})
