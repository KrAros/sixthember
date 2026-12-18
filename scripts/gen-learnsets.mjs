// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/**
 * Le mosse imparabili per specie, da Pokémon Showdown (MIT).
 *
 *   npm run learnsets:gen      legge e scrive src/data/learnsets.json
 *   npm run learnsets:report   legge e stampa, senza scrivere
 *
 * A ogni regolamento: la base passa al commit nuovo, quella vecchia va in FONTI.
 * I file si leggono come TESTO, non si eseguono mai.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { leggiElenchi, risolvi, vocePropria, chiaviApp, elenchiCorti } from './learnsets-lib.mjs'

const RADICE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const SCRIVI = !process.argv.includes('--report')
const REPO = 'https://raw.githubusercontent.com/smogon/pokemon-showdown'

const IN_CORSO = 'M-D'
const fonte = (commit, mod = 'champions') => `${REPO}/${commit}/data/mods/${mod}/learnsets.ts`
const FONTI = {
  'M-D': fonte('362d3972f02ecc7a1cf69de7d4415e37754202df'),
  'M-C': fonte('d3de52a1'),
  'M-B': fonte('362d3972f02ecc7a1cf69de7d4415e37754202df', 'championsregmb'),
  'M-A': fonte('e3a67c97'),
}

/** Specie di roster per cui è accettato non avere un elenco. */
const SENZA_ELENCO = []
/** `{ slug: [slug da unire] }`, solo dopo il sì di Simone. */
// Le forme di Rotom in M-A hanno solo la mossa di forma: vi si unisce la base.
const ECCEZIONI = Object.fromEntries(
  ['heat', 'wash', 'frost', 'fan', 'mow'].map(f => [`rotom-${f}`, ['rotom']]))
/** Mosse che `moves.json` scrive in un altro modo (stessi refusi di gen-preset-ncp). */
const ALIAS_MOSSE = {
  floralhealing: 'floreal healing', visegrip: 'vice grip',
}

const dati = (f) => JSON.parse(fs.readFileSync(path.join(RADICE, 'src/data', f), 'utf8'))
const pokemon = dati('pokemon.json')
const moves = dati('moves.json')
const { nel_roster: inRoster, alias_fonte: alias } = dati('rosterChampions.json')
const opzioni = { roster: new Set(inRoster), alias, eccezioni: ECCEZIONI }

const voci = {}
for (const [reg, url] of Object.entries(FONTI)) {
  const risposta = await fetch(url)
  if (!risposta.ok) throw new Error(`risposta ${risposta.status} da ${url}: niente è stato scritto`)
  voci[reg] = leggiElenchi(await risposta.text())
}

const id = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const chiaveDi = new Map([
  ...Object.keys(moves).map(k => [id(k), k]), ...Object.entries(ALIAS_MOSSE),
])
const ignorate = new Set()
const elenco = (slug, v) => {
  const mosse = risolvi(slug, v, opzioni)
  return mosse && chiaviApp(mosse, chiaveDi, ignorate)
}

const base = {}
for (const slug of Object.keys(pokemon)) {
  const mosse = elenco(slug, voci[IN_CORSO])
  if (mosse) base[slug] = mosse
}
const reg = {}
for (const r of Object.keys(FONTI).filter(r => r !== IN_CORSO)) {
  // Una specie che il file vecchio non ha usa l'elenco in corso, anche come base di un'altra.
  const vecchie = new Map([...voci[IN_CORSO], ...voci[r]])
  reg[r] = {}
  for (const slug of Object.keys(pokemon)) {
    const mosse = elenco(slug, vecchie)
    if (mosse && mosse.join() !== base[slug]?.join()) reg[r][slug] = mosse
  }
}
const senzaElenco = inRoster.filter(s => !base[s])

// ─── RAPPORTO ───────────────────────────────────────────────────────────────
console.log('VOCI CON MOSSE  ' + Object.entries(voci).map(([r, v]) => `${r} ${v.size}`).join('  '))
console.log(`SPECIE CON ELENCO  ${Object.keys(base).length} di ${Object.keys(pokemon).length}; roster ${inRoster.length - senzaElenco.length} di ${inRoster.length}`)
console.log(`ROSTER SENZA ELENCO (${senzaElenco.length})  ${senzaElenco.join(' ') || '-'}`)
console.log(`MOSSE IGNORATE (${ignorate.size})  ${[...ignorate].join(' ') || '-'}`)

