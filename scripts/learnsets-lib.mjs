// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/** Lettura ed eredità degli elenchi di mosse di Pokémon Showdown (usata da gen-learnsets.mjs). */

// Copia di `formaMega.js`, che da Node non si importa; un test le confronta.
const MEGA = /-mega(-[xyz])?$/

// La Mega di Floette viene dal Fiore Eterno; la Meowsticite vale per entrambi i sessi.
const basiDi = (mega) =>
  mega === 'floette-mega' ? ['floette-eternal']
    : mega === 'meowstic-mega' ? ['meowstic', 'meowstic-f']
      : [mega.replace(MEGA, '')]

/** `idShowdown → [mosse]`. Il testo si legge, non si esegue. Le voci vuote non contano. */
export function leggiElenchi(testo) {
  const elenchi = new Map()
  let id = null
  for (const riga of testo.split('\n')) {
    const specie = riga.match(/^\t([a-z0-9]+): \{/)
    if (specie) { id = specie[1]; continue }
    const mossa = id && riga.match(/^\t\t\t([a-z0-9]+):/)
    if (!mossa) continue
    if (!elenchi.has(id)) elenchi.set(id, [])
    elenchi.get(id).push(mossa[1])
  }
  return elenchi
}

/** La voce della specie stessa, col nome della fonte o senza `-f`; `undefined` se non c'è. */
export function vocePropria(slug, voci, alias = {}) {
  const id = (s) => (alias[s] ?? s).replace(/[^a-z0-9]/g, '')
  return voci.get(id(slug)) ?? voci.get(id(slug.replace(/-f$/, '')))
}

/** Gli id delle mosse di una specie, ordinati; `null` = senza elenco. */
export function risolvi(slug, voci, opzioni) {
  const { roster, alias, eccezioni } = opzioni
  const unione = (slugs) => slugs.flatMap(s => risolvi(s, voci, opzioni) ?? [])

  let mosse = vocePropria(slug, voci, alias) ?? []
  if (!mosse.length && MEGA.test(slug)) mosse = unione(basiDi(slug))
  // Solo in roster: fuori, una regionale senza voce non deve ereditare dalla base.
  for (let s = slug; !mosse.length && roster.has(slug) && s.includes('-');) {
    s = s.replace(/-[^-]+$/, '')
    mosse = vocePropria(s, voci, alias) ?? []
  }
  mosse = [...new Set([...mosse, ...unione(eccezioni[slug] ?? [])])]
  return mosse.length ? mosse.sort() : null
}

/** Dagli id di Showdown alle chiavi di `moves.json`; `null` se non ne resta nessuna. */
export function chiaviApp(mosse, chiaveDi, ignorate) {
  const chiavi = mosse.flatMap(m => {
    const k = chiaveDi.get(m)
    if (!k) ignorate.add(m)
    return k ? [k] : []
  })
  return chiavi.length ? chiavi.sort() : null
}

/** Specie di roster con un elenco sospettosamente corto (dato parziale). Ditto ha solo Transform. */
export function elenchiCorti(elenchi, roster, minimo = 15) {
  return Object.entries(elenchi)
    .filter(([slug, mosse]) => roster.has(slug) && slug !== 'ditto' && mosse.length < minimo)
    .map(([slug, mosse]) => `${slug} (${mosse.length})`)
}
