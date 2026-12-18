// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

import fs from 'node:fs'
import { describe, it, expect } from 'vitest'
import { leggiElenchi, risolvi, chiaviApp, elenchiCorti } from './learnsets-lib.mjs'

const voce = (id, mosse) =>
  `\t${id}: {\n\t\tlearnset: {\n${mosse.map(m => `\t\t\t${m}: ["9M"],\n`).join('')}\t\t},\n\t},\n`
const testo = (...v) => `export const Learnsets = {\n${v.join('')}};\n`

const VOCI = leggiElenchi(testo(
  voce('venusaur', ['gigadrain', 'sludgebomb']),
  voce('archaludon', ['metalburst', 'flashcannon']),
  '\tgourgeistsuper: {},\n',
  voce('gourgeist', ['shadowsneak']),
))
const altre = new Map([
  ['floetteeternal', ['moonblast']], ['floette', ['tackle']],
  ['meowstic', ['psychic']], ['meowsticf', ['darkpulse']],
  ['aegislash', ['kingsshield']],
  ['basculegion', ['wavecrash']],
])
const opz = (roster = [], extra = {}) => ({ roster: new Set(roster), alias: {}, eccezioni: {}, ...extra })

describe('leggiElenchi', () => {
  it('legge le mosse sotto la specie giusta', () => {
    expect(VOCI.get('archaludon')).toContain('metalburst')
    expect(VOCI.get('venusaur')).not.toContain('metalburst')
  })
  it('una voce vuota non è un elenco (svuoterebbe la specie)', () => {
    expect(VOCI.has('gourgeistsuper')).toBe(false)
  })
})

describe('risolvi', () => {
  it('la Mega usa l\'elenco della base', () => {
    expect(risolvi('venusaur-mega', VOCI, opz())).toEqual(['gigadrain', 'sludgebomb'])
  })
  it('floette-mega viene da floette-eternal, meowstic-mega dai due sessi', () => {
    expect(risolvi('floette-mega', altre, opz())).toEqual(['moonblast'])
    expect(risolvi('meowstic-mega', altre, opz())).toEqual(['darkpulse', 'psychic'])
  })
  it('usa l\'alias della fonte', () => {
    expect(risolvi('basculegion-m', altre, opz([], { alias: { 'basculegion-m': 'basculegion' } }))).toEqual(['wavecrash'])
  })
  it('una forma di roster senza voce eredita dalla base', () => {
    expect(risolvi('aegislash-blade', altre, opz(['aegislash-blade']))).toEqual(['kingsshield'])
  })
  it('una forma fuori roster senza voce resta senza elenco', () => {
    expect(risolvi('aegislash-blade', altre, opz())).toBeNull()
    expect(risolvi('venusaur-galar', VOCI, opz())).toBeNull()
  })
  it('un\'eccezione unisce i due elenchi', () => {
    const voci = new Map([['gourgeist', ['shadowsneak']], ['gourgeistsuper', ['trick']]])
    const o = opz([], { eccezioni: { 'gourgeist-super': ['gourgeist'] } })
    expect(risolvi('gourgeist-super', voci, o)).toEqual(['shadowsneak', 'trick'])
  })
  it('in un reg vecchio la Mega segue la base di quel reg', () => {
    const vecchie = new Map([...VOCI, ...leggiElenchi(testo(voce('venusaur', ['frenzyplant'])))])
    expect(risolvi('venusaur-mega', vecchie, opz())).toEqual(['frenzyplant'])
  })
})

describe('chiaviApp', () => {
  const chiaveDi = new Map([['gigadrain', 'giga drain'], ['pound', 'pound']])
  it('traduce e annota le mosse ignote', () => {
    const ignorate = new Set()
    expect(chiaviApp(['pound', 'boh', 'gigadrain'], chiaveDi, ignorate)).toEqual(['giga drain', 'pound'])
    expect([...ignorate]).toEqual(['boh'])
  })
  it('un elenco rimasto vuoto è «senza elenco»', () => {
    expect(chiaviApp(['boh'], chiaveDi, new Set())).toBeNull()
  })
})

describe('elenchiCorti', () => {
  const lista = (n) => Array.from({ length: n }, (_, i) => `m${i}`)
  const roster = new Set(['rotom-heat', 'garchomp', 'ditto'])
  it('segnala le specie di roster sotto le 15 mosse, Ditto escluso', () => {
    const elenchi = { 'rotom-heat': lista(1), garchomp: lista(15), ditto: lista(1), 'fuori-roster': lista(1) }
    expect(elenchiCorti(elenchi, roster)).toEqual(['rotom-heat (1)'])
  })
})

describe('regola delle basi', () => {
  it('è la stessa di formaMega.js', () => {
    const leggi = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8')
    const regola = (t) => t.slice(t.indexOf('const MEGA ='), t.indexOf("[mega.replace(MEGA, '')]"))
      .split('\n').filter(r => r && !r.startsWith('//')).join('\n')
    expect(regola(leggi('./learnsets-lib.mjs'))).toBe(regola(leggi('../src/lib/formaMega.js')))
  })
})