console.log('\nDIFFERENZE RISPETTO A ' + IN_CORSO + '  (+ solo nel reg vecchio, - manca nel reg vecchio)')
for (const [r, specie] of Object.entries(reg)) {
  console.log(`  ${r}: ${Object.keys(specie).length} specie`)
  for (const [slug, mosse] of Object.entries(specie)) {
    const ora = base[slug] ?? []
    const piu = mosse.filter(m => !ora.includes(m))
    const meno = ora.filter(m => !mosse.includes(m))
    console.log(`    ${slug} (${ora.length}→${mosse.length})`
      + (piu.length ? `  +[${piu.join(', ')}]` : '') + (meno.length ? `  -[${meno.join(', ')}]` : ''))
  }
}

const { META_PRESETS } = await import('../src/data/metaPresets.js')
const set = [...dati('presetNcp.json').presets, ...META_PRESETS]
const fuori = []
let nonControllati = 0
for (const s of set) {
  const lista = reg[s.reg]?.[s.slug] ?? base[s.slug]
  if (!lista) { nonControllati++; continue }
  for (const m of s.moves) {
    const k = moves[m] ? m : m.replace(/-/g, ' ')
    if (!lista.includes(k)) fuori.push(`${s.reg} ${s.slug} «${s.label}»: ${k}${moves[k] ? '' : ' (non in moves.json)'}`)
  }
}
console.log(`\nMOSSE DEI SET FUORI ELENCO (${fuori.length}; set letti ${set.length}, senza elenco ${nonControllati})`)
for (const f of fuori) console.log(`    ${f}`)

const conVoce = (s) => vocePropria(s, voci[IN_CORSO], alias)
const basePer = (slug) => {
  for (let s = slug; s.includes('-');) {
    s = s.replace(/-[^-]+$/, '')
    if (conVoce(s)) return s
  }
  return null
}
const ereditate = inRoster.filter(s => base[s] && !conVoce(s))
console.log(`\nROSTER SENZA VOCE PROPRIA, ELENCO EREDITATO (${ereditate.length})`)
console.log('    ' + ereditate.join(' '))
console.log('\nFORME DI ROSTER CON ELENCO PROPRIO, CONTRO LA BASE (mosse proprie/base; mancanti; in più)')
for (const slug of inRoster.filter(s => conVoce(s) && base[basePer(s)])) {
  const b = basePer(slug)
  const [a, z] = [base[slug], base[b]]
  if (a.join() === z.join()) continue
  console.log(`    ${slug}/${b}  ${a.length}/${z.length}  mancanti ${z.filter(m => !a.includes(m)).length}  in più ${a.filter(m => !z.includes(m)).length}`)
}

// ─── CONTROLLI ──────────────────────────────────────────────────────────────
const metal = (elencoReg) => elencoReg?.includes('metal burst')
const rotti = [
  voci[IN_CORSO].size < 270 && 'meno di 270 voci nella base',
  ...Object.keys(reg).filter(r => voci[r].size < 20).map(r => `meno di 20 voci in ${r}`),
  !metal(reg['M-B'].archaludon ?? base.archaludon) && 'archaludon senza metal burst in M-B',
  metal(base.archaludon) && 'archaludon con metal burst in base',
  ...elenchiCorti(base, opzioni.roster).map(s => `elenco corto in base: ${s}`),
  ...Object.entries(reg).flatMap(([r, e]) => elenchiCorti(e, opzioni.roster).map(s => `elenco corto in ${r}: ${s}`)),
  ...senzaElenco.filter(s => !SENZA_ELENCO.includes(s)).map(s => `${s} senza elenco`),
].filter(Boolean)
if (rotti.length) {
  console.error(`\nCONTROLLO FALLITO (${rotti.join('; ')}): niente è stato scritto`)
  process.exit(1)
}

if (SCRIVI) {
  fs.writeFileSync(path.join(RADICE, 'src/data/learnsets.json'), JSON.stringify({
    condizioni: {
      sondato: new Date().toISOString().slice(0, 10),
      fonti: FONTI,
      senza_elenco: senzaElenco,
      mosse_ignorate: [...ignorate].sort(),
    },
    base,
    reg,
  }) + '\n')
  console.log('\nscritto src/data/learnsets.json')
}
