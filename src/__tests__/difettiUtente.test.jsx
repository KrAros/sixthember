// @vitest-environment jsdom
// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

// Difetti trovati percorrendo i flussi (EEE): numeri sbagliati e squadre perse.
import { describe, it, expect, beforeAll, beforeEach, afterEach } from 'vitest'
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import i18n, { caricaLingua } from '../i18n.js'
import useCalcStore from '../store/useCalcStore'
import { PRESETS_BY_SLUG } from '../data/metaPresets.js'
import { parseShowdownPaste } from '../utils/showdownIO.js'
import AzioniTeam from '../components/editor/AzioniTeam.jsx'
import PresetSelect from '../components/editor/PresetSelect.jsx'
import PokemonPanel from '../components/editor/SlotEditor.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
beforeAll(() => caricaLingua('it'))

const VUOTO = Array(6).fill(null)
const stato = () => useCalcStore.getState()
const slot = () => stato().team1[0]
const t = (...a) => i18n.t(...a)

let radice, contenitore
const monta = (el) => {
  contenitore = document.createElement('div')
  document.body.appendChild(contenitore)
  radice = createRoot(contenitore)
  act(() => radice.render(el))
}
beforeEach(() => { localStorage.clear(); act(() => stato().setTeam('team1', VUOTO)) })
afterEach(() => { if (radice) act(() => radice.unmount()); contenitore?.remove(); radice = null })

const clic = (el) => act(() => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })) })
const bottone = (testo) => [...document.querySelectorAll('button')].find(b => b.textContent.trim() === testo)
const perNome = (nome) => document.querySelector(`button[aria-label="${nome}"]`)
const scrivi = (area, v) => act(() => {
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(area, v)
  area.dispatchEvent(new Event('input', { bubbles: true }))
})
const importaNomi = (testo) => {
  clic(perNome(`${t('ui.import')} Team 1`))
  clic(bottone(t('ui.import_tab_names')))
  scrivi(document.querySelector('textarea'), testo)
  clic(bottone(t('ui.import_names_do')))
}
const importaPaste = (testo) => {
  clic(perNome(`${t('ui.import')} Team 1`))
  scrivi(document.querySelector('textarea'), testo)
  clic([...document.querySelectorAll('button')].filter(b => b.textContent.trim() === t('ui.import')).at(-1))
}

describe('set personalizzato', () => {
  it('senza strumento né natura toglie quelli di prima', () => {
    localStorage.setItem('sixth_ember_custom_sets', JSON.stringify({
      garchomp: [{ id: '1', label: 'Nudo', nature: null, item: null, ability: 'rough-skin', sps: [0, 0, 0, 0, 0, 0], moves: [] }],
    }))
    act(() => {
      stato().setPokemon('team1', 0, 'garchomp')
      stato().setNature('team1', 0, 'jolly')
      stato().setItem('team1', 0, 'life orb')
    })
    monta(<PresetSelect team="team1" index={0} currentSlug="garchomp" currentSlot={slot()} apertoIniziale />)
    clic(document.querySelector('[role="option"][data-valore="custom:1"]'))
    expect(slot().item).toBeNull()
    expect(slot().nature).toBeNull()
  })

  it('«Set vuoto» lascia l\'abilità della specie', () => {
    act(() => stato().setPokemon('team1', 0, 'rotom-wash'))
    monta(<PresetSelect team="team1" index={0} currentSlug="rotom-wash" currentSlot={slot()} apertoIniziale />)
    clic(document.querySelector('[role="option"][data-valore="__blank__"]'))
    expect(slot().ability).toBe('levitate')
  })
})

