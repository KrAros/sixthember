// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 KrAros

// Sta da sola perché la build ne copia il testo in index.html
// (scripts/anticipa-catalogo.mjs): non deve usare niente di esterno.
export function linguaSalvata() {
  try {
    return localStorage.getItem('lang') || 'en'
  } catch {
    return 'en'
  }
}
