// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/** «Analisi del turno»: se una bacca ha ridotto il danno, la riga Danno lo dice. */

import { it, expect, beforeAll } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { caricaLingua } from '../i18n.js'
import { MoveCard } from '../components/ReportPanel.jsx'
import { calculateDamage } from '../calcEngine.js'
import { buildAttackerInput, buildDefenderInput } from '../lib/battleState.js'
import { emptyPokemon } from '../store/useCalcStore.js'

beforeAll(() => caricaLingua('it'))

const atk = { ...emptyPokemon(), key: 'heatran', moves: ['flamethrower'], ability: 'flash-fire' }
const pannello = (specie, item) => {
  const def = { ...emptyPokemon(), key: specie, item }
  const result = calculateDamage({ attacker: buildAttackerInput(atk), defender: buildDefenderInput(def), move: 'flamethrower', field: {} })
  return renderToStaticMarkup(<MoveCard atk={atk} def={def} move="flamethrower" result={result} field={{}} computedMoves={[{ move: 'flamethrower', result }]} />)
}

it('Baccacao su un bersaglio debole al Fuoco: la riga Danno la nomina', () => {
  expect(pannello('abomasnow', 'occa berry')).toContain('Danno (ridotto da Baccacao)')
})

it('senza bacca, o se il colpo non è superefficace, niente', () => {
  expect(pannello('abomasnow', '')).not.toContain('ridotto da')
  expect(pannello('zangoose', 'occa berry')).not.toContain('ridotto da')
})
