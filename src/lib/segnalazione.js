// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/**
 * Testo e indirizzi di «Segnala un problema». Solo funzioni pure: la finestra
 * (`FinestraSegnala`) decide quando aprirli. Nessun segreto qui: sono indirizzi
 * pubblici (il footer li mostra comunque).
 */

export const EMAIL_SEGNALAZIONI = 'info@sixthember.com'
export const DISCORD_URL = 'https://discord.gg/geVYUp7Zkv'
export const GITHUB_REPO = 'https://github.com/KrAros/sixthember'

export const MAX_NOTA = 1000 // caratteri (non unità UTF-16: un'emoji conta uno)

// shortcut: 7000 caratteri di testo già codificato per indirizzo (GitHub e la posta hanno un tetto,
// non misurato: Outlook su Windows si dice intorno a 2000). Da misurare se arrivano segnalazioni tagliate.
export const MAX_CODIFICATO = 7000

const OGGETTO = 'Segnalazione — The Sixth Ember'

/**
 * Il messaggio: prima il contesto e il link della squadra, poi la nota. Se è troppo lungo
 * per un indirizzo si accorcia la nota, mai il link (un link tagliato non si apre più).
 */
export function componiSegnalazione({ nota, versione, reg, lingua, linkSquadra }) {
  const righe = [
    `Versione: ${versione}`,
    `Regolamento: ${reg}`,
    `Lingua: ${lingua}`,
  ]
  if (linkSquadra) righe.push(`Squadra: ${linkSquadra}`)
  const contesto = righe.join('\n')
  // Array.from: si taglia per caratteri interi, così un'emoji non si spezza (encodeURIComponent darebbe errore).
  let lettere = Array.from((nota ?? '').trim()).slice(0, MAX_NOTA)
  const componi = () => (lettere.length ? `${contesto}\n\n${lettere.join('')}` : contesto)
  while (lettere.length && encodeURIComponent(componi()).length > MAX_CODIFICATO) {
    lettere = lettere.slice(0, Math.floor(lettere.length * 0.9))
  }
  return componi()
}

/** Il modulo «calcolo sbagliato» di GitHub si precompila dall'indirizzo, per id di campo (`scenario` = il primo). */
export function urlGitHub(testo, titolo = OGGETTO) {
  const q = `template=wrong-calculation.yml&title=${encodeURIComponent(titolo)}&scenario=${encodeURIComponent(testo)}`
  return `${GITHUB_REPO}/issues/new?${q}`
}

export function urlEmail(testo) {
  return `mailto:${EMAIL_SEGNALAZIONI}?subject=${encodeURIComponent(OGGETTO)}&body=${encodeURIComponent(testo)}`
}
