// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros
// Minor del rework (MM S3): testo dell'invito sul telefono, nome della barra dello slot.
import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import i18n from '../i18n.js'
import ModificatoriTeam from '../components/ModificatoriTeam.jsx'
import PokemonPanel from '../components/editor/SlotEditor.jsx'

describe('invito dei modificatori', () => {
  it('sul telefono dice di toccare, sul desktop di passare sopra', () => {
    const h = renderToStaticMarkup(<ModificatoriTeam lato="attacco" nome="Team 1" valori={{}} onToggle={() => {}} />)
    expect(h).toContain(`<span class="max-[721px]:hidden">${i18n.t('modificatori.invito')}</span>`)
    expect(h).toContain('<span class="min-[721px]:hidden">Tap a modifier to read what it does.</span>')
  })
})

describe('barra dello slot', () => {
  it('importa ed esporta dicono di quale team sono', () => {
    for (const [team, n] of [['team1', 1], ['team2', 2]]) {
      const h = renderToStaticMarkup(<PokemonPanel team={team} index={0} />)
      expect(h).toContain(`aria-label="${i18n.t('editor.import_showdown')} (Team ${n})"`)
      expect(h).toContain(`aria-label="${i18n.t('editor.export_showdown')} (Team ${n})"`)
    }
  })
})
