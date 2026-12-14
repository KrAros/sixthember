// @vitest-environment jsdom
// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros
// GGG: i difetti medi e minori rimasti dall'ispezione EEE (M2, M4-M8, B1-B9, import).
import { describe, it, expect, afterEach, beforeEach, beforeAll } from 'vitest'
import { createRoot } from 'react-dom/client'
import { act } from 'react'
import { readFileSync } from 'node:fs'
import i18n, { caricaLingua } from '../i18n.js'
import itJson from '../locales/it.json'
import useCalcStore from '../store/useCalcStore'
import { parseShowdownPaste } from '../utils/showdownIO.js'
import { salvaSquadra } from '../lib/libreriaTeam.js'
import AzioniTeam from '../components/editor/AzioniTeam.jsx'
import TeamEditor from '../components/editor/index.jsx'
import DamageTable from '../components/DamageTable.jsx'
import Avviso from '../components/Avviso.jsx'
import { CustomSetModal } from '../components/editor/CustomSetModal.jsx'
import PresetSelect from '../components/editor/PresetSelect.jsx'
import { DuplicateModal } from '../components/editor/Modals.jsx'

globalThis.IS_REACT_ACT_ENVIRONMENT = true
beforeAll(async () => { await caricaLingua('it'); await i18n.changeLanguage('it') }, 30000)

let radice, contenitore
const monta = (el) => {
  contenitore = document.createElement('div')
  document.body.appendChild(contenitore)
  radice = createRoot(contenitore)
  act(() => radice.render(el))
}
beforeEach(() => {
  localStorage.clear()
  useCalcStore.setState({ team1: Array(6).fill(null), team2: Array(6).fill(null), avviso: '' })
})
afterEach(() => {
  if (radice) act(() => radice.unmount())
  radice = null
  document.body.innerHTML = ''
})

const $ = (s) => document.querySelector(s)
const bottoni = () => [...document.querySelectorAll('button')]
const bottone = (testo) => bottoni().find(b => b.textContent.trim() === testo || b.getAttribute('aria-label') === testo)
const clic = (el) => act(() => { el.dispatchEvent(new MouseEvent('click', { bubbles: true })) })
const scrivi = (el, v) => act(() => {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v)
  el.dispatchEvent(new Event('input', { bubbles: true }))
})
const esc = (el) => act(() => { el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) })
const slot = (key, extra = {}) => ({
  key, moves: [null, null, null, null], sps: [0, 0, 0, 0, 0, 0], nature: null,
  ability: null, item: null, abilityFlags: {}, ...extra,
})
const squadra = (...s) => Array.from({ length: 6 }, (_, i) => s[i] ?? null)
const t1 = () => useCalcStore.getState().team1

describe('import Showdown', () => {
  it('soprannome e genere: «Bruno (Garchomp) (M)» è Garchomp', () => {
    const r = parseShowdownPaste('Bruno (Garchomp) (M) @ Leftovers\n- Earthquake')
    expect(r.pokemon[0]?.key).toBe('garchomp')
    expect(parseShowdownPaste('Lia (Basculegion) (F)').pokemon[0]?.key).toBe('basculegion-f')
    expect(parseShowdownPaste('Basculegion (M)').pokemon[0]?.key).toBe('basculegion-m')
  })
  it('le intestazioni === del teambuilder non occupano un posto', () => {
    const sei = ['Garchomp', 'Incineroar', 'Sneasler', 'Gholdengo', 'Kingambit', 'Pelipper']
    const r = parseShowdownPaste(`=== [gen9vgc] cartella/Squadra ===\n\n${sei.join('\n\n')}`)
    expect(r.pokemon.map(p => p.key)).toEqual(sei.map(s => s.toLowerCase()))
    expect(r.warnings).toEqual([])
  })
  it('gli avvisi sono in italiano, e una riga natura storpiata si segnala', () => {
    const w = parseShowdownPaste('Garchomp @ Boh\nBrave Naturee\nQuiet Naturx Nature\n\nPippo').warnings.join('\n')
    expect(w).not.toMatch(/not found|skipped|not recognized|item /)
    expect(w).toContain('Brave Naturee')
    expect(w).toContain('Boh')
    expect(w).toContain('Pippo')
  })
})

describe('Solo nomi', () => {
  it('capisce le grafie di Showdown, «;» e «|», e mostra il nome e non lo slug', () => {
    monta(<AzioniTeam team="team1" />)
    clic(bottone('Importa Team 1'))
    clic(bottone(i18n.t('ui.import_tab_names')))
    scrivi($('textarea'), 'Mega Charizard Y; Alolan Raichu | Flutter Mane')
    clic(bottone(i18n.t('ui.import_names_do')))
    expect(t1().slice(0, 3).map(s => s?.key)).toEqual(['charizard-mega-y', 'raichu-alola', 'flutter-mane'])
    expect(contenitore.textContent).not.toContain('raichu-alola —')
  })
})

