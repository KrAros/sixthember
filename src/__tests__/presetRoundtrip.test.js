// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros
// Gli SP fanno parte del riconoscimento del set (17/12/2026): esportare e reimportare un set non deve cambiarli.
import { describe, it, expect, beforeAll } from 'vitest'
import { caricaLingua } from '../i18n.js'
import { META_PRESETS, PRESETS_BY_SLUG, caricaPresetNcp } from '../data/metaPresets.js'
import { teamToShowdown, parseShowdownPaste } from '../utils/showdownIO.js'
import { scegliCorrispondente } from '../lib/scegliPreset.js'

// I set NCP (regolamento in corso) arrivano a parte: vanno provati anche loro.
beforeAll(async () => { await caricaLingua('it'); await caricaPresetNcp() })

const slotDi = (p) => ({ key: p.slug, item: p.item, ability: p.ability, nature: p.nature.toLowerCase(),
  sps: p.sps ?? [0, 0, 0, 0, 0, 0], moves: p.moves, abilityFlags: {} })

describe('andata e ritorno di un set', () => {
  it('esportato e reimportato mantiene gli SP, e il set si riconosce ancora', () => {
    const rotti = []
    expect(META_PRESETS.length, 'i set NCP non sono caricati').toBeGreaterThan(300)
    for (const p of META_PRESETS) {
      const { pokemon } = parseShowdownPaste(teamToShowdown([slotDi(p)]))
      const [s] = pokemon
      const sps = (p.sps ?? [0, 0, 0, 0, 0, 0])
      if (!s || JSON.stringify(s.sps) !== JSON.stringify(sps)) rotti.push(`${p.slug} «${p.label}»`)
      else if (!scegliCorrispondente(PRESETS_BY_SLUG[p.slug].filter(q => q.reg === p.reg), s)) rotti.push(`${p.slug} «${p.label}» non riconosciuto`)
    }
    expect(rotti.length, rotti.slice(0, 5).join('; ')).toBe(0)
  })
})
