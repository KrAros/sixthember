// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

// «strenght sap» era un refuso nella chiave: i dati già salvati la portano ancora.
import { describe, it, expect } from 'vitest'

const VECCHIA = 'strenght sap'
const NUOVA = 'strength sap'
const slot = () => ({ key: 'victreebel', moves: [VECCHIA, null, 'sludge bomb', null] })
const attese = [NUOVA, null, 'sludge bomb', null]
const squadra = () => [slot(), ...Array(5).fill(null)]

const memoria = new Map()
globalThis.localStorage = {
  getItem: k => (memoria.has(k) ? memoria.get(k) : null),
  setItem: (k, v) => memoria.set(k, String(v)),
  removeItem: k => memoria.delete(k),
}
globalThis.window = globalThis.window || {}
globalThis.window.location = { search: '', origin: 'http://test', pathname: '/' }
// Lo store legge localStorage al momento dell'import: va scritto prima.
memoria.set('vgc-overwhelm-teams', JSON.stringify({ team1: squadra(), team2: squadra() }))
memoria.set('sixth_ember_saved_teams', JSON.stringify([{ id: '1', name: 'a', slots: squadra() }]))
memoria.set('sixth_ember_custom_sets', JSON.stringify({ victreebel: [{ id: '1', label: 'a', moves: slot().moves }] }))

const { default: useCalcStore, decodeTeamsFromURL } = await import('./useCalcStore.js')
const { loadSavedTeams } = await import('../lib/libreriaTeam.js')
const { loadCustomSets } = await import('../lib/setPersonali.js')
const { findMoveKey, parseShowdownPaste } = await import('../utils/showdownIO.js')
const { filtraTeam } = await import('../lib/elenchiMosse.js')
const movesData = (await import('../data/moves.json')).default

describe('chiave rinominata «strenght sap» → «strength sap»', () => {
  it('i dati hanno solo la chiave nuova', () => {
    expect(movesData[NUOVA]).toBeDefined()
    expect(movesData[VECCHIA]).toBeUndefined()
  })

  it('squadre salvate: convertite al caricamento, e il controllo non le toglie', () => {
    expect(useCalcStore.getState().team1[0].moves).toEqual(attese)
    expect(useCalcStore.getState().team2[0].moves).toEqual(attese)
    useCalcStore.getState().togliMosseImparabili(filtraTeam, 'M-D')
    expect(useCalcStore.getState().team1[0].moves).toEqual(attese)
    expect(useCalcStore.getState().mosseTolte).toEqual([])
  })

  it('Libreria team', () => {
    expect(loadSavedTeams()[0].slots[0].moves).toEqual(attese)
  })

  it('set personali', () => {
    expect(loadCustomSets().victreebel[0].moves).toEqual(attese)
  })

  it.each([
    ['v2', 'v2.victreebel,strenght_sap..sludge_bomb!victreebel,strenght_sap..sludge_bomb'],
    ['base64 di prima', btoa(JSON.stringify({
      t1: [{ k: 'victreebel', m: slot().moves }], t2: [{ k: 'victreebel', m: slot().moves }],
    }))],
  ])('link condiviso %s', (_, link) => {
    const esito = decodeTeamsFromURL(link)
    expect(esito.team1[0].moves).toEqual(attese)
    expect(esito.team2[0].moves).toEqual(attese)
  })

  it('testo Showdown incollato e nomi dei set', () => {
    expect(findMoveKey('Strenght Sap')).toBe(NUOVA)
    expect(findMoveKey('Strength Sap')).toBe(NUOVA)
    expect(parseShowdownPaste('Victreebel\n- Strenght Sap').pokemon[0].moves[0]).toBe(NUOVA)
  })

  it('rete di sicurezza: filtraTeam non toglie la chiave vecchia', () => {
    expect(filtraTeam(squadra().slice(0, 1), 'M-D').tolte).toEqual([])
  })
})
