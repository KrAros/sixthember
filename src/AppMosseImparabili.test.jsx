// @vitest-environment jsdom
// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { act } from 'react'

// Per default il caricatore vero; un test può farlo fallire o tenerlo in sospeso.
const finto = vi.hoisted(() => ({ carica: null }))
vi.mock('./lib/caricaElenchi.js', async (importa) => {
  const vero = await importa()
  return { ...vero, caricaElenchi: () => finto.carica?.() ?? vero.caricaElenchi() }
})

import i18n, { caricaLingua } from './i18n.js'
import App from './App.jsx'
import useCalcStore, { emptyPokemon } from './store/useCalcStore'
import useReg from './store/useReg.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
beforeAll(async () => { await caricaLingua('it'); await i18n.changeLanguage('it'); await import('./lib/elenchiMosse.js') }, 30000)

let radice
const monta = async () => {
  const c = document.createElement('div')
  document.body.appendChild(c)
  radice = createRoot(c)
  await act(async () => radice.render(<App />))
}
const attendi = () => act(async () => { await new Promise(r => setTimeout(r, 100)) })
const stato = () => useCalcStore.getState()
const metti = (team, i, specie, mossa) => { stato().setPokemon(team, i, specie); stato().setMove(team, i, 0, mossa) }
const avviso = () => [...document.querySelectorAll('[role="alert"]')].find(a => a.textContent.includes('può imparare'))
const scegliReg = (reg) => { localStorage.setItem('sixth_ember_reg', reg); useReg.setState({ reg }) }

beforeEach(() => {
  localStorage.clear()
  finto.carica = null
  stato().setTeam('team1', [])
  stato().setTeam('team2', [])
  stato().chiudiMosseTolte()
  useCalcStore.setState({ linkInAttesa: null })
  useReg.setState({ reg: 'M-B', setCaricati: false })
})
afterEach(() => {
  if (radice) act(() => radice.unmount())
  radice = null
  document.body.innerHTML = ''
})

describe('App — mosse imparabili', () => {
  it('toglie la mossa, avvisa con i nomi, e Chiudi fa sparire l’avviso', async () => {
    scegliReg('M-D')
    metti('team1', 0, 'venusaur', 'flamethrower')
    await monta()
    await attendi()
    expect(stato().team1[0].moves[0]).toBeNull()
    expect(avviso().textContent).toContain('Venusaur non può imparare Lanciafiamme')
    const chiudi = [...avviso().querySelectorAll('button')].find(b => b.textContent === 'Chiudi')
    await act(async () => chiudi.click())
    expect(avviso()).toBeUndefined()
  })

  it('cambiando reg da M-B a M-D toglie Metalscoppio ad Archaludon', async () => {
    scegliReg('M-B')
    metti('team1', 0, 'archaludon', 'metal burst')
    await monta()
    await attendi()
    expect(stato().team1[0].moves[0]).toBe('metal burst')
    await act(async () => useReg.getState().setReg('M-D'))
    await attendi()
    expect(stato().team1[0].moves[0]).toBeNull()
    expect(avviso()).toBeDefined()
  })

  it('se gli elenchi non arrivano non tocca nulla', async () => {
    finto.carica = () => Promise.reject(new Error('rete'))
    scegliReg('M-D')
    metti('team1', 0, 'venusaur', 'flamethrower')
    await monta()
    await attendi()
    expect(stato().team1[0].moves[0]).toBe('flamethrower')
    expect(avviso()).toBeUndefined()
  })

  it('controlla la squadra del momento in cui gli elenchi arrivano', async () => {
    let arriva
    const promessa = new Promise(r => { arriva = r })
    finto.carica = () => promessa
    scegliReg('M-D')
    metti('team1', 0, 'venusaur', 'flamethrower')
    await monta()
    await act(async () => metti('team1', 0, 'archaludon', 'metal burst'))
    await act(async () => arriva(await import('./lib/elenchiMosse.js')))
    await attendi()
    expect(stato().mosseTolte).toEqual([{ slug: 'archaludon', mossa: 'metal burst' }])
  })

  it('passando da base a Mega le mosse valide restano', async () => {
    scegliReg('M-D')
    metti('team1', 0, 'venusaur', 'protect')
    await monta()
    await act(async () => { stato().setItem('team1', 0, 'venusaurite'); stato().cambiaForma('team1', 0) })
    await attendi()
    expect(stato().team1[0].key).not.toBe('venusaur')
    expect(stato().team1[0].moves[0]).toBe('protect')
    expect(avviso()).toBeUndefined()
  })

  it('senza reg salvata e senza set arrivati non toglie nulla; all’arrivo dei set sì', async () => {
    metti('team1', 0, 'venusaur', 'flamethrower')
    await monta()
    await attendi()
    expect(stato().team1[0].moves[0]).toBe('flamethrower')
    await act(async () => useReg.setState({ setCaricati: true }))
    await attendi()
    expect(stato().team1[0].moves[0]).toBeNull()
  })

  it('controlla anche le squadre arrivate da un link accettato', async () => {
    scegliReg('M-D')
    const slot = { ...emptyPokemon(), key: 'venusaur', moves: ['flamethrower', null, null, null] }
    useCalcStore.setState({ linkInAttesa: { team1: [slot], team2: [], field: {} } })
    await monta()
    await attendi()
    expect(stato().mosseTolte).toEqual([])
    await act(async () => stato().apriLink())
    await attendi()
    expect(stato().team1[0].moves[0]).toBeNull()
    expect(avviso()).toBeDefined()
  })
})
