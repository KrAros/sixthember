// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros
// Strumenti e mosse di M-D (Showdown mod champions; NCP e Serebii dove dicono).
import { describe, it, expect } from 'vitest'
import items from '../data/items.json'
import moves from '../data/moves.json'
import it_ from '../locales/it.json'
import en from '../locales/en.json'
import { calculateDamage } from '../calcEngine.js'
import { buildField } from '../lib/battleState.js'
import { statMostrata } from '../lib/statMostrata.js'
import { findMoveKey } from '../utils/showdownIO.js'
import { emptyPokemon } from '../store/useCalcStore.js'
import { STAT_DEF } from '../lib/rules.js'

const SP = [0, 0, 0, 0, 0, 0]
const colpo = (move, defItem, terrain) => calculateDamage({
  attacker: { atkPokemon: 'garchomp', atkSPs: SP, atkNature: null, atkAbility: null, atkItem: null, level: 50, atkAbilityFlags: {} },
  defender: { defPokemon: 'incineroar', defSPs: SP, defNature: null, defAbility: null, defItem, defBoost: 0, spDefBoost: 0, defAbilityFlags: {} },
  move, field: buildField({ doubleTarget: false, terrain }, 't1'), debug: false,
}).maxDmg

describe('i Semi di terreno alzano la difesa (checkSeeds del riferimento)', () => {
  it.each([
    ['electric seed', 'electric', 'dragon claw'],
    ['grassy seed',   'grassy',   'dragon claw'],
    ['psychic seed',  'psychic',  'flamethrower'],
    ['misty seed',    'misty',    'flamethrower'],
  ])('%s col suo campo toglie un terzo, senza no', (seme, campo, mossa) => {
    expect(colpo(mossa, seme, campo) / colpo(mossa, null, campo)).toBeLessThan(0.7)
    expect(colpo(mossa, seme, null)).toBe(colpo(mossa, null, null))
  })

  it('il +1 si vede anche nella colonna delle statistiche', () => {
    const s = { ...emptyPokemon(), key: 'incineroar', item: 'electric seed', sps: SP }
    const r = statMostrata(s, STAT_DEF, { terreno: 'electric' })
    expect(r.effettiva).toBe(Math.floor(r.grezza * 1.5))
  })
})

describe('voci nuove di M-D', () => {
  it.each(['Strength Sap', 'Floral Healing', 'Vise Grip'])(
    '%s si importa anche se la chiave ha il refuso', (nome) => {
      expect(moves[findMoveKey(nome)]).toBeDefined()
    })

  it.each(['electric seed', 'grassy seed', 'terrain extender', 'leek', 'mirror herb',
    'absolite z', 'garchompite z', 'lucarionite z'])('%s è in listino e tradotto', (k) => {
    expect(items[k]).toBeDefined()
    for (const l of [it_, en]) {
      expect(l.items[k]).toBeTruthy()
      expect(l.items_desc[k]).toBeTruthy()
    }
  })

  it.each([
    ['corrosive gas', 7, 2, 0], ['meteor assault', 6, 0, 170],
    ['snap trap', 16, 0, 35], ['baneful bunker', 7, 2, 0], ['octolock', 6, 2, 0],
  ])('%s: tipo, categoria e potenza di Champions', (k, type, category, power) => {
    expect(moves[k]).toMatchObject({ type, category, power })
    expect(it_.moves[k]).toBeTruthy()
    expect(en.moves[k]).toBeTruthy()
  })
})
