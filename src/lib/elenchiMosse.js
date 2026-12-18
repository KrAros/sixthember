// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/**
 * Quali mosse una specie può imparare in un regolamento.
 * Importa il JSON: va caricato solo a richiesta, mai dal bundle iniziale.
 */
import dati from '../data/learnsets.json'
import { mossaAttuale } from './mosseRinominate.js'

/** `reg` porta solo le specie diverse da `base`; reg ignota (anche 'tutte') → base. */
export function elencoDi(slug, reg) {
  const mosse = dati.reg[reg]?.[slug] ?? dati.base[slug]
  return mosse ? new Set(mosse) : null
}

/** Svuota i posti con mosse non imparabili. Se non cambia niente torna lo stesso array. */
export function filtraTeam(slots, reg) {
  const tolte = []
  const nuovi = slots.map((slot) => {
    const elenco = slot?.key ? elencoDi(slot.key, reg) : null
    if (!elenco || !slot.moves.some(m => m && !elenco.has(mossaAttuale(m)))) return slot
    const moves = slot.moves.map((mossa) => {
      if (!mossa || elenco.has(mossaAttuale(mossa))) return mossa
      tolte.push({ slug: slot.key, mossa })
      return null
    })
    return { ...slot, moves }
  })
  return { slots: tolte.length ? nuovi : slots, tolte }
}
