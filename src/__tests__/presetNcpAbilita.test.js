// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/** Un set NCP senza abilità prende quella predefinita di NCP, non la prima della specie:
 *  Zangoose usciva con Immunità e la Tossicsfera, che così non fa niente. */

import { it, expect } from 'vitest'
import dati from '../data/presetNcp.json'

it.each([['zangoose', 'toxic-boost'], ['garchomp', 'rough-skin'], ['incineroar', 'intimidate']])(
  '%s: tutti i set hanno %s o un\'abilità scritta dalla fonte', (slug, ab) => {
    const set = dati.presets.filter(p => p.slug === slug)
    expect(set.map(p => p.ability)).toContain(ab)
    if (slug === 'zangoose') expect(set.every(p => p.ability === ab)).toBe(true)
  })
