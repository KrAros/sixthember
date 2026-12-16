// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

// La finestra «Novità» si apre da sola una volta per versione, solo a chi ha già usato l'app.
export const CHIAVE_NOVITA = 'sixth_ember_novita_vista'

const haDati = () =>
  localStorage.getItem('lang') !== null ||
  localStorage.getItem('vgc-overwhelm-teams') !== null ||
  Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i))
    .some(k => k?.startsWith('sixth_ember_') && k !== CHIAVE_NOVITA)

// `linkInAttesa`: la domanda sul link condiviso viene prima, «Novità» aspetta l'apertura dopo.
export function daAprire(versione, linkInAttesa = false) {
  if (linkInAttesa) return false
  try {
    return localStorage.getItem(CHIAVE_NOVITA) !== versione && haDati()
  } catch {
    return false
  }
}

export function segnaVista(versione) {
  try {
    localStorage.setItem(CHIAVE_NOVITA, versione)
  } catch {
    // Spazio pieno o bloccato: al prossimo avvio si decide di nuovo.
  }
}
