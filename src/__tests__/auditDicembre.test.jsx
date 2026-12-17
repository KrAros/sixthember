// @vitest-environment jsdom
// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros
// Audit del 16/12/2026 (piano, sezione «Audit 16/12/2026»): voci 1-5, 8, 9 e «Novità» solo l'ultima.
import { describe, it, expect, afterEach, beforeEach, beforeAll, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import i18n, { caricaLingua } from '../i18n.js'
import useCalcStore from '../store/useCalcStore'
import { abilitaPerSpecie } from '../lib/abilitaSpecie.js'
import { persistSavedTeams, salvaSquadra } from '../lib/libreriaTeam.js'
import { saveCustomSets } from '../lib/setPersonali.js'
import { CHIAVE_NOVITA } from '../lib/novitaVista.js'
import { findAbilityKey, findMoveKey } from '../utils/showdownIO.js'
import ErrorBoundary from '../components/ErrorBoundary.jsx'
import Footer from '../components/Footer.jsx'
import FinestraNovita from '../components/FinestraNovita.jsx'
import novita from '../data/novita.json'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
beforeAll(async () => { await caricaLingua('it'); await caricaLingua('en'); await i18n.changeLanguage('it') }, 30000)

let radice
const monta = (el) => {
  const c = document.createElement('div')
  document.body.appendChild(c)
  radice = createRoot(c)
  act(() => radice.render(el))
}
beforeEach(() => {
  localStorage.clear()
  useCalcStore.setState({ linkInAttesa: null })
})
afterEach(async () => {
  if (radice) act(() => radice.unmount())
  radice = null
  document.body.innerHTML = ''
  vi.restoreAllMocks()
  await i18n.changeLanguage('it')
})
const attendi = () => act(async () => { await new Promise(r => setTimeout(r, 50)) })
const salvataSu = () => JSON.parse(localStorage.getItem('vgc-overwhelm-teams') || '{}')

describe('audit 1: le levette delle abilità sopravvivono al ricaricamento', () => {
  it('setAbilityFlag finisce su disco', () => {
    const s = useCalcStore.getState()
    s.setPokemon('team1', 0, 'garchomp')
    s.setAbilityFlag('team1', 0, 'interruttore', true)
    window.dispatchEvent(new Event('pagehide'))
    expect(salvataSu().team1[0].abilityFlags.interruttore).toBe(true)
  })
})

describe('audit 2: setTeam applica l’abilità valida per la specie', () => {
  it('un Garchomp con Levitate non resta Levitate', () => {
    useCalcStore.getState().setTeam('team1', [{ key: 'garchomp', ability: 'levitate' }])
    const { ability } = useCalcStore.getState().team1[0]
    expect(ability).not.toBe('levitate')
    expect(ability).toBe(abilitaPerSpecie('garchomp', 'levitate'))
  })
})

describe('audit 3: l’errore di scrittura non si finge salvataggio', () => {
  const pieno = () => vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota') })
  it('persistSavedTeams e saveCustomSets restituiscono l’esito', () => {
    expect(persistSavedTeams([])).toBe(true)
    expect(saveCustomSets({})).toBe(true)
    pieno()
    expect(persistSavedTeams([])).toBe(false)
    expect(saveCustomSets({})).toBe(false)
  })
  it('salvaSquadra dà errore se il disco è pieno', () => {
    pieno()
    expect(salvaSquadra([], 'Pioggia')).toEqual({ errore: 'ui.storage_error' })
  })
})

describe('audit 4: apostrofi nell’import', () => {
  it.each([["Dragon's Maw", 'dragons maw'], ['Dragon’s Maw', 'dragons maw'], ["Mind's Eye", 'minds eye']])(
    'abilità %s', (nome, chiave) => expect(findAbilityKey(nome)).toBe(chiave))
  it.each(["Nature's Madness", 'Nature’s Madness'])('mossa %s', (nome) => expect(findMoveKey(nome)).toBe('natures madness'))
  it.each(["King's Shield", 'King’s Shield'])('mossa con apostrofo nei dati: %s', (nome) => expect(findMoveKey(nome)).toBe("king's shield"))
})

describe('audit 5: la schermata di errore segue la lingua', () => {
  it('in inglese non resta italiano', async () => {
    await i18n.changeLanguage('en')
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const Boom = () => { throw new Error('x') }
    monta(<ErrorBoundary><Boom /></ErrorBoundary>)
    const testo = document.body.textContent
    expect(testo).not.toContain('Qualcosa è andato storto')
    expect(testo).not.toContain('Ricarica')
    expect(testo).toContain('Reload')
  })
})

describe('«Novità»: solo la versione nuova', () => {
  it('la finestra mostra l’ultima e non le precedenti', () => {
    monta(<FinestraNovita onChiudi={() => {}} />)
    const t = document.body.textContent
    expect(t).toContain(`${novita[0].versione} beta`)
    for (const { versione } of novita.slice(1)) expect(t).not.toContain(`${versione} beta`)
  })
})

describe('audit 8 e 9: la versione si segna da dentro la finestra', () => {
  it('con un link in attesa non si segna (9)', async () => {
    localStorage.setItem('lang', 'it')
    useCalcStore.setState({ linkInAttesa: { team1: [], team2: [], field: {} } })
    monta(<Footer />)
    await attendi()
    expect(localStorage.getItem(CHIAVE_NOVITA)).toBeNull()
  })
  it('prima visita: si segna subito, la finestra non si apre', () => {
    monta(<Footer />)
    expect(localStorage.getItem(CHIAVE_NOVITA)).toBe(__APP_VERSION__)
  })
  it('chi ha già dati: segnata solo quando la finestra è arrivata (8)', async () => {
    localStorage.setItem('lang', 'it')
    monta(<Footer />)
    expect(localStorage.getItem(CHIAVE_NOVITA)).toBeNull()
    await attendi()
    expect(document.querySelector('[role="dialog"]')).not.toBeNull()
    expect(localStorage.getItem(CHIAVE_NOVITA)).toBe(__APP_VERSION__)
  })
})
