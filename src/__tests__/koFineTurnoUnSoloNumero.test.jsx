// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/** PPP: il KO del primo turno conta il fine turno (trappole comprese), e matrice,
 *  pannello, cumulativo e stringa Smogon dicono lo stesso numero. */

import { describe, it, expect, beforeAll } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { caricaLingua } from '../i18n.js'
import { MoveCard } from '../components/ReportPanel.jsx'
import { calculateDamage } from '../calcEngine.js'
import { calcolaCella } from '../lib/matrice.js'
import { buildAttackerInput, buildDefenderInput, buildField } from '../lib/battleState.js'
import { koCombinato, verdettoTurno } from '../lib/damage.js'
import { buildSmogonString } from '../utils/smogonString.js'
import { emptyPokemon } from '../store/useCalcStore.js'

beforeAll(() => caricaLingua('it'))

const heatran = (mossa, extra) => ({ ...emptyPokemon(), key: 'heatran', moves: [mossa], sps: [31, 0, 20, 0, 9, 6], nature: 'modest', ability: 'flash-fire', ...extra })
const zangoose = extra => ({ ...emptyPokemon(), key: 'zangoose', sps: [2, 32, 0, 0, 0, 32], nature: 'adamant', ability: 'toxic-boost', ...extra })

/** Il danno di una mossa e la probabilità del primo turno, in percento. */
function caso(mossa, { dif = {}, att = {}, campo = {}, ps } = {}) {
  const atk = heatran(mossa, att), def = zangoose(dif)
  const field = buildField(campo, 't1')
  const result = calculateDamage({ attacker: buildAttackerInput(atk), defender: buildDefenderInput(def), move: mossa, field })
  if (ps) result.defPS = ps
  const ko = verdettoTurno(result, { atk, def, move: mossa, weather: field.weather })
  return { atk, def, field, result, ko, pct: Math.round(ko.probabilita * 1000) / 10 }
}
const pannello = ({ atk, def, field, result }, mossa) => renderToStaticMarkup(
  <MoveCard atk={atk} def={def} move={mossa} result={result} field={field} computedMoves={[{ move: mossa, result }]} />)

describe('la trappola toglie un ottavo a fine turno', () => {
  it('Magma Storm su Zangoose sano: 31,3% di 1HKO', () => {
    const c = caso('magma storm')
    expect(c.pct).toBe(31.3)
    expect(pannello(c, 'magma storm')).toContain('31.3%')
  })
  it('avvelenato: garantito', () => {
    expect(caso('magma storm', { dif: { status: 'poisoned' } }).ko.stato).toBe('certo')
  })
  it('con Legatutto (Binding Band) un sesto: 56,3%', () => {
    expect(caso('magma storm', { att: { item: 'binding band' } }).pct).toBe(56.3)
  })
  it('Magic Guard e una mossa che non intrappola: niente', () => {
    expect(caso('magma storm', { dif: { ability: 'magic-guard' } }).pct).toBe(0)
    expect(pannello(caso('flamethrower'), 'flamethrower')).not.toMatch(/trappola/i)
  })
})

describe('il colpo che può già uccidere conta anche il fine turno (122 PS)', () => {
  it.each([
    ['senza nulla', {}, {}, 12.5],
    ['Avanzi: la cura non muove il KO in un colpo', { item: 'leftovers' }, {}, 12.5],
    ['sabbia', {}, { weather: 'sand' }, 56.3],
    ['veleno', { status: 'poisoned' }, {}, 100],
    ['veleno e Baccacedro: cura prima del veleno', { status: 'poisoned', item: 'sitrus berry' }, {}, 12.5],
  ])('%s', (_, dif, campo, pct) => {
    const c = caso('flamethrower', { dif, campo, ps: 122 })
    expect(c.pct).toBe(pct)
    expect(pannello(c, 'flamethrower')).toContain(pct === 100 ? '1HKO garantito' : `${pct}%`)
  })
})

it('multi-colpo: Rock Blast su 72 PS è 51,4%, non 0%', () => {
  const atk = { ...emptyPokemon(), key: 'garchomp', moves: ['rock blast'], sps: [0, 0, 0, 0, 0, 32], nature: 'jolly' }
  const def = { ...emptyPokemon(), key: 'zangoose', sps: [2, 0, 32, 0, 0, 0] }
  const result = calculateDamage({ attacker: buildAttackerInput(atk), defender: buildDefenderInput(def), move: 'rock blast', field: {} })
  result.defPS = 72
  expect(pannello({ atk, def, field: {}, result }, 'rock blast')).toContain('51.4%')
})

it('la matrice dice lo stesso del pannello', () => {
  const atk = heatran('magma storm'), def = zangoose({ status: 'poisoned' })
  const cella = calcolaCella(atk, def, 50, buildField({}, 't1'), buildField({}, 't2'))
  expect(cella.ko1.stato).toBe('certo')
})

it('la griglia dei tiri segna i KO dovuti al fine turno', () => {
  // 150 PS, veleno e trappola −36: uccide ogni tiro da 114 in su, cioè tutti.
  const segnati = c => pannello(c, 'magma storm').match(/bg-red-400\/10 text-red-400/g)?.length ?? 0
  expect(segnati(caso('magma storm', { dif: { status: 'poisoned' } }))).toBe(16)
  expect(segnati(caso('magma storm', { dif: { ability: 'magic-guard' } }))).toBe(0)
})

it('il cumulativo conta il fine turno', () => {
  const due = [{ rolls: [40], maxDmg: 40 }, { rolls: [50], maxDmg: 50 }]
  expect(koCombinato(due, { ps: 100, max: 100 })).toBe(0)
  expect(koCombinato(due, { ps: 100, max: 100, eotNet: -12 })).toBe(1)
})

it('la stringa Smogon dice OHKO quando è il fine turno a chiudere', () => {
  const c = caso('magma storm', { dif: { status: 'poisoned' } })
  expect(buildSmogonString(c.atk, c.def, 'magma storm', c.result, c.field))
    .toContain('guaranteed OHKO after poison damage and trap damage')
})
