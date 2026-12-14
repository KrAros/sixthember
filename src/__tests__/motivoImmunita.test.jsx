// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/** Il motivo di un colpo che non passa: tradotto in matrice (breve sul telefono)
 *  e scritto nel dettaglio al posto di «Nessuna mossa offensiva». */

import { describe, it, expect, afterEach } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { caricaLingua } from '../i18n.js'
import useCalcStore, { emptyPokemon } from '../store/useCalcStore'
import DamageTable from '../components/DamageTable.jsx'
import PannelloDettaglio from '../components/PannelloDettaglio.jsx'
import { FasciaDettaglio } from '../components/ReportPanel.jsx'

const iniziale = useCalcStore.getInitialState()
const copia = { ...iniziale }
afterEach(() => Object.assign(iniziale, copia))

const squadra = (slot) => [{ ...emptyPokemon(), ...slot }, ...Array(5).fill(null).map(emptyPokemon)]
const monta = (atk, mosse, def, weather = null) => Object.assign(iniziale, {
  weather,
  team1: squadra({ key: atk, moves: [...mosse, '', '', '', ''].slice(0, 4) }),
  team2: squadra({ moves: ['protect', '', '', ''], ...def }),
})
const matrice = () => renderToStaticMarkup(<DamageTable onCellSelect={() => {}} />)

// [caso, mossa, difensore, colore, breve, it, en]
const CASI = [
  ['abilità', 'earthquake', { key: 'rotom', ability: 'levitate' }, 'text-purple-400', 'Immune', 'Immune (Levitazione)', 'Immune (Levitate)'],
  ['strumento', 'earthquake', { key: 'pikachu', item: 'air balloon' }, 'text-amber-400', 'Immune', 'Immune (Palloncino)', 'Immune (Air Balloon)'],
  ['pioggia', 'flamethrower', { key: 'kyogre', ability: 'primordial-sea' }, 'text-sky-400', 'Fallisce|Fails', 'Fallisce (Pioggia battente)', 'Fails (Heavy Rain)'],
  ['sole', 'surf', { key: 'groudon', ability: 'desolate-land' }, 'text-sky-400', 'Fallisce|Fails', 'Fallisce (Sole estremo)', 'Fails (Harsh Sunshine)'],
]

describe('motivo dell’immunità in matrice', () => {
  it.each(CASI.flatMap(([n, m, d, c, b, it_, en]) => [['it', n, m, d, c, b.split('|')[0], it_], ['en', n, m, d, c, b.split('|').at(-1), en]]))(
    '%s · %s', async (lingua, _n, mossa, difensore, colore, breve, lungo) => {
      await caricaLingua(lingua)
      monta('garchomp', [mossa], difensore, { pioggia: 'heavy rain', sole: 'harsh sunshine' }[_n])
      const html = matrice()
      expect(html).toContain(colore)
      expect(html).toContain(`<span class="min-[721px]:hidden">${breve}</span><span class="max-[721px]:hidden">${lungo}</span>`)
    })
})

describe('dettaglio di una mossa che non passa', () => {
  const viste = () => {
    const sel = [{ ri: 0, ci: 0, dir: 't1', atk: iniziale.team1[0], def: iniziale.team2[0] }]
    return [
      renderToStaticMarkup(<FasciaDettaglio selection={sel} onApri={() => {}} />),
      renderToStaticMarkup(<PannelloDettaglio selection={sel} modo="colonna" />),
    ]
  }

  it('dice il nome della mossa e perché, in fascia e in colonna', async () => {
    await caricaLingua('it')
    monta('gengar', ['dream eater'], { key: 'charizard' })
    for (const html of viste()) {
      expect(html).toContain('Mangiasogni')
      expect(html).toContain('>Fallisce<')
      expect(html).not.toContain('Nessuna mossa offensiva')
    }
  })

  it('un’immunità si legge col suo motivo', async () => {
    await caricaLingua('it')
    monta('garchomp', ['earthquake'], { key: 'rotom', ability: 'levitate' })
    for (const html of viste()) expect(html).toContain('Immune (Levitazione)')
  })

  it('senza mosse il messaggio resta quello di prima', async () => {
    await caricaLingua('it')
    monta('gengar', [], { key: 'charizard' })
    for (const html of viste()) expect(html).toContain('Nessuna mossa offensiva')
  })
})
