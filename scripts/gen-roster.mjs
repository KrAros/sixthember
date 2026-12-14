// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/**
 * ─── QUALI SPECIE ESISTONO IN POKÉMON CHAMPIONS ─────────────────────────────
 *
 *   npm run roster:gen      legge la fonte e scrive
 *   npm run roster:report   legge e stampa, senza scrivere
 *
 * La fonte è Pokémon Showdown (MIT), `data/mods/champions/formats-data.ts`:
 * viene aggiornata col regolamento. Fino a KKK si sondava un registro di build
 * pagina per pagina, e a dicembre aveva 82 falsi negativi.
 *
 * Il file si legge come TESTO, non si esegue mai.
 *
 * Il risultato ordina la ricerca e NON nasconde niente: è una fonte sola.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const RADICE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const SCRIVI = !process.argv.includes('--report')
const USCITA = path.join(RADICE, 'src/data/rosterChampions.json')
const FONTE = 'https://raw.githubusercontent.com/smogon/pokemon-showdown/master/data/mods/champions/formats-data.ts'

const pokemon = JSON.parse(fs.readFileSync(path.join(RADICE, 'src/data/pokemon.json'), 'utf8'))

/** Dove la fonte chiama la stessa specie in un altro modo: nostra chiave → sua. */
const ALIAS_FONTE = {
  'basculegion-m':   'basculegion',
  'lycanroc-midday': 'lycanroc',
  'meowstic-mega':   'meowsticmmega',
  'tatsugiri-mega':  'tatsugiricurlymega',
}

/** Se uno di questi non torna, il lettore o la fonte sono cambiati: non si scrive. */
const CONTROLLO = {
  dentro: ['garchomp', 'charizard-mega-y', 'kecleon'],
  fuori: ['flutter-mane', 'iron-hands'],
}

const risposta = await fetch(FONTE)
if (!risposta.ok) throw new Error(`risposta ${risposta.status} da ${FONTE}: niente è stato scritto`)
const testo = await risposta.text()

const voci = new Map()
// Una voce vuota è `x: {\n\t},`: il corpo deve poter essere lungo zero.
for (const [, id, corpo] of testo.matchAll(/^\t([a-z0-9]+): \{([\s\S]*?)\n\t\},$/gm)) {
  voci.set(id, corpo)
}

const inGioco = (corpo) => corpo !== undefined
  && !/isNonstandard: "/.test(corpo) && !/tier: "Illegal"/.test(corpo)
const idDi = (chiave) => (ALIAS_FONTE[chiave] ?? chiave).replace(/[^a-z0-9]/g, '')
// Le forme di genere che la fonte non elenca a parte seguono la base.
const voceDi = (chiave) => voci.get(idDi(chiave)) ?? voci.get(idDi(chiave.replace(/-f$/, '')))

const dentro = Object.keys(pokemon).filter(k => inGioco(voceDi(k))).sort()
const insieme = new Set(dentro)
const rotti = [
  ...CONTROLLO.dentro.filter(k => !insieme.has(k)),
  ...CONTROLLO.fuori.filter(k => insieme.has(k)),
]
if (rotti.length || dentro.length < 300) {
  console.error(`CONTROLLO FALLITO (${rotti.join(' ')}), ${dentro.length} specie: niente è stato scritto`)
  process.exit(1)
}

console.log(`  voci nella fonte   ${voci.size}`)
console.log(`  nel roster         ${dentro.length} di ${Object.keys(pokemon).length}`)

if (SCRIVI) {
  fs.writeFileSync(USCITA, JSON.stringify({
    condizioni: {
      sondato: new Date().toISOString().slice(0, 10),
      fonte: FONTE,
      metodo: 'voce presente, senza isNonstandard e non "Illegal"',
      nota: 'UNA FONTE SOLA: il registro ordina la ricerca, non nasconde.',
      controllo: CONTROLLO,
      specie_sondate: Object.keys(pokemon).length,
    },
    alias_fonte: ALIAS_FONTE,
    nel_roster: dentro,
    non_decise: [],
  }, null, 1) + '\n')
  console.log('\n  scritto src/data/rosterChampions.json')
}
