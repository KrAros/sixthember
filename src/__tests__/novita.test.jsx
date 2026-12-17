// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/** «Novità»: ogni versione ha la sua voce, e la finestra mostra quelle. */

import { describe, it, expect, beforeAll } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { caricaLingua } from '../i18n.js'
import novita from '../data/novita.json'
import pacchetto from '../../package.json'
import FinestraNovita from '../components/FinestraNovita.jsx'

beforeAll(() => caricaLingua('it'))

describe('novità', () => {
  it('la versione dell’app ha la sua voce in «Novità» e nel CHANGELOG', () => {
    expect(novita[0].versione).toBe(pacchetto.version)
    const v = pacchetto.version.replaceAll('.', '\\.')
    expect(readFileSync('CHANGELOG.md', 'utf8')).toMatch(new RegExp(`^## ${v} — `, 'm'))
  })

  it('novita.json tiene solo le ultime due versioni: a ogni release si toglie la più vecchia', () => {
    // La finestra ne mostra una sola e il test sopra ne usa la seconda: le altre sono peso morto nel bundle
    // (con la 0.12.1 il margine era sceso a -0,14 kB). Il CHANGELOG le conserva.
    expect(novita.length).toBeLessThanOrEqual(2)
  })

  it('ogni voce è in italiano e in inglese', () => {
    for (const { voci } of novita) for (const voce of voci) for (const l of ['it', 'en']) {
      expect(voce[l].titolo).toBeTruthy()
      expect(voce[l].testo).toBeTruthy()
    }
  })

  it('la finestra mostra solo l’ultima versione, con mese e voci del calcolatore', () => {
    const h = renderToStaticMarkup(<FinestraNovita onChiudi={() => {}} />)
    for (const testo of ['Novità', `${novita[0].versione} beta`, 'dicembre 2026', novita[0].voci[0].it.titolo]) expect(h).toContain(testo)
    for (const testo of ['Cloudflare', 'Conteggio', 'Apertura più veloce', `${novita[1].versione} beta`, novita[1].voci[0].it.titolo]) expect(h).not.toContain(testo)
  })
})