describe('Solo nomi', () => {
  it('una specie senza set pronto ha comunque la sua abilità', () => {
    expect(PRESETS_BY_SLUG['rotom-wash']).toBeUndefined()
    monta(<AzioniTeam team="team1" />)
    importaNomi('Rotom-Wash')
    expect(slot().ability).toBe('levitate')
  })

  it('con nomi tutti sbagliati la squadra resta', () => {
    act(() => stato().setPokemon('team1', 0, 'garchomp'))
    monta(<AzioniTeam team="team1" />)
    importaNomi('Nonesiste, Altro')
    expect(slot().key).toBe('garchomp')
  })

  it('su una squadra piena chiede conferma, e solo allora sostituisce', () => {
    act(() => stato().setPokemon('team1', 0, 'garchomp'))
    monta(<AzioniTeam team="team1" />)
    importaNomi('Rotom-Wash')
    expect(slot().key).toBe('garchomp')
    clic(bottone(t('ui.import_overwrite_action')))
    expect(slot().key).toBe('rotom-wash')
  })
})

describe('import Showdown', () => {
  it('su una squadra piena chiede conferma, e Annulla non tocca nulla', () => {
    act(() => stato().setPokemon('team1', 0, 'garchomp'))
    monta(<AzioniTeam team="team1" />)
    importaPaste('Rotom-Wash\n- Thunderbolt')
    clic(bottone(t('ui.cancel', 'Annulla')))
    expect(slot().key).toBe('garchomp')
  })

  const DUE = ['Garchomp @ Life Orb\n- Earthquake', 'Rotom-Wash\n- Thunderbolt']
  it.each([
    ['riga con spazi', DUE.join('\n   \n')],
    ['senza riga vuota', DUE.join('\n')],
    ['senza riga vuota né strumento', 'Garchomp\n- Earthquake\nRotom-Wash\n- Thunderbolt'],
  ])('separa i Pokémon: %s', (_, paste) => {
    const { pokemon, warnings } = parseShowdownPaste(paste)
    expect(pokemon.map(p => p.key)).toEqual(['garchomp', 'rotom-wash'])
    expect(pokemon[1].moves[0]).toBe('thunderbolt')
    expect(warnings).toEqual([])
  })

  it('una riga di nota dopo le mosse non apre un Pokémon e non perde mosse', () => {
    const { pokemon, warnings } = parseShowdownPaste('Garchomp\n- Earthquake\nProtect\n- Outrage')
    expect(pokemon).toHaveLength(1)
    expect(pokemon[0].moves.slice(0, 2)).toEqual(['earthquake', 'outrage'])
    expect(warnings).toEqual([])
  })

  it('separa anche con le mosse senza spazio dopo il trattino', () => {
    const { pokemon } = parseShowdownPaste('Garchomp\n-Earthquake\nRotom-Wash\n-Thunderbolt')
    expect(pokemon.map(p => p.key)).toEqual(['garchomp', 'rotom-wash'])
  })

  it('le righe dopo le mosse che non sono un nome non aprono un Pokémon', () => {
    const { pokemon, warnings } = parseShowdownPaste('Garchomp\n- Earthquake\nJolly Nature\nAbility: Rough Skin\nShiny: Yes')
    expect(pokemon).toHaveLength(1)
    expect(warnings).toEqual([])
  })
})

describe('✕ accanto alla ricerca specie', () => {
  it('resta mentre il campo ha il focus, così Tab la raggiunge', () => {
    act(() => stato().setPokemon('team1', 0, 'garchomp'))
    monta(<PokemonPanel team="team1" index={0} />)
    act(() => document.querySelector('input[role="combobox"]').focus())
    expect(perNome(t('aria.clear_pokemon'))).not.toBeNull()
  })

  it('da tastiera (clic) chiede conferma invece di cancellare subito', () => {
    act(() => stato().setPokemon('team1', 0, 'garchomp'))
    monta(<PokemonPanel team="team1" index={0} />)
    clic(perNome(t('aria.clear_pokemon')))
    expect(slot().key).toBe('garchomp')
    expect(document.querySelector('[role="dialog"]')).not.toBeNull()
  })
})
