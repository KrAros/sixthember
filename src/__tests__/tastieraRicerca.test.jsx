// @vitest-environment jsdom
// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros
// La tendina di ricerca del Pokémon si usa anche da tastiera: frecce, Invio, Esc.
import { describe, it, expect, afterEach, beforeEach } from 'vitest'
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import '../i18n.js'
import { PokemonSearch } from '../components/editor/SearchSelects.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let radice, contenitore, scelte
beforeEach(() => {
  scelte = []
  contenitore = document.createElement('div')
  document.body.appendChild(contenitore)
  radice = createRoot(contenitore)
  act(() => radice.render(<PokemonSearch value="" onChange={(p) => scelte.push(p)} />))
})
afterEach(() => { act(() => radice.unmount()); contenitore.remove() })

const campo = () => contenitore.querySelector('input')
const voci = () => [...contenitore.querySelectorAll('[role="option"]')]
const scrivi = (v) => act(() => {
  campo().focus()
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(campo(), v)
  campo().dispatchEvent(new Event('input', { bubbles: true }))
})
const premi = (key) => act(() => { campo().dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })) })

describe('PokemonSearch da tastiera', () => {
  it('le frecce muovono la voce attiva, annunciata al campo', () => {
    scrivi('char')
    expect(campo().getAttribute('role')).toBe('combobox')
    expect(campo().getAttribute('aria-expanded')).toBe('true')
    premi('ArrowDown')
    premi('ArrowDown')
    premi('ArrowUp')
    expect(voci()[0].getAttribute('aria-selected')).toBe('true')
    expect(campo().getAttribute('aria-activedescendant')).toBe(voci()[0].id)
    premi('ArrowDown')
    expect(campo().getAttribute('aria-activedescendant')).toBe(voci()[1].id)
  })

  it('Invio sceglie la voce attiva e chiude', () => {
    scrivi('char')
    premi('ArrowDown')
    premi('ArrowDown')
    const seconda = voci()[1].textContent
    premi('Enter')
    expect(scelte).toEqual([seconda])
    expect(voci()).toEqual([])
  })

  it('Invio senza frecce sceglie la prima', () => {
    scrivi('char')
    const prima = voci()[0].textContent
    premi('Enter')
    expect(scelte).toEqual([prima])
  })

  it('Esc chiude senza scegliere', () => {
    scrivi('char')
    premi('Escape')
    expect(voci()).toEqual([])
    expect(campo().getAttribute('aria-expanded')).toBe('false')
    premi('Enter')
    expect(scelte).toEqual([])
  })
})
