// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/**
 * Formato compatto `v2.` del link `?share=`: traduce l'oggetto minificato
 * (`{ t1, t2, f }`) da e verso un testo corto. La validazione resta a
 * `decodeTeamsFromURL`: qui si prova solo il trasporto.
 */

import { describe, it, expect } from 'vitest'
import { PREFISSO, scriviCompatto, leggiCompatto } from '../lib/linkCompatto.js'
import { STATI } from '../lib/rules.js'
import { NATURE_MODIFIERS } from '../data/natures.js'
import pokemonData from '../data/pokemon.json'
import movesData from '../data/moves.json'
import itemsData from '../data/items.json'
import abilitiesData from '../data/abilities.json'
import esempio from './fixtures/link-12-pokemon.json'

const slotPieno = {
  k: 'incineroar', m: ['flare blitz', null, 'fake out', 'parting shot'], sp: [32, 0, 14, 0, 20, 0],
  n: 'careful', a: 'intimidate', i: 'sitrus berry',
  ab: 1, db: -2, sab: 3, sdb: -6, spb: 6, lr: 2, cs: 5, st: 'badly-poisoned', ps: 120,
  af: { i: 1, ff: 1, ms: 0, so: 3, ee: 1, as: 1, io: 1 },
}

describe('linkCompatto — viaggio di andata e ritorno', () => {
  it('ogni campo raro dello slot e ogni valore del campo di gioco sopravvivono', () => {
    const f = { w: 'harsh sunshine', t: 'grassy', tr: 1, dt: 0, hh: 3, tw: 2, av: 1, bt: 1, ps: 2, ss: 3, fg: 1, fw: 2, pt: 3, ls: 1, rf: 2, cr: 3 }
    const x = { t1: [slotPieno, { k: 'rillaboom' }], t2: [{ k: 'torkoal', n: 'quiet' }], f }
    expect(leggiCompatto(scriviCompatto(x))).toEqual(x)
  })

  it('i numeri tornano numeri e il testo torna testo, anche con spazi', () => {
    const r = leggiCompatto(scriviCompatto({ t1: [slotPieno], t2: [] }))
    expect(r.t1[0].ps).toBe(120)
    expect(r.t1[0].m[0]).toBe('flare blitz')
    expect(r.t1[0].m[1]).toBeNull()
    expect(r.t1[0].st).toBe('badly-poisoned')
  })

  it('uno slot vuoto in mezzo resta vuoto e non fa mai da bersaglio di «=n»', () => {
    const x = { t1: [{}, { k: 'rillaboom', m: ['fake out', null, null, null] }], t2: [{}, { k: 'rillaboom', m: ['fake out', null, null, null] }] }
    const testo = scriviCompatto(x)
    expect(leggiCompatto(testo)).toEqual(x)
    expect(testo.split('!')[1]).toBe('~=1') // l'indice 1, non lo slot vuoto 0
  })

  it('il link di esempio (12 Pokémon) torna uguale e sta sotto i 1100 caratteri', () => {
    const testo = scriviCompatto(esempio)
    expect(testo.startsWith(PREFISSO)).toBe(true)
    expect(testo.length).toBeLessThanOrEqual(1100)
    expect(leggiCompatto(testo)).toEqual({ t1: esempio.t1, t2: esempio.t2 })
  })

  it('senza campo di gioco non scrive la terza sezione', () => {
    expect(scriviCompatto({ t1: [{ k: 'a' }], t2: [] }).split('!').length).toBe(2)
  })
})

describe('linkCompatto — i nomi non contengono i separatori', () => {
  const vietati = /[,~!=._:*+%&#?]/
  const nomi = {
    pokemon: Object.keys(pokemonData), mosse: Object.keys(movesData),
    strumenti: Object.keys(itemsData), abilita: Object.keys(abilitiesData),
    nature: Object.keys(NATURE_MODIFIERS), stati: STATI,
  }
  for (const [gruppo, lista] of Object.entries(nomi)) {
    it(`nessun nome di ${gruppo} (${lista.length}) contiene un separatore`, () => {
      expect(lista.filter(n => vietati.test(n))).toEqual([])
    })
  }
})

describe('linkCompatto — input che non va', () => {
  it('senza prefisso o vuoto lancia un errore invece di restituire roba', () => {
    expect(() => leggiCompatto('eyJ0MSI6W119')).toThrow()
    expect(() => leggiCompatto('')).toThrow()
  })

  it('chiavi che potrebbero inquinare l\'oggetto non entrano', () => {
    const r = leggiCompatto('v2.a*__proto__:1*polluted:1!!tr:1*__proto__:1')
    expect(r.t1[0].polluted).toBeUndefined()
    expect(({}).polluted).toBeUndefined()
    expect(Object.getPrototypeOf(r.t1[0])).toBe(Object.prototype)
  })

  it('un testo troncato a metà non esplode', () => {
    const testo = scriviCompatto(esempio)
    for (const n of [3, 4, 20, 200, 700]) expect(() => leggiCompatto(testo.slice(0, n))).not.toThrow()
  })
})

describe('linkCompatto — i link v2 già condivisi restano leggibili', () => {
  // Stringa scritta a mano il 15/12/2026: se un giorno si cambiano insieme scrittura e lettura, i link
  // già in giro smettono di aprirsi e il resto della suite resta verde. Questo test no.
  const LINK_FISSO = 'v2.amoonguss,spore.rage_powder,32.0.0.0.2.0,relaxed,regenerator,sitrus_berry'
    + '~incineroar,fake_out,,careful*ab:1*st:asleep!=1~rillaboom!tr:1*w:rain'

  it('il link del 15/12/2026 si legge sempre allo stesso modo', () => {
    const incineroar = { k: 'incineroar', m: ['fake out'], n: 'careful', ab: 1, st: 'asleep' }
    expect(leggiCompatto(LINK_FISSO)).toEqual({
      t1: [{ k: 'amoonguss', m: ['spore', 'rage powder'], sp: [32, 0, 0, 0, 2, 0], n: 'relaxed', a: 'regenerator', i: 'sitrus berry' }, incineroar],
      t2: [incineroar, { k: 'rillaboom' }],
      f: { tr: 1, w: 'rain' },
    })
  })
})

describe('linkCompatto — abilità e natura con spazi, valori storpiati', () => {
  it('uno spazio in abilità o natura non finisce crudo nel link e torna com\'era', () => {
    const x = { t1: [{ k: 'a', n: 'very quiet', a: 'some ability' }], t2: [{ k: 'b' }] }
    const testo = scriviCompatto(x)
    expect(testo).not.toContain(' ')
    expect(leggiCompatto(testo)).toEqual(x)
  })

  it('«af» scritto come valore semplice non fa lanciare un errore', () => {
    expect(() => leggiCompatto('v2.a*af:x*af.i:1!')).not.toThrow()
  })
})
