// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/** Un KO al primo turno che arriva solo col danno di fine turno: il pannello
 *  diceva «Nessun KO in 9 turni». Caso di Simone: Magma Storm su Zangoose avvelenato. */

import { describe, it, expect, beforeAll } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { caricaLingua } from '../i18n.js'
import { MoveCard } from '../components/ReportPanel.jsx'
import { calculateDamage } from '../calcEngine.js'
import { buildAttackerInput, buildDefenderInput } from '../lib/battleState.js'
import { emptyPokemon } from '../store/useCalcStore.js'

beforeAll(() => caricaLingua('it'))

const att = { ...emptyPokemon(), key: 'heatran', moves: ['magma storm'], sps: [31, 0, 20, 0, 9, 6], nature: 'modest', ability: 'flash-fire' }
const dif = status => ({ ...emptyPokemon(), key: 'zangoose', sps: [2, 32, 0, 0, 0, 32], nature: 'adamant', ability: 'toxic-boost', status })
const pannello = status => {
  const result = calculateDamage({ attacker: buildAttackerInput(att), defender: buildDefenderInput(dif(status)), move: 'magma storm', field: {} })
  return { result, html: renderToStaticMarkup(<MoveCard atk={att} def={dif(status)} move="magma storm" result={result} field={{}} computedMoves={[{ move: 'magma storm', result }]} />) }
}

describe('KO al primo turno grazie al fine turno', () => {
  it('il presupposto: il colpo da solo non uccide', () => {
    const { result } = pannello('poisoned')
    expect(result.maxDmg).toBeLessThan(result.defHP)
    expect(result.maxDmg + Math.floor(result.defHP / 8)).toBeGreaterThanOrEqual(result.defHP)
  })
  it('col veleno il pannello lo dice', () => {
    const { html } = pannello('poisoned')
    expect(html).not.toContain('Nessun KO in 9')
    expect(html).toContain('1HKO')
  })
})
