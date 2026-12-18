// @vitest-environment jsdom
// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros
import { describe, it, expect, vi } from 'vitest'
import { createRoot } from 'react-dom/client'
import { act } from 'react'

// Il chunk della finestra non arriva. File a sé: il modulo fallito resta in cache.
const chiesto = vi.hoisted(() => ({ volte: 0 }))
vi.mock('./finestraPer.js', () => { chiesto.volte++; throw new Error('rete') })

import { MoveSearch } from './SearchSelects.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('chunk della finestra mossa', () => {
  it('non si chiede senza specie; se fallisce resta il popup di oggi', async () => {
    const c = document.createElement('div')
    document.body.appendChild(c)
    const radice = createRoot(c)
    const monta = (key) => act(async () => {
      radice.render(<MoveSearch value={null} onChange={() => {}} placeholder="Mossa 1" ability={null} slot={{ key, moves: [null] }} />)
      await new Promise(r => setTimeout(r, 50))
    })
    await monta(null)
    expect(chiesto.volte).toBe(0)
    await monta('venusaur')
    expect(chiesto.volte).toBe(1)
    await act(async () => c.querySelector('button[aria-haspopup]').click())
    const dialogo = document.querySelector('[role="dialog"]')
    expect(dialogo.querySelector('input')).not.toBeNull()
    expect(dialogo.querySelector('select')).toBeNull() // la finestra nuova ha il filtro per tipo
    act(() => radice.unmount())
  })
})
