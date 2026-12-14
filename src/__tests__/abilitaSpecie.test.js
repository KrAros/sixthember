// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros
import { describe, it, expect } from 'vitest'
import pokemon from '../data/pokemon.json'

describe('abilità delle specie corrette a mano', () => {
  // Showdown (mod champions) e NCP, dicembre 2026: Sharpness, non Steadfast.
  it('Kleavor ha Sharpness e non Steadfast', () => {
    expect(pokemon.kleavor.abilities).toEqual(['swarm', 'sheer-force', 'sharpness'])
  })
})
