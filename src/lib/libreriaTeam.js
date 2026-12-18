// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

// La Libreria team in localStorage: la usano l'editor (eager) e la finestra (lazy).
import { mosseAttuali } from './mosseRinominate.js'

const LS_SAVED_TEAMS = 'sixth_ember_saved_teams'
export const MAX_SAVED_TEAMS = 20

export function loadSavedTeams() {
  try {
    const raw = localStorage.getItem(LS_SAVED_TEAMS)
    const squadre = raw ? JSON.parse(raw) : []
    return squadre.map(sq => ({ ...sq, slots: sq.slots?.map(s => s?.moves ? { ...s, moves: mosseAttuali(s.moves) } : s) }))
  } catch {
    return []
  }
}

/** `true` se scritto, `false` se il disco è pieno o bloccato: chi chiama lo dice all'utente. */
export function persistSavedTeams(teams) {
  try {
    localStorage.setItem(LS_SAVED_TEAMS, JSON.stringify(teams))
    return true
  } catch {
    return false
  }
}

/** Aggiunge una squadra: `{ squadre }` se salvata, `{ errore: chiaveI18n }` se no. */
export function salvaSquadra(slots, name) {
  const trimmed = name.trim()
  if (!trimmed) return { errore: 'ui.team_library_name_empty' }
  if (trimmed.length > 40) return { errore: 'ui.team_library_name_too_long' }
  const salvate = loadSavedTeams()
  if (salvate.some(s => s.name?.toLowerCase() === trimmed.toLowerCase())) return { errore: 'ui.team_library_name_taken' }
  if (salvate.length >= MAX_SAVED_TEAMS) return { errore: 'ui.team_library_limit' }
  const squadre = [...salvate, { id: Date.now().toString(), name: trimmed, slots, savedAt: new Date().toISOString() }]
  if (!persistSavedTeams(squadre)) return { errore: 'ui.storage_error' }
  return { squadre }
}
