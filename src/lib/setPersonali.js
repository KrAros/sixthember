// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

// Letti sia dal menù dei set (eager) sia dalla modale (lazy): stanno qui per non far dipendere l'una dall'altra.
// ── Costante localStorage ──────────────────────────────────────────────────
const LS_CUSTOM_SETS = 'sixth_ember_custom_sets'

// ── Helpers localStorage ───────────────────────────────────────────────────

export function loadCustomSets() {
  try {
    const raw = localStorage.getItem(LS_CUSTOM_SETS)
    return raw ? JSON.parse(raw) : {}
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