describe('matrice', () => {
  it('il nome accessibile della cella è in italiano e senza slug', () => {
    useCalcStore.setState({
      team1: squadra(slot('flutter-mane', { moves: ['moonblast', null, null, null] })),
      team2: squadra(slot('garchomp', { moves: ['earthquake', null, null, null] })),
    })
    monta(<DamageTable />)
    const nomi = [...document.querySelectorAll('[role="button"][aria-label]')].map(e => e.getAttribute('aria-label')).join('\n')
    expect(nomi).toContain('Flutter Mane')
    expect(nomi).not.toMatch(/flutter-mane| uses |damage|no move/)
  })
})

describe('editor', () => {
  const conGarchomp = (extra) => {
    useCalcStore.setState({ team1: squadra(slot('garchomp', extra), slot('flutter-mane')) })
    monta(<><TeamEditor team="team1" /><Avviso /></>)
  }

  const campoSp = (i) => [...document.querySelectorAll('input[type="number"]')]
    .filter(e => e.getAttribute('aria-label')?.startsWith('SP '))[i]
  it('SP oltre il residuo: si ferma al massimo e lo dice', () => {
    conGarchomp({ sps: [20, 32, 0, 0, 0, 0] })
    scrivi(campoSp(5), '32')
    expect(t1()[0].sps[5]).toBe(14)
    expect(useCalcStore.getState().avviso).toContain('66')
  })
  it('oltre 66 (import) si può sempre scendere', () => {
    conGarchomp({ sps: [32, 32, 7, 0, 0, 0] })
    scrivi(campoSp(0), '31')
    expect(t1()[0].sps[0]).toBe(31)
  })
  it('il chip della mossa ha il nome intero nel title', () => {
    conGarchomp({ moves: ['flamethrower', null, null, null] })
    expect(bottoni().some(b => b.title === i18n.t('moves.flamethrower'))).toBe(true)
  })
  it('cambiando slot il pannello d’import si chiude', async () => {
    conGarchomp()
    clic(bottoni().find(b => b.getAttribute('aria-label') === `${i18n.t('editor.import_showdown')} (Team 1)`))
    for (let i = 0; i < 100 && !$('textarea'); i++) await act(() => new Promise(r => setTimeout(r, 20)))
    expect($('textarea')).not.toBeNull()
    clic(bottoni().find(b => b.title === 'Flutter Mane'))
    expect($('textarea')).toBeNull()
  })
  it('dopo «Elimina» il focus non finisce sul body', async () => {
    conGarchomp()
    const elimina = bottone(i18n.t('editor.delete_pokemon'))
    act(() => elimina.focus())
    clic(elimina)
    clic(bottone(i18n.t('editor.delete_named', { name: 'Garchomp' })))
    await act(() => new Promise(r => setTimeout(r, 50)))
    expect(document.activeElement).not.toBe(document.body)
  })
  it('dopo «Svuota» squadra il focus non finisce sul body', async () => {
    useCalcStore.setState({ team1: squadra(slot('garchomp')) })
    monta(<AzioniTeam team="team1" />)
    const svuota = bottone(i18n.t('ui.clear_named', { n: 1 }))
    act(() => svuota.focus())
    clic(svuota)
    clic([...document.querySelectorAll('[role="dialog"] button')].at(-1))
    await act(() => new Promise(r => setTimeout(r, 50)))
    expect(document.activeElement).toBe(bottone('Importa Team 1'))
  })
  it('la ricerca specie senza risultati lo dice', () => {
    conGarchomp()
    const campo = $('input[role="combobox"]')
    act(() => campo.focus())
    scrivi(campo, 'zzzz')
    expect(contenitore.textContent).toContain(i18n.t('ui.search_no_results'))
  })
  it('«Duplica» a squadra piena: nomi interi ed Esc chiude', () => {
    useCalcStore.setState({ team1: Array(6).fill(0).map((_, i) => slot(i ? 'flutter-mane' : 'garchomp')) })
    let chiuso = 0
    monta(<DuplicateModal team="team1" sourceIndex={0} onClose={() => chiuso++} />)
    expect(contenitore.textContent).toContain('Flutter Mane')
    expect(document.activeElement).not.toBe(document.body)
    esc(document.activeElement)
    expect(chiuso).toBe(1)
  })
})

