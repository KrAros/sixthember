// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/**
 * I set del regolamento in corso, presi dal NCP VGC Damage Calculator (MIT).
 *
 *   node scripts/gen-preset-ncp.mjs            legge e scrive
 *   node scripts/gen-preset-ncp.mjs --report   legge e stampa
 *
 * A ogni regolamento: aggiornare REG e COMMIT, rigenerare, guardare gli scarti.
 * Il file si legge come TESTO, non si esegue mai. Un set che non torna con i
 * nostri listini si SCARTA e si elenca, non si aggiusta.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const REG = 'M-D'
const COMMIT = '53bf3b2'
const REPO = 'https://raw.githubusercontent.com/nerd-of-now/NCP-VGC-Damage-Calculator'

const RADICE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const dati = (f) => JSON.parse(fs.readFileSync(path.join(RADICE, 'src/data', f), 'utf8'))
const [pokemon, items, moves] = ['pokemon.json', 'items.json', 'moves.json'].map(dati)
const specie = new Set(dati('regChampionsSpecie.json').specie[REG])
const { NATURES } = await import('../src/data/natures.js')
const { ITEM_EFFECTS } = await import('../src/data/itemEffects.js')
// L'abilità predefinita di ogni specie in NCP: la usa il suo calcolatore quando il set non ne ha.
const { caricaNCP } = await import('./ncp/contesto.mjs')
const dexNCP = caricaNCP().pokedex

async function testo(url) {
  const r = await fetch(url)
  if (!r.ok) throw new Error(`risposta ${r.status} da ${url}: niente è stato scritto`)
  return r.text()
}
const sorgente = await testo(`${REPO}/${COMMIT}/script_res/setdex_ncp-g10.js`)
const licenza = await testo(`${REPO}/${COMMIT}/LICENSE`)

// È un letterale JS: via commenti, apici sulle chiavi e virgole finali → JSON.
const setdex = JSON.parse(sorgente.slice(sorgente.indexOf('{'))
  .replace(/^\s*\/\/.*$/gm, '')
  .replace(/^(\s*)'(.*)'(\s*:)/gm, (_, a, k, c) => a + JSON.stringify(k) + c)
  .replace(/;\s*$/, '')
  .replace(/,(\s*[}\]])/g, '$1'))

const slug = (s) => String(s).toLowerCase().replace(/[.’']/g, '').replace(/[ _]+/g, '-')
// Dove NCP chiama la stessa cosa in un altro modo.
const ALIAS_SPECIE = {
  Basculegion: 'basculegion-m', 'Gourgeist-Average': 'gourgeist', 'Maushold-Four': 'maushold',
  'Squawkabilly-Blue': 'squawkabilly', 'Squawkabilly-White': 'squawkabilly',
  'Squawkabilly-Yellow': 'squawkabilly', 'Tatsugiri-Curly': 'tatsugiri',
  'Tatsugiri-Droopy': 'tatsugiri', 'Tatsugiri-Stretchy': 'tatsugiri',
}
const ALIAS_MOSSE = {
  'strength sap': 'strenght sap', 'floral healing': 'floreal healing', 'vise grip': 'vice grip',
}
const id = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '')
const strumenti = new Map(Object.keys(items).map(k => [id(k), k]))
const chiaveMossa = (m) => {
  const n = m.toLowerCase()
  return [n, n.replace(/-/g, ' '), ALIAS_MOSSE[n]].find(k => moves[k])
}

function chiaveSpecie(nome) {
  if (ALIAS_SPECIE[nome]) return ALIAS_SPECIE[nome]
  const mega = nome.match(/^Mega (.+?)( [XYZ])?$/)
  return slug(mega ? `${mega[1]}-mega${mega[2] ?? ''}` : nome)
}

const presets = []
const scarti = []
const viste = new Set()
for (const [nome, sets] of Object.entries(setdex)) {
  for (const [label, s] of Object.entries(sets)) {
    let k = chiaveSpecie(nome)
    const item = s.item ? (strumenti.get(id(s.item)) ?? null) : ''
    let ability = slug(s.ability || dexNCP[nome]?.ab || pokemon[k]?.abilities[0] || '')
    // NCP mette i set Mega sotto la forma base, con la pietra: da noi stanno
    // sulla forma Mega, con la sua abilità.
    const mega = item && ITEM_EFFECTS[item]?.megaStone
    if (mega && mega.startsWith(`${k}-mega`)) {
      k = mega
      ability = pokemon[k].abilities[0]
    }
    const sps = ['hp', 'at', 'df', 'sa', 'sd', 'sp'].map(q => s.sps?.[q] ?? 0)
    const nomi = (s.moves ?? []).filter(Boolean)
    const mosse = nomi.map(chiaveMossa)
    const manca = !pokemon[k] ? `specie ${nome}`
      : !specie.has(k) ? `fuori da ${REG}: ${k}`
      : !NATURES.includes(String(s.nature).toLowerCase()) ? `natura ${s.nature}`
      : item === null ? `strumento ${s.item}`
      : !pokemon[k].abilities.includes(ability) ? `abilità ${s.ability} di ${k}`
      : mosse.includes(undefined) ? `mossa ${nomi[mosse.indexOf(undefined)]}`
      : viste.has(`${k}|${label.trim()}`) ? `doppione ${k}/${label}`
      : sps.reduce((a, b) => a + b, 0) > 66 || sps.some(v => v > 32) ? `SP ${k}/${label}`
      : null
    if (manca) { scarti.push(manca); continue }
    viste.add(`${k}|${label.trim()}`)
    presets.push({ slug: k, label: label.trim(), nature: s.nature, item, ability, sps, moves: mosse, reg: REG })
  }
}

console.log(`  set letti      ${presets.length + scarti.length}`)
console.log(`  tenuti         ${presets.length}  (${new Set(presets.map(p => p.slug)).size} specie)`)
console.log(`  scartati       ${scarti.length}`)
for (const s of scarti) console.log(`    ${s}`)
if (presets.length < 250) throw new Error('troppo pochi: il formato della fonte è cambiato, niente è stato scritto')

if (!process.argv.includes('--report')) {
  fs.writeFileSync(path.join(RADICE, 'src/data/presetNcp.json'), JSON.stringify({
    meta: {
      fonte: 'NCP VGC Damage Calculator — https://github.com/nerd-of-now/NCP-VGC-Damage-Calculator',
      commit: COMMIT,
      licenza,
    },
    presets,
  }) + '\n')
  console.log('\n  scritto src/data/presetNcp.json')
}
