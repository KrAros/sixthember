// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

import { describe, it, expect, beforeEach } from 'vitest'

// Lo store legge localStorage al momento dell'import: va stubbato prima.
const memoria = new Map()
globalThis.localStorage = {
  getItem: k => (memoria.has(k) ? memoria.get(k) : null),
  setItem: (k, v) => memoria.set(k, String(v)),
  removeItem: k => memoria.delete(k),
}
globalThis.window = globalThis.window || {}
globalThis.window.location = { search: '', origin: 'http://test', pathname: '/' }

const { default: useCalcStore, salvaSubito } = await import('./useCalcStore.js')
const { filtraTeam } = await import('../lib/elenchiMosse.js')

const stato = () => useCalcStore.getState()
const disco = () => JSON.parse(memoria.get('vgc-overwhelm-teams'))
const metti = (team, i, mossa) => {
  stato().setPokemon(team, i, 'archaludon')
  stato().setMove(team, i, 0, mossa)
}

describe('store — mosse imparabili tolte', () => {
  beforeEach(() => {
    stato().setTeam('team1', [])
    stato().setTeam('team2', [])
    stato().chiudiMosseTolte()
    salvaSubito()
  })

  it('svuota il posto, riempie mosseTolte e salva', () => {
    metti('team1', 0, 'metal burst')
    salvaSubito()
    stato().togliMosseImparabili(filtraTeam, 'M-D')
    salvaSubito()
    expect(stato().team1[0].moves[0]).toBeNull()
    expect(stato().mosseTolte).toEqual([{ slug: 'archaludon', mossa: 'metal burst' }])
    expect(disco().team1[0].moves[0]).toBeNull()
  })

  it('niente da togliere → nessun set', () => {
    metti('team1', 0, 'metal burst')
    stato().togliMosseImparabili(filtraTeam, 'M-D')
    let avvisi = 0
    const smetti = useCalcStore.subscribe(() => avvisi++)
    stato().togliMosseImparabili(filtraTeam, 'M-D')
    smetti()
    expect(avvisi).toBe(0)
  })

  it('tornando a M-B il posto resta vuoto e non arriva un avviso nuovo', () => {
    metti('team1', 0, 'metal burst')
    stato().togliMosseImparabili(filtraTeam, 'M-D')
    stato().togliMosseImparabili(filtraTeam, 'M-B')
    expect(stato().team1[0].moves[0]).toBeNull()
    expect(stato().mosseTolte).toHaveLength(1)
  })

  it('due rimozioni di seguito si accodano; chiudiMosseTolte le svuota', () => {
    metti('team1', 0, 'metal burst')
    stato().togliMosseImparabili(filtraTeam, 'M-D')
    metti('team2', 1, 'metal burst')
    stato().togliMosseImparabili(filtraTeam, 'M-D')
    expect(stato().mosseTolte).toHaveLength(2)
    stato().chiudiMosseTolte()
    expect(stato().mosseTolte).toEqual([])
  })

  it('link in attesa, libreria e set personali restano identici', () => {
    const link = { team1: [{ key: 'archaludon', moves: ['metal burst', null, null, null] }], team2: [], field: null }
    useCalcStore.setState({ linkInAttesa: link })
    memoria.set('sixth_ember_saved_teams', '[{"moves":["metal burst"]}]')
    memoria.set('sixth_ember_custom_sets', '{"archaludon":[{"moves":["metal burst"]}]}')
    const prima = [JSON.stringify(link), memoria.get('sixth_ember_saved_teams'), memoria.get('sixth_ember_custom_sets')]

    metti('team1', 0, 'metal burst')
    stato().togliMosseImparabili(filtraTeam, 'M-D')
    salvaSubito()

    expect(stato().linkInAttesa).toBe(link)
    expect([JSON.stringify(link), memoria.get('sixth_ember_saved_teams'), memoria.get('sixth_ember_custom_sets')]).toEqual(prima)
  })
})