describe('set', () => {
  const rendiSet = (s) => {
    useCalcStore.setState({ team1: squadra(s) })
    const Vivo = () => {
      const p = useCalcStore(x => x.team1[0])
      return <PresetSelect team="team1" index={0} currentSlug={p.key} currentSlot={p} />
    }
    monta(<Vivo />)
  }
  const apri = () => clic($('button[aria-haspopup]'))
  const voci = () => [...document.querySelectorAll('[role="option"]')]
  const meta = () => voci()[1]

  it('«Set vuoto» chiede conferma prima di cancellare', () => {
    rendiSet(slot('garchomp', { moves: ['earthquake', null, null, null] }))
    apri()
    clic(voci()[0])
    expect(t1()[0].moves[0]).toBe('earthquake')
    clic(bottone(i18n.t('ui.blank_set_action')))
    expect(t1()[0].moves[0]).toBeNull()
  })
  it('su uno slot già vuoto non chiede niente', () => {
    rendiSet(slot('garchomp'))
    apri()
    clic(voci()[0])
    expect(bottone(i18n.t('ui.blank_set_action'))).toBeUndefined()
  })
  it('cambiata la natura a mano, il chip non dice più il set di prima', () => {
    rendiSet(slot('garchomp'))
    apri()
    const nome = meta().querySelector('.font-medium').textContent
    clic(meta())
    expect($('[data-valore-chip]').textContent).toBe(nome)
    act(() => useCalcStore.getState().setNature('team1', 0, t1()[0].nature === 'bold' ? 'calm' : 'bold'))
    expect($('[data-valore-chip]').textContent).not.toBe(nome)
  })
  it('un set personale senza abilità né strumento resta nel chip appena applicato', () => {
    localStorage.setItem('sixth_ember_custom_sets', JSON.stringify({ garchomp: [{ id: '1', label: 'vecchio', nature: 'bold', sps: [0, 0, 0, 0, 0, 0] }] }))
    rendiSet(slot('garchomp', { ability: 'rough-skin' }))
    apri()
    clic(voci().at(-1))
    expect($('[data-valore-chip]').textContent).toBe('★\u00a0vecchio')
  })
  it('menu in italiano: «Selezionato», «★ Personali», niente Title Case', () => {
    localStorage.setItem('sixth_ember_custom_sets', JSON.stringify({ garchomp: [{ id: '1', label: 'mio set', sps: [0, 0, 0, 0, 0, 0] }] }))
    rendiSet(slot('garchomp'))
    apri()
    expect(document.body.textContent).toContain(i18n.t('editor.selected_m'))
    expect(document.body.textContent).toContain('★ Personali')
    expect(voci()[0].querySelector('.font-medium').className).not.toContain('capitalize')
  })
  it('nome del set: tetto a 40 caratteri e niente doppioni', () => {
    monta(<CustomSetModal slug="garchomp" currentSlot={slot('garchomp')} onClose={() => {}} onChanged={() => {}} />)
    expect($('#nome-set').maxLength).toBe(40)
    for (const n of ['Mio', 'mio ']) {
      scrivi($('#nome-set'), n)
      clic(bottone(i18n.t('ui.custom_set_save')))
    }
    expect(JSON.parse(localStorage.getItem('sixth_ember_custom_sets')).garchomp).toHaveLength(1)
    expect(document.body.textContent).toContain(i18n.t('ui.custom_set_name_taken'))
  })
  it('due squadre salvate non possono avere lo stesso nome', () => {
    expect(salvaSquadra(squadra(slot('garchomp')), 'Pioggia').errore).toBeUndefined()
    expect(salvaSquadra(squadra(slot('garchomp')), ' pioggia ').errore).toBe('ui.team_library_name_taken')
  })
})

describe('avvisi e testi', () => {
  it('un avviso senza spazi va a capo invece di sbordare', () => {
    useCalcStore.setState({ avviso: 'x'.repeat(80) })
    monta(<Avviso />)
    expect($('[role="status"] span').className).toContain('wrap-anywhere')
  })
  it('in italiano i punti salute sono PS, e «garantito» segue il KO', () => {
    const ui = { ...itJson.ui, import_paste_single: undefined }
    expect(JSON.stringify({ ...itJson, ui })).not.toMatch(/\bHP\b/)
    expect(readFileSync('src/components/ReportPanel.jsx', 'utf8')).not.toMatch(/ HP[<`]| HP \//)
    expect(i18n.t('eot.hko_garantito', { n: 2 })).toBe('2HKO garantito')
    expect(i18n.t('eot.guaranteed_ko', { ko: 'KO' })).toBe('KO garantito')
  })
})
