// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/** «Fails (mossa)» in matrice: la parola e il nome della mossa si leggono nella lingua scelta.
 *  Le quattro mosse che il motore fa fallire da sole (`reason: 'move'`). Restano fuori, di proposito:
 *  il meteo estremo, lo strumento e l'abilità (ancora in inglese). */

import { describe, it, expect, afterEach } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { caricaLingua } from '../i18n.js'
import useCalcStore, { emptyPokemon } from '../store/useCalcStore'
import DamageTable from '../components/DamageTable.jsx'

const iniziale = useCalcStore.getInitialState()
const copia = { ...iniziale }
afterEach(() => Object.assign(iniziale, copia))

const squadra = (key, mossa, strumento = '') => [{ ...emptyPokemon(), key, item: strumento, moves: [mossa, '', '', ''] }, ...Array(5).fill(null).map(emptyPokemon)]

// [mossa, difensore, nome it, nome en]
const CASI = [
  ['dream eater', 'charizard', 'Mangiasogni', 'Dream Eater'],
  ['fling', 'charizard', 'Lancio', 'Fling'],
  ['natural gift', 'charizard', 'Dononaturale', 'Natural Gift'],
  ['sheer cold', 'glaceon', 'Purogelo', 'Sheer Cold'],
]

describe('«Fails» in matrice', () => {
  it.each(CASI.flatMap(([m, d, it_, en]) => [['it', m, d, `Fallisce (${it_})`], ['en', m, d, `Fails (${en})`]]))(
    '%s · %s contro %s → %s', async (lingua, mossa, difensore, atteso) => {
      await caricaLingua(lingua)
      Object.assign(iniziale, { team1: squadra('gengar', mossa), team2: squadra(difensore, 'protect') })
      expect(renderToStaticMarkup(<DamageTable onCellSelect={() => {}} />)).toContain(atteso)
    })

  // La cella da 47-60 px non contiene «(Mangiasogni)»: spezzava la parola e arrivava a 60 px di altezza.
  it.each([['it', 'Fallisce', 'Mangiasogni'], ['en', 'Fails', 'Dream Eater']])('%s · telefono: solo «%s», il nome resta da 721 px in su', async (lingua, parola, nome) => {
    await caricaLingua(lingua)
    Object.assign(iniziale, { team1: squadra('gengar', 'dream eater'), team2: squadra('charizard', 'protect') })
    const html = renderToStaticMarkup(<DamageTable onCellSelect={() => {}} />)
    expect(html).toContain(`<span class="min-[721px]:hidden">${parola}</span>`)
    expect(html).toContain(`<span class="max-[721px]:hidden">${parola} (${nome})</span>`)
  })

  // A cumulativo attivo il disco ①② (14 px, in alto a sinistra) copriva la prima riga del testo che riempie
  // la cella da 47 px («llisce» al posto di «Fallisce»): ora il testo parte sotto il disco.
  it('telefono, a cumulativo: il testo di «Fallisce» parte sotto il disco', async () => {
    await caricaLingua('it')
    const t1 = squadra('gengar', 'dream eater'); t1[1] = { ...emptyPokemon(), key: 'incineroar', moves: ['flare blitz', '', '', ''] }
    Object.assign(iniziale, { team1: t1, team2: squadra('charizard', 'protect') })
    const classeEtichetta = (hash) => {
      globalThis.window = { location: { search: '', origin: 'http://test', pathname: '/', hash } }
      return renderToStaticMarkup(<DamageTable onCellSelect={() => {}} />).match(/class="([^"]*)"><span class="min-\[721px\]:hidden">Fallisce</)?.[1] ?? ''
    }
    expect(classeEtichetta('')).not.toContain('max-[721px]:pt-1')
    expect(classeEtichetta('#c=0.0.t1&c2=1.0.t1')).toContain('max-[721px]:pt-1')
    delete globalThis.window
  })
})
