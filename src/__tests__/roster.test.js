// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros
// Il roster viene da Pokémon Showdown (mod champions), non più dalla sonda.
import { describe, it, expect } from 'vitest'
import roster from '../data/rosterChampions.json'

describe('roster di Champions', () => {
  // `kecleon` segue una voce vuota nel file sorgente: un lettore ingenuo la salta.
  it.each(['garchomp', 'kecleon', 'heatran-mega', 'garchomp-mega-z', 'latias',
    'basculegion-m', 'lycanroc-midday', 'meowstic-mega', 'tatsugiri-mega'])('%s c\'è', (k) => {
    expect(roster.nel_roster).toContain(k)
  })

  it.each(['flutter-mane', 'iron-hands', 'ursaluna'])('%s non c\'è', (k) => {
    expect(roster.nel_roster).not.toContain(k)
  })
})
