import { describe, it, expect } from 'vitest'
import { calcEOT, contraccolpo, verdettoTurno } from '../lib/damage'
import { TYPES } from '../data/typeChart'
import movesData from '../data/moves.json'

const def = (extra = {}) => ({ key: 'garchomp', item: '', ability: '', status: '', ...extra })
const erba = (d, tipi = [TYPES.DRAGON], terreno = 'grassy') =>
  calcEOT(d, 183, '', tipi, 0, terreno).voci.find(v => v.chiave === 'grassy')?.hp

describe('Campo Erboso a fine turno', () => {
  it('cura 1/16 chi tocca terra', () => {
    expect(erba(def())).toBe(11)
  })
  it('non cura senza campo, né chi vola, levita o ha il Palloncino', () => {
    expect(erba(def(), [TYPES.DRAGON], null)).toBeUndefined()
    expect(erba(def(), [TYPES.FLYING])).toBeUndefined()
    expect(erba(def({ ability: 'levitate' }))).toBeUndefined()
    expect(erba(def({ item: 'air balloon' }))).toBeUndefined()
  })
  it('sposta il verdetto del primo turno', () => {
    // Sabbia e Campo Erboso si annullano: il tiro che manca 1 PS non basta più.
    const risultato = { rolls: [172], minDmg: 172, maxDmg: 172, defHP: 183 }
    const con = (terrain) => verdettoTurno(risultato,
      { atk: {}, def: def({ key: 'snorlax' }), move: 'tackle', weather: 'sand', terrain }).stato
    expect(con(null)).toBe('certo')
    expect(con('grassy')).toBe('no')
  })
})

describe('contraccolpo in PS', () => {
  const di = (mossa, abilita = '') =>
    contraccolpo(movesData[mossa], { abilita, rolls: [90, 99], psBersaglio: 200, psAttaccante: 160 })

  it('Wood Hammer 1/3 e Head Charge 1/4 del danno inflitto', () => {
    expect(di('wood hammer')).toMatchObject({ tipo: 'colpo', min: 30, max: 33 })
    expect(di('head charge')).toMatchObject({ tipo: 'colpo', min: 22, max: 24 })
  })
  it('il danno inflitto non supera i PS del bersaglio', () => {
    expect(contraccolpo(movesData['wood hammer'],
      { abilita: '', rolls: [90, 99], psBersaglio: 30, psAttaccante: 160 })).toMatchObject({ min: 10, max: 10 })
  })
  it('Struggle toglie 1/4 dei PS massimi, anche con Testa di Pietra', () => {
    expect(di('struggle', 'rock-head')).toMatchObject({ min: 40, max: 40 })
  })
  it('chi si ferisce solo se manca: metà PS, e Magicscudo lo toglie', () => {
    for (const m of ['jump kick', 'high jump kick', 'axe kick', 'supercell slam']) {
      expect(di(m, 'rock-head')).toMatchObject({ tipo: 'mancato', min: 80, max: 80 })
    }
    expect(di('high jump kick', 'magic-guard')).toBeNull()
  })
  it('Testa di Pietra toglie quello sul danno; le altre mosse non ne hanno', () => {
    expect(di('wood hammer', 'rock-head')).toBeNull()
    expect(di('tackle')).toBeNull()
  })
})
