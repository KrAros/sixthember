// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros
// Le Mega di M-C e M-D entrate da Showdown (mod champions) e NCP, dicembre 2026.
import { describe, it, expect } from 'vitest'
import pokemon from '../data/pokemon.json'
import items from '../data/items.json'
import abilities from '../data/abilities.json'
import it_ from '../locales/it.json'
import en from '../locales/en.json'
import { cambioForma } from '../lib/formaMega.js'
import { statMostrata } from '../lib/statMostrata.js'
import { calculateDamage } from '../calcEngine.js'
import { emptyPokemon } from '../store/useCalcStore.js'
import { STAT_SPA } from '../lib/rules.js'
import { buildField } from '../lib/battleState.js'

const PIETRE = [
  ['absolite z', 'absol', 'absol-mega-z'],
  ['garchompite z', 'garchomp', 'garchomp-mega-z'],
  ['lucarionite z', 'lucario', 'lucario-mega-z'],
  ['golisopite', 'golisopod', 'golisopod-mega'],
  ['baxcalibrite', 'baxcalibur', 'baxcalibur-mega'],
  ['heatranite', 'heatran', 'heatran-mega'],
  ['tatsugirinite', 'tatsugiri', 'tatsugiri-mega'],
]

describe('Mega di M-C e M-D', () => {
  it.each(PIETRE)('%s fa passare %s a %s, ed è tradotta', (pietra, base, mega) => {
    expect(pokemon[mega]).toBeDefined()
    expect(items[pietra]).toBeDefined()
    for (const l of [it_, en]) {
      expect(l.items[pietra]).toBeTruthy()
      expect(l.items_desc[pietra]).toBeTruthy()
    }
    expect(cambioForma({ ...emptyPokemon(), key: base, item: pietra })?.key).toBe(mega)
  })

  it('Mega Heatran e Mega Tatsugiri hanno i numeri delle due fonti', () => {
    expect(pokemon['heatran-mega'].stats).toEqual([91, 120, 106, 175, 141, 67])
    expect(pokemon['tatsugiri-mega'].stats).toEqual([68, 65, 90, 135, 125, 92])
    expect(pokemon['heatran-mega'].abilities).toEqual(['water-compaction'])
    expect(pokemon['tatsugiri-mega'].abilities).toEqual(['special-order'])
  })

  it('Special Order: +1 Att. Speciale all\'ingresso, a schermo e nel danno', () => {
    expect(abilities['special order']).toBeDefined()
    const mega = (ability) => ({ ...emptyPokemon(), key: 'tatsugiri-mega', ability, sps: [0, 0, 0, 0, 0, 0] })
    const r = statMostrata(mega('special-order'), STAT_SPA)
    expect(r.effettiva).toBe(Math.floor(r.grezza * 1.5))
    const SP = [0, 0, 0, 0, 0, 0]
    const colpo = (atkAbility) => calculateDamage({
      attacker: { atkPokemon: 'tatsugiri-mega', atkSPs: SP, atkNature: null, atkAbility, atkItem: null, level: 50, atkAbilityFlags: {} },
      defender: { defPokemon: 'incineroar', defSPs: SP, defNature: null, defAbility: null, defItem: null, defBoost: 0, spDefBoost: 0, defAbilityFlags: {} },
      move: 'surf', field: buildField({ doubleTarget: true }, 't1'), debug: false,
    }).maxDmg
    expect(colpo('special-order') / colpo(null)).toBeGreaterThan(1.4)
  })
})
