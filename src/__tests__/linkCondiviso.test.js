// @vitest-environment jsdom
// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

// Un link condiviso non sostituisce le squadre salvate senza un «sì» (EEE, A6).
import { describe, it, expect, beforeEach, vi } from 'vitest'

const squadra = (key) => [{ key }]
// Lo store legge indirizzo e localStorage al caricamento: ogni volta un modulo nuovo.
const apri = async (ricerca) => {
  window.history.replaceState(null, '', `/${ricerca}`)
  vi.resetModules()
  return import('../store/useCalcStore.js')
}
const salvate = (store) => store.getState().team1[0].key

let link
beforeEach(async () => {
  localStorage.clear()
  const m = await apri('')
  m.default.getState().setTeam('team1', squadra('rotom-wash'))
  const codice = m.encodeTeamsToURL(m.default.getState().team1, m.default.getState().team2, { weather: 'sun' })
  m.default.getState().setTeam('team1', squadra('garchomp'))
  m.salvaSubito() // il salvataggio è differito
  link = `?share=${codice}#c=0.0.0`
})

describe('link condiviso con squadre salvate', () => {
  it('aspetta: a schermo e in memoria restano le proprie', async () => {
    const { default: store } = await apri(link)
    expect(salvate(store)).toBe('garchomp')
    expect(store.getState().linkInAttesa).toBeTruthy()
  })

  it('«Apri» carica e salva quelle del link, e toglie ?share= dall\'indirizzo', async () => {
    const { default: store, salvaSubito } = await apri(link)
    store.getState().apriLink()
    salvaSubito()
    expect(salvate(store)).toBe('rotom-wash')
    expect(store.getState().weather).toBe('sun')
    expect(store.getState().linkInAttesa).toBeNull()
    expect(window.location.search).toBe('')
    expect(window.location.hash).toBe('#c=0.0.0')
    expect(salvate((await apri('')).default)).toBe('rotom-wash')
  })

  it('«Annulla» lascia le proprie e toglie ?share=', async () => {
    const { default: store } = await apri(link)
    store.getState().rifiutaLink()
    expect(salvate(store)).toBe('garchomp')
    expect(store.getState().linkInAttesa).toBeNull()
    expect(window.location.search).toBe('')
  })

  it('senza niente di salvato il link si apre subito', async () => {
    localStorage.clear()
    const { default: store } = await apri(link)
    expect(salvate(store)).toBe('rotom-wash')
    expect(store.getState().linkInAttesa).toBeNull()
  })
})
