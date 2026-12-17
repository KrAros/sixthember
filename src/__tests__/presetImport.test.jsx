// @vitest-environment jsdom
// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros
// Segnalazione di Simone (17/12/2026): dopo un import con SP diversi, la tendina dei set dice ancora il set di prima.
import { describe, it, expect, afterEach, beforeAll } from 'vitest'
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import i18n, { caricaLingua } from '../i18n.js'
import PresetSelect from '../components/editor/PresetSelect.jsx'
import { PRESETS_BY_SLUG } from '../data/metaPresets.js'
import useReg from '../store/useReg.js'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
beforeAll(async () => { await caricaLingua('it'); await i18n.changeLanguage('it') }, 30000)

const REG = useReg.getState().reg
// Una specie con UN solo set nella reg scelta e SP non nulli: il caso in cui il riconoscimento largo non ha rivali.
const preset = Object.values(PRESETS_BY_SLUG).map(v => v.filter(p => p.reg === REG))
  .find(v => v.length === 1 && v[0].sps?.some(Boolean))?.[0]
const slotDi = (p, extra = {}) => ({ key: p.slug, item: p.item, ability: p.ability,
  nature: p.nature.toLowerCase(), sps: p.sps, moves: p.moves, ...extra })
const altriSP = (sps) => sps.map((v, i) => (i === 0 ? (v >= 32 ? v - 2 : v + 2) : v))

let radice
const monta = (slot) => {
  const el = <PresetSelect team="team1" index={0} currentSlug={preset.slug} currentSlot={slot} />
  if (!radice) {
    const c = document.createElement('div')
    document.body.appendChild(c)
    radice = createRoot(c)
  }
  act(() => radice.render(el))
}
afterEach(() => { if (radice) act(() => radice.unmount()); radice = null; document.body.innerHTML = '' })
const chip = () => document.querySelector('[data-valore-chip]').textContent

describe('tendina dei set dopo un import', () => {
  it('c’è una specie adatta', () => expect(preset).toBeTruthy())

  it('controllo: il set si riconosce, e uno strumento diverso lo toglie', () => {
    monta(slotDi(preset))
    const nome = chip()
    monta(slotDi(preset, { item: 'oggetto-inesistente' }))
    expect(chip()).not.toBe(nome)
  })

  it('SP diversi: la tendina non dice più il set', () => {
    monta(slotDi(preset, { item: 'oggetto-inesistente' }))
    const vuoto = chip()
    monta(slotDi(preset))
    expect(chip()).not.toBe(vuoto)
    monta(slotDi(preset, { sps: altriSP(preset.sps) }))
    expect(chip()).toBe(vuoto)
  })

  it('anche se il set era stato scelto a mano dalla tendina', () => {
    monta(slotDi(preset, { item: 'oggetto-inesistente' }))
    const vuoto = chip()
    monta(slotDi(preset))
    act(() => { document.querySelector('[data-valore-chip]').closest('button').dispatchEvent(new MouseEvent('click', { bubbles: true })) })
    const voce = [...document.querySelectorAll('[role="option"]')].find(o => o.getAttribute('data-valore') === `${preset.reg}|${preset.label}`)
    act(() => { voce.dispatchEvent(new MouseEvent('click', { bubbles: true })) })
    monta(slotDi(preset, { sps: altriSP(preset.sps) }))
    expect(chip()).toBe(vuoto)
  })
})
