// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/** Ciò che il chip della mossa e la finestra di scelta hanno in comune. */
// Nessun import di i18n.js qui: la finestra è un chunk a parte, e trascinarlo spezzava il bundle d'ingresso.

/**
 * ─── LA RICERCA BIDIREZIONALE SENZA L'IMPORT DIRETTO ───────────────────────
 * Questo file importava `it.json` per conto suo, ed era il motivo per cui il
 * locale italiano non poteva uscire dal bundle: anche togliendolo da
 * `i18n.js` sarebbe rientrato da qui.
 *
 * Ora le traduzioni si chiedono a i18next, che tiene in memoria i pacchetti
 * **caricati**. Per un utente italiano sono due — `en` (fallback, sempre nel
 * bundle) e `it` — quindi cercare "terremoto" o "earthquake" funziona
 * entrambe le volte, come prima. Per un utente inglese c'è solo `en`: la
 * ricerca in italiano non è disponibile, il che è coerente con un'interfaccia
 * che è tutta in inglese.
 *
 * Non si usa `t()` in un ciclo: sarebbero ottocento chiamate per battuta.
 * `getResourceBundle` restituisce l'oggetto e il confronto avviene su quello.
 */
function nomiTradotti(sezione, i18n) {
  const nomi = []
  for (const lingua of i18n.languages || []) {
    const pacchetto = i18n.getResourceBundle(lingua, 'translation')
    if (pacchetto?.[sezione]) nomi.push(pacchetto[sezione])
  }
  return nomi
}

/** true se `chiave` corrisponde alla query in inglese o in una lingua caricata. */
export function corrisponde(chiave, query, sezione, i18n) {
  if (chiave.toLowerCase().includes(query)) return true
  for (const nomi of nomiTradotti(sezione, i18n)) {
    const tradotto = nomi[chiave]
    if (tradotto && tradotto.toLowerCase().includes(query)) return true
  }
  return false
}

// Fisico arancio, speciale viola, stato grigio (come nel mockup del popup mosse).
// Flag mostrati come badge nella scheda (prioritaria ed effetto secondario no: la priorità ha il suo riquadro).
export const FLAG_MOSSA = ['contact', 'dance', 'sound', 'bullet', 'pulse', 'punch', 'slicing', 'vento', 'bite', 'spread', 'colpi', 'rinculo', 'koSecco', 'potenzaCrescente', 'useDefAsStat']
export const COLORE_CATEGORIA = ['border-orange-400/50 bg-orange-400/15 text-orange-300', 'border-violet-400/50 bg-violet-400/15 text-violet-300', 'border-gray-400/50 bg-gray-400/15 text-gray-300']

export const segniMossa = (d) => FLAG_MOSSA.filter(k => d[k] || (k === 'rinculo' && d.recoil))

// Precisione assente = 100% (gen-effetti-mosse); oltre 100 = non può mancare.
export const precisione = (d) => (d.accuracy ?? 100) > 100 ? '—' : `${d.accuracy ?? 100}%`
