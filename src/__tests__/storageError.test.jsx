// @vitest-environment jsdom
// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros
// Audit 16/12, voce 3: i due modali dicono l'errore quando il browser non scrive, e non cambiano nulla a video.
import { describe, it, expect, afterEach, beforeEach, beforeAll, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import i18n, { caricaLingua } from '../i18n.js'
import useCalcStore from '../store/useCalcStore'
import TeamLibraryModal from '../components/TeamLibraryModal.jsx'
import { CustomSetModal } from '../components/editor/CustomSetModal.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
beforeAll(async () => { await caricaLingua('it'); await i18n.changeLanguage('it') }, 30000)

let radice
const monta = (el) => {
  const c = document.createElement('div')
  document.body.appendChild(c)
  radice = createRoot(c)
  act(() => radice.render(el))
}
beforeEach(() => {
  localStorage.clear()
  useCalcStore.setState({ avviso: '' })
})
afterEach(() => {
  if (radice) act(() => radice.unmount())
  radice = null
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

const t = (k, o) => i18n.t(k, o)
const bottone = (testo) => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === testo || b.getAttribute('aria-label') === testo)
// Il bottone «Elimina» di una riga esiste finché la riga è in elenco: è la prova a video, `textContent` conterrebbe il nome anche altrove.
const riga = (nome) => bottone(t('ui.team_library_delete_named', { name: nome }))
const clic = (el) => { if (!el) throw new Error('bottone non trovato'); act(() => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })) }) }
const scrivi = (el, v) => act(() => {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v)
  el.dispatchEvent(new Event('input', { bubbles: true }))
})
const discoPieno = () => vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('quota') })
const slot = { key: 'garchomp', moves: [null, null, null, null], sps: [0, 0, 0, 0, 0, 0], nature: null, ability: null, item: null }

describe('set personali: il disco non scrive', () => {
  const apri = (onChanged) => monta(<CustomSetModal slug="garchomp" currentSlot={slot} onClose={() => {}} onChanged={onChanged} />)
  const conUnSet = () => localStorage.setItem('sixth_ember_custom_sets', JSON.stringify({ garchomp: [{ id: '1', label: 'Mio', sps: [0, 0, 0, 0, 0, 0] }] }))
  const elimina = () => { clic(riga('Mio')); clic(bottone(t('ui.custom_set_delete_action'))) }

  it('«Salva» dice l’errore e il set non compare in elenco', () => {
    discoPieno()
    const onChanged = vi.fn()
    apri(onChanged)
    scrivi(document.querySelector('#nome-set'), 'Mio')
    clic(bottone(t('ui.custom_set_save')))
    expect(document.body.textContent).toContain(t('ui.storage_error'))
    expect(riga('Mio')).toBeUndefined()
    expect(onChanged).not.toHaveBeenCalled()
    expect(useCalcStore.getState().avviso).toBe('')
  })

  it('controllo: con il disco che scrive, «Salva» salva, mette il set in elenco e avvisa', () => {
    const onChanged = vi.fn()
    apri(onChanged)
    scrivi(document.querySelector('#nome-set'), 'Mio')
    clic(bottone(t('ui.custom_set_save')))
    expect(document.body.textContent).not.toContain(t('ui.storage_error'))
    expect(riga('Mio')).toBeDefined()
    expect(onChanged).toHaveBeenCalledTimes(1)
    expect(useCalcStore.getState().avviso).toBe(t('ui.custom_set_saved', { name: 'Mio' }))
  })

  it('«Elimina set» avvisa, chiude la conferma e il set resta in elenco', () => {
    conUnSet()
    const onChanged = vi.fn()
    apri(onChanged)
    discoPieno()
    elimina()
    expect(useCalcStore.getState().avviso).toBe(t('ui.storage_error'))
    expect(riga('Mio')).toBeDefined()
    expect(bottone(t('ui.custom_set_delete_action'))).toBeUndefined()
    expect(onChanged).not.toHaveBeenCalled()
  })

  it('controllo: con il disco che scrive, «Elimina set» toglie il set', () => {
    conUnSet()
    const onChanged = vi.fn()
    apri(onChanged)
    elimina()
    expect(useCalcStore.getState().avviso).toBe('')
    expect(riga('Mio')).toBeUndefined()
    expect(onChanged).toHaveBeenCalledTimes(1)
  })
})

describe('Libreria team: il disco non scrive', () => {
  const squadra = { id: '1', name: 'Pioggia', slots: [slot], savedAt: '2026-12-17T00:00:00.000Z' }
  const apri = () => {
    localStorage.setItem('sixth_ember_saved_teams', JSON.stringify([squadra]))
    monta(<TeamLibraryModal onClose={() => {}} setTeam={() => {}} team="team1" />)
  }
  const elimina = () => { clic(riga('Pioggia')); clic(bottone(t('ui.team_library_delete_action'))) }

  it('«Elimina» avvisa, chiude la conferma e la squadra resta in lista', () => {
    apri()
    discoPieno()
    elimina()
    expect(useCalcStore.getState().avviso).toBe(t('ui.storage_error'))
    expect(riga('Pioggia')).toBeDefined()
    expect(bottone(t('ui.team_library_delete_action'))).toBeUndefined()
  })

  it('controllo: con il disco che scrive, «Elimina» toglie la squadra', () => {
    apri()
    elimina()
    expect(useCalcStore.getState().avviso).toBe('')
    expect(riga('Pioggia')).toBeUndefined()
  })
})
