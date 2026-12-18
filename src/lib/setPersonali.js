// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

// Letti sia dal menù dei set (eager) sia dalla modale (lazy): stanno qui per non far dipendere l'una dall'altra.
import { mosseAttuali } from './mosseRinominate.js'

// ── Costante localStorage ──────────────────────────────────────────────────
const LS_CUSTOM_SETS = 'sixth_ember_custom_sets'

// ── Helpers localStorage ───────────────────────────────────────────────────

export function loadCustomSets() {
  try {
    const raw = localStorage.getItem(LS_CUSTOM_SETS)
    const tutti = raw ? JSON.parse(raw) : {}
    for (const set of Object.values(tutti).flat()) if (set?.moves) set.moves = mosseAttuali(set.moves)
    return tutti
  } catch { return {} }
}

/** `true` se scritto, `false` se il disco è pieno o bloccato: chi chiama lo dice all'utente. */
export function saveCustomSets(all) {
  try {
    localStorage.setItem(LS_CUSTOM_SETS, JSON.stringify(all))
    return true
  } catch {
    return false
  }
}
