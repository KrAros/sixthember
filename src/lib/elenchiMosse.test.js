// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

import { describe, it, expect } from 'vitest'
import { elencoDi, filtraTeam } from './elenchiMosse.js'
import { META_PRESETS } from '../data/metaPresets.js'
import presetNcp from '../data/presetNcp.json'
import moves from '../data/moves.json'

const slot = (key, moves) => ({ key, moves, nature: 'timid' })

describe('elencoDi', () => {
  it('segue il regolamento: Metal Burst ad Archaludon solo in M-B', () => {
    expect(elencoDi('archaludon', 'M-B').has('metal burst')).toBe(true)
    expect(elencoDi('archaludon', 'M-D').has('metal burst')).toBe(false)
    expect(elencoDi('archaludon', 'tutte').has('metal burst')).toBe(false)
  })

  it('specie senza elenco → null', () => {
    expect(elencoDi('pikachu-inesistente', 'M-D')).toBeNull()
  })
})

describe('set pronti', () => {
  // Stessa regola del rapporto di scripts/gen-learnsets.mjs.
  it('nessuna mossa fuori dall’elenco del regolamento del set', () => {
    const fuori = []
    let controllati = 0
    for (const s of [...presetNcp.presets, ...META_PRESETS]) {
      const elenco = elencoDi(s.slug, s.reg)
      if (!elenco) continue
      controllati++
      for (const m of s.moves) {
        const k = moves[m] ? m : m.replace(/-/g, ' ')
        if (!elenco.has(k)) fuori.push(`${s.reg} ${s.slug}: ${k}`)
      }
    }
    expect(controllati).toBeGreaterThan(370)
    expect(fuori).toEqual([])
  })
})

describe('filtraTeam', () => {
  it('svuota solo il posto della mossa non imparabile, senza mutare l’ingresso', () => {
    const slots = [slot('archaludon', ['dragon pulse', 'metal burst', 'body slam', 'dark pulse'])]
    const copia = structuredClone(slots)
    const esito = filtraTeam(slots, 'M-D')
    expect(esito.slots[0].moves).toEqual(['dragon pulse', null, 'body slam', 'dark pulse'])
    expect(esito.slots[0].nature).toBe('timid')
    expect(esito.tolte).toEqual([{ slug: 'archaludon', mossa: 'metal burst' }])
    expect(slots).toEqual(copia)
  })

  it('niente da togliere → stesso array', () => {
    const slots = [
      slot('pikachu-inesistente', ['metal burst', null, null, null]),
      slot(null, [null, null, null, null]),
      slot('archaludon', ['dragon pulse', null, null, null]),
    ]
    const esito = filtraTeam(slots, 'M-D')
    expect(esito.slots).toBe(slots)
    expect(esito.tolte).toEqual([])
  })
})
