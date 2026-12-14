// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/**
 * Slow Start dimezza la Velocità (`damage_MASTER.js:327`), ma solo con la
 * levetta accesa: divergenza registrata in `divergenzeAggiudicate.test.js`.
 *
 * E gli stadi di Velocità vengono dalla preparazione anche per la colonna
 * «Mod», il badge dello stadio e Forza Ancestrale: l'Orbo Adrenalina arrivava
 * solo all'indicatore di chi va prima.
 */

import { describe, it, expect } from 'vitest'
import { calcEffectiveSpe, velocitaContro } from '../utils/speedOrder.js'
import { statMostrata, stadiEffettivi } from '../lib/statMostrata.js'
import { potenzaMostrata } from '../lib/potenzaMostrata.js'
import { calculateDamage } from '../calcEngine.js'
import { buildAttackerInput, buildDefenderInput } from '../lib/battleState.js'
import { emptyPokemon } from '../store/useCalcStore.js'
import { STAT_SPE } from '../lib/rules.js'

const slot = (extra = {}) => ({ ...emptyPokemon(), ...extra })
const colpo = (atk, def, mossa) => calculateDamage({
  attacker: buildAttackerInput(atk), defender: buildDefenderInput(def), move: mossa, field: {},
})

describe('Slow Start e la Velocità', () => {
  // 1 SP → 121, dispari; con la Stolascelta l'ordine degli arrotondamenti si
  // vede: pokeRound(121 × 0,75) = 91, un dimezzamento a parte darebbe 90.
  const gigas = (acceso, extra = {}) => slot({
    key: 'regigigas', ability: 'slow-start', item: 'choice scarf',
    sps: [0, 0, 0, 0, 0, 1], abilityFlags: { interruttore: acceso }, ...extra,
  })

  it('con la levetta accesa la dimezza dentro la catena', () => {
    expect(calcEffectiveSpe(gigas(true), null)).toBe(91)
    expect(statMostrata(gigas(true), STAT_SPE).effettiva).toBe(91)
    expect(velocitaContro(gigas(true), slot({ key: 'garchomp' }), null)).toBe(91)
  })

  it('con la levetta spenta no', () => {
    expect(calcEffectiveSpe(gigas(false), null)).toBe(181)
  })

  it('un\'altra abilità con la levetta accesa non si muove', () => {
    expect(calcEffectiveSpe(gigas(true, { ability: 'pressure' }), null)).toBe(181)
  })

  it('e il motore la vede: Electro Ball contro Torkoal', () => {
    const torkoal = slot({ key: 'torkoal' })
    const lento = gigas(true, { item: null })
    const veloce = gigas(false, { item: null })
    expect(colpo(veloce, torkoal, 'electro ball').effectiveBP).toBe(120)
    expect(colpo(lento, torkoal, 'electro ball').effectiveBP).toBe(60)
  })
})

describe('Orbo Adrenalina: un solo stadio di Velocità per tutti', () => {
  const orbo = slot({ key: 'garchomp', item: 'adrenaline orb' })
  const intimidatore = slot({
    key: 'gyarados', ability: 'intimidate', abilityFlags: { intimidateActive: true },
  })
  const ctx = { avversarioConIntimidate: true }

  it('la colonna «Mod» dice quello che dice l\'indicatore', () => {
    const indicatore = velocitaContro(orbo, intimidatore, null)
    expect(indicatore).toBeGreaterThan(velocitaContro(orbo, slot({ key: 'gyarados' }), null))
    expect(statMostrata(orbo, STAT_SPE, ctx).effettiva).toBe(indicatore)
  })

  it('il badge dello stadio lo conta', () => {
    expect(stadiEffettivi(orbo, ctx).sp).toBe(1)
    expect(stadiEffettivi(orbo, {}).sp).toBe(0)
  })

  it('e Forza Ancestrale mostrata coincide con il motore', () => {
    const delMotore = colpo(orbo, intimidatore, 'stored power').effectiveBP
    expect(delMotore).toBe(40)
    expect(potenzaMostrata('stored power', orbo, ctx)).toBe(delMotore)
  })

  it('Rattled resta com\'era, anche per Forza Ancestrale', () => {
    const rattled = slot({ key: 'sudowoodo', ability: 'rattled' })
    expect(stadiEffettivi(rattled, ctx).sp).toBe(1)
    expect(potenzaMostrata('stored power', rattled, ctx)).toBe(40)
  })
})
