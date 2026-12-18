// @vitest-environment jsdom
// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros
import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { act } from 'react'

// Per default l'elenco vero; un test può farlo mancare.
const finto = vi.hoisted(() => ({ senza: false }))
vi.mock('../../lib/elenchiMosse.js', async (importa) => {
  const vero = await importa()
  return { ...vero, elencoDi: (slug, reg) => (finto.senza ? null : vero.elencoDi(slug, reg)) }
})

import i18n, { caricaLingua } from '../../i18n.js'
import { MoveSearch } from './SearchSelects.jsx'
import { elencoDi } from '../../lib/elenchiMosse.js'
import useReg from '../../store/useReg.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
beforeAll(async () => {
  await caricaLingua('it'); await i18n.changeLanguage('it')
  await import('./finestraPer.js')
  useReg.setState({ reg: 'M-D' })
}, 30000)

let radice, scelte
const attendi = () => act(async () => { await new Promise(r => setTimeout(r, 50)) })
const clic = (el) => act(async () => { el.click() })
const scrivi = (el, v) => act(async () => {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v)
  el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }))
})
const apri = async (specie, value = null) => {
  scelte = []
  const c = document.createElement('div')
  document.body.appendChild(c)
  radice = createRoot(c)
  await act(async () => radice.render(
    <MoveSearch value={value} onChange={(m) => scelte.push(m)} placeholder="Mossa 1" ability={null} slot={{ key: specie, moves: [value] }} />))
  await attendi()
  await clic(document.querySelector('button[aria-haspopup]'))
  await attendi()
}
const dialogo = () => document.querySelector('[role="dialog"]')
const opzioni = () => [...dialogo().querySelectorAll('[role="option"]')]
const chiavi = () => opzioni().map(o => o.dataset.valore)
const voce = (m) => dialogo().querySelector(`[role="option"][data-valore="${m}"]`)
const cerca = (q) => scrivi(dialogo().querySelector('input'), q)
const bottone = (testo) => [...dialogo().querySelectorAll('button')].find(b => b.textContent === testo)

afterEach(() => {
  act(() => radice.unmount())
  document.body.innerHTML = ''
  finto.senza = false
})

