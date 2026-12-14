// SPDX-License-Identifier: LicenseRef-Proprietary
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
