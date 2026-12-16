// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { daAprire, segnaVista } from '../lib/novitaVista.js'

// localStorage finto: funziona in qualunque ambiente di test.
let dati
const finto = {
  getItem: (k) => dati[k] ?? null,
  setItem: (k, v) => { dati[k] = String(v) },
  key: (i) => Object.keys(dati)[i] ?? null,
  get length() { return Object.keys(dati).length },
}

beforeEach(() => { dati = {}; vi.stubGlobal('localStorage', finto) })
afterEach(() => vi.unstubAllGlobals())

describe('quando aprire «Novità» da sola', () => {
  it('alla prima visita no', () => {
    expect(daAprire('0.11.0')).toBe(false)
  })

  it.each(['lang', 'vgc-overwhelm-teams', 'sixth_ember_reg'])('sì a chi torna e ha «%s»', (chiave) => {
    finto.setItem(chiave, 'x')
    expect(daAprire('0.11.0')).toBe(true)
    expect(finto.length).toBe(1) // decidere non scrive
  })

  it('una volta sola per versione', () => {
    finto.setItem('lang', 'it')
    segnaVista('0.11.0')
    expect(daAprire('0.11.0')).toBe(false)
    expect(daAprire('0.12.0')).toBe(true)
  })

  it('la propria chiave non conta come dato dell’app', () => {
    segnaVista('0.11.0')
    expect(daAprire('0.12.0')).toBe(false)
  })

  it('con un link condiviso in attesa di conferma non si apre', () => {
    finto.setItem('lang', 'it')
    expect(daAprire('0.11.0', true)).toBe(false)
  })

  it('con localStorage bloccato non si apre e non lancia', () => {
    const vietato = () => { throw new Error('bloccato') }
    vi.stubGlobal('localStorage', { getItem: vietato, setItem: vietato, key: vietato, length: 1 })
    expect(daAprire('0.11.0')).toBe(false)
    expect(() => segnaVista('0.11.0')).not.toThrow()
  })
})