describe('finestra mossa', () => {
  it('Venusaur: tutte le mosse dell’elenco, senza Lanciafiamme, col titolo', async () => {
    await apri('venusaur')
    expect(dialogo().getAttribute('aria-label')).toBe('Mossa 1 · Venusaur')
    expect(opzioni()).toHaveLength(elencoDi('venusaur', 'M-D').size)
    expect(chiavi()).not.toContain('flamethrower')
  })

  it('ordina sul nome italiano', async () => {
    await apri('venusaur')
    const nomi = opzioni().map(o => o.querySelector('[data-nome]').textContent)
    expect(nomi).toEqual([...nomi].sort((a, b) => a.localeCompare(b, 'it')))
  })

  it('la mossa scelta è evidenziata con l’elenco intero; cliccarla chiude e basta', async () => {
    await apri('venusaur', 'energy ball')
    expect(opzioni()).toHaveLength(elencoDi('venusaur', 'M-D').size)
    expect(opzioni().filter(o => o.getAttribute('aria-selected') === 'true')).toEqual([voce('energy ball')])
    await clic(voce('energy ball'))
    expect(scelte).toEqual([])
    expect(dialogo()).toBeNull()
  })

  it('filtra da una lettera, in italiano e in inglese', async () => {
    await apri('venusaur')
    const tutte = opzioni().length
    await cerca('z')
    expect(opzioni().length).toBeLessThan(tutte)
    await cerca('energipalla')
    expect(chiavi()).toEqual(['energy ball'])
  })

  it('filtri per categoria e tipo; il menu dei tipi ha solo quelli presenti', async () => {
    await apri('venusaur')
    await clic(bottone('Speciali'))
    expect(chiavi()).toContain('energy ball')
    expect(chiavi()).not.toContain('earthquake')
    const select = dialogo().querySelector('select')
    const valori = [...select.options].map(o => o.textContent)
    expect(valori).toContain('Erba')
    expect(valori).not.toContain('Acqua')
    await clic(bottone('Tutte'))
    await scrivi(select, '8') // Terra
    expect(chiavi()).toContain('earthquake')
    expect(chiavi()).not.toContain('energy ball')
  })

  it('nessun risultato', async () => {
    await apri('venusaur')
    await cerca('lanciafiamme')
    expect(opzioni()).toEqual([])
    expect(dialogo().textContent).toContain('Questo Pokémon non impara mosse con questo nome')
  })

  it('il clic sceglie e chiude; «Svuota la mossa» svuota', async () => {
    await apri('venusaur')
    await clic(voce('energy ball'))
    expect(scelte).toEqual(['energy ball'])
    expect(dialogo()).toBeNull()
    act(() => radice.unmount())
    await apri('venusaur', 'energy ball')
    await clic(bottone('Svuota la mossa'))
    expect(scelte).toEqual([null])
    expect(dialogo()).toBeNull()
  })

  it('Esc e ✕ chiudono', async () => {
    await apri('venusaur')
    await act(async () => { dialogo().querySelector('input').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
    expect(dialogo()).toBeNull()
    await clic(document.querySelector('button[aria-haspopup]'))
    await clic(dialogo().querySelector('button[aria-label="Chiudi"]'))
    expect(dialogo()).toBeNull()
  })

  const tasto = (key, altro = {}) => act(async () => { document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...altro })) })
  const tappe = () => opzioni().filter(o => o.tabIndex === 0)

  it('una sola riga è tappa di Tab: la scelta, altrimenti la prima visibile', async () => {
    await apri('venusaur', 'energy ball')
    expect(tappe()).toEqual([voce('energy ball')])
    await cerca('terre') // la scelta esce dal filtro
    expect(tappe()).toEqual([opzioni()[0]])
  })

  it('frecce tra righe; ↑ dalla prima torna alla ricerca; dalla ✕ non saltano', async () => {
    await apri('venusaur')
    const campo = dialogo().querySelector('input')
    expect(document.activeElement).toBe(campo)
    await tasto('ArrowDown')
    await tasto('ArrowDown')
    expect(document.activeElement).toBe(opzioni()[1])
    expect(tappe()).toEqual([opzioni()[1]])
    await tasto('ArrowUp')
    await tasto('ArrowUp')
    expect(document.activeElement).toBe(campo)
    const x = dialogo().querySelector('button[aria-label="Chiudi"]')
    x.focus()
    await tasto('ArrowDown')
    expect(document.activeElement).toBe(x)
    await tasto('Tab', { shiftKey: true }) // il giro all'indietro salta le righe fuori tappa
    expect(document.activeElement.getAttribute('role')).toBe('option')
    expect(document.activeElement.tabIndex).toBe(0)
  })

  it('sul telefono il focus entra nella finestra ma non nella ricerca', async () => {
    window.matchMedia = () => ({ matches: true })
    try {
      await apri('venusaur')
      expect(dialogo().contains(document.activeElement)).toBe(true)
      expect(document.activeElement.tagName).not.toBe('INPUT')
    } finally { delete window.matchMedia }
  })

  it('all’apertura la riga scelta viene portata in vista', async () => {
    const viste = []
    Element.prototype.scrollIntoView = function (opzioni) { viste.push([this.dataset.valore, opzioni]) }
    try {
      await apri('venusaur', 'energy ball')
      expect(viste).toEqual([['energy ball', { block: 'center' }]])
    } finally { delete Element.prototype.scrollIntoView }
  })

  it('priorità col segno e segni della mossa', async () => {
    await apri('incineroar')
    const testo = voce('fake out').textContent
    expect(testo).toContain('+3')
    expect(testo).toContain('Contatto')
    expect(testo).toContain('Fisica')
  })

  it('senza elenco resta il popup di oggi, con l’avviso', async () => {
    finto.senza = true
    await apri('venusaur')
    expect(dialogo().textContent).toContain('Elenco delle mosse non disponibile')
    expect(dialogo().querySelector('select')).toBeNull()
    expect(opzioni()).toEqual([])
    await cerca('lanciafiamme')
    expect(voce('flamethrower')).not.toBeNull()
  })
})
