// @vitest-environment jsdom
// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros
// HHH: i ritocchi estetici rimasti dall'ispezione dopo GGG.
import { describe, it, expect, afterEach, beforeAll, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import i18n, { caricaLingua } from '../i18n.js'
import useCalcStore from '../store/useCalcStore'
import Avviso from '../components/Avviso.jsx'
import AzioniTeam from '../components/editor/AzioniTeam.jsx'
import PresetSelect from '../components/editor/PresetSelect.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
beforeAll(async () => { await caricaLingua('it'); await i18n.changeLanguage('it') }, 30000)

let radice
const monta = (el) => {
  const c = document.createElement('div')
  document.body.appendChild(c)
  radice = createRoot(c)
  act(() => radice.render(el))
  return c
}
afterEach(() => {
  act(() => radice?.unmount())
  radice = null
  document.body.innerHTML = ''
  localStorage.clear()
  useCalcStore.setState({ avviso: '' })
})

describe('plurale dell\'import', () => {
  it('uno solo è «importato», due sono «importati»', () => {
    expect(i18n.t('ui.team_imported', { count: 1, n: 1 })).toBe('1 Pokémon importato nel Team 1.')
    expect(i18n.t('ui.team_imported', { count: 2, n: 2 })).toBe('2 Pokémon importati nel Team 2.')
  })
})

describe('toast', () => {
  it('le virgolette restano attaccate alla prima e all\'ultima lettera del nome', () => {
    useCalcStore.setState({ avviso: 'Set «Abc» salvato' })
    const c = monta(<Avviso />)
    expect([...c.querySelectorAll('.whitespace-nowrap')].map(e => e.textContent)).toEqual(['«A', 'c»'])
    expect(c.textContent).toBe('Set «Abc» salvato')
  })
})

describe('set personali', () => {
  it('la ★ non va a capo da sola: spazio non separabile dal nome', () => {
    localStorage.setItem('sixth_ember_custom_sets', JSON.stringify({ garchomp: [{ id: '1', label: 'mio', sps: [0, 0, 0, 0, 0, 0] }] }))
    monta(<PresetSelect team="team1" index={0} currentSlug="garchomp" currentSlot={{ key: 'garchomp', moves: [], sps: [0, 0, 0, 0, 0, 0] }} apertoIniziale />)
    expect(document.body.textContent).toContain('★ mio')
  })
})

describe('avvisi dell\'import', () => {
  it('si portano in vista con il margine che il toast occupa', () => {
    const vista = vi.fn()
    Element.prototype.scrollIntoView = vista
    const c = monta(<AzioniTeam team="team1" />)
    const bottone = (nome) => [...c.querySelectorAll('button')].find(b => (b.getAttribute('aria-label') ?? b.textContent.trim()) === nome)
    act(() => bottone(`${i18n.t('ui.import')} Team 1`).click())
    const ta = c.querySelector('textarea')
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(ta, 'Garchomp @ Boh')
      ta.dispatchEvent(new Event('input', { bubbles: true }))
    })
    act(() => [...c.querySelectorAll('button')].find(b => !b.getAttribute('aria-label') && b.textContent.trim() === i18n.t('ui.import')).click())
    const avvisi = [...c.querySelectorAll('[role="status"]')].find(e => e.textContent.includes('Boh'))
    expect(avvisi.className).toContain('scroll-mb-20')
    // Un nome lungo senza spazi nel paste non deve allargare la pagina a 360.
    for (const riga of avvisi.children) expect(riga.className).toContain('wrap-anywhere')
    expect(vista.mock.contexts).toContain(avvisi)
    delete Element.prototype.scrollIntoView
  })

  it('anche l\'esito di «Solo nomi» va a capo dentro un nome senza spazi', () => {
    const c = monta(<AzioniTeam team="team1" />)
    const bottone = (testo) => [...c.querySelectorAll('button')].find(b => b.textContent.trim() === testo)
    act(() => c.querySelector(`[aria-label="${i18n.t('ui.import')} Team 1"]`).click())
    act(() => bottone(i18n.t('ui.import_tab_names')).click())
    const ta = c.querySelector('textarea')
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(ta, 'y'.repeat(90))
      ta.dispatchEvent(new Event('input', { bubbles: true }))
    })
    act(() => bottone(i18n.t('ui.import_names_do')).click())
    expect([...c.querySelectorAll('div.font-mono')].find(e => e.textContent.includes('yyy')).className).toContain('wrap-anywhere')
  })
})
