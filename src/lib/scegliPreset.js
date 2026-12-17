// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/**
 * src/lib/scegliPreset.js
 *
 * Quale set risulta scelto, dato cio' che c'e' nello slot.
 *
 * Sta fuori da `PresetSelect.jsx` per due ragioni. La prima e' che quel file
 * esporta un componente, e mescolarci funzioni rompe il ricaricamento a caldo
 * di Vite — lo dice il lint, non una preferenza. La seconda e' che una
 * funzione pura si prova senza montare niente: `setIndistinguibili.test.js` la
 * chiama e basta, invece di ricostruire negozio, filtro e
 * `renderToString`.
 */

/**
 * ─── QUALE SET RISULTA SCELTO, QUANDO PIU' D'UNO COMBACIA ──────────────────
 *
 * Il confronto storico guardava strumento, abilita e natura, largo apposta; dal
 * 17/12/2026 vi si aggiungono gli SP (vedi sotto).
 *
 * Il prezzo e' che due set possono combaciare entrambi, e allora `find`
 * restituiva il primo: la tendina mostrava un'etichetta che mente su cosa c'e'
 * nello slot.
 *
 * Il caso vero e Archaludon, e c'era da mesi: «Rain / Screen» e «Rain Special
 * Attacker» hanno lo stesso strumento, la stessa abilita', la stessa natura e
 * perfino le stesse quattro mosse — cambiano solo negli SP. Scegliendo il
 * secondo si e' sempre visto il primo.
 *
 * `metaPresets.test.js` aveva previsto una collisione del genere, ma
 * attribuendola al futuro e a un'altra causa: piu' periodi di osservazione. La
 * risposta di allora fu rendere unica la CHIAVE dell'`<option>`, che risolve
 * l'irraggiungibilita' — i due set si possono entrambi scegliere — ma non la
 * RICERCA, che e' dove il difetto stava davvero.
 *
 * Quindi: si cercano i candidati (strumento, abilita', natura e, dal
 * 17/12/2026, SP) e, se ne restano piu' d'uno, si preferisce quello che
 * combacia anche nelle mosse. Nessuna corrispondenza nelle mosse -> il primo.
 * (Allora il raffinamento era sugli SP e sulle mosse: gli SP sono passati nel
 * filtro, restano le mosse a spareggio.)
 */
const stessiSP = (a, b) =>
  Array.isArray(a) && Array.isArray(b) && a.length === b.length &&
  a.every((v, i) => (v || 0) === (b[i] || 0))

const stesseMosse = (a, b) => {
  if (!Array.isArray(a) || !Array.isArray(b)) return false
  const pulisci = (m) => (m ? String(m).toLowerCase().replace(/-/g, ' ') : null)
  // L'ordine degli slot non conta: chi sposta Protect in fondo ha lo stesso
  // set, e deve continuare a vederlo riconosciuto.
  const x = a.map(pulisci).filter(Boolean).sort()
  const y = b.map(pulisci).filter(Boolean).sort()
  return x.length === y.length && x.every((m, i) => m === y[i])
}

/**
 * ─── GLI SP FANNO PARTE DEL SET (Simone, 17/12/2026) ───────────────────────
 *
 * Il confronto largo (solo strumento, abilità, natura) faceva dire alla
 * tendina il set di prima anche dopo un import con una spread diversa: stessa
 * terna, SP altri, etichetta che mente su cosa c'è nello slot. Ora gli SP
 * devono coincidere (un set senza SP vale zero, come lo applica la tendina);
 * le mosse no, perché chi le riordina o ne cambia una ha ancora quel set.
 */
const zeri = [0, 0, 0, 0, 0, 0]

export function scegliCorrispondente(presets, slot) {
  const candidati = presets.filter(p =>
    // Un set senza strumento ha `""` nei dati NCP e lo slot ha `null`: sono lo stesso «niente».
    (p.item || null) === (slot.item || null) &&
    p.ability === slot.ability &&
    p.nature?.toLowerCase() === slot.nature?.toLowerCase() &&
    stessiSP(p.sps ?? zeri, slot.sps ?? zeri)
  )
  if (candidati.length <= 1) return candidati[0]
  // Gli SP coincidono già (filtro sopra): a spareggio restano le mosse.
  return candidati.find(p => stesseMosse(p.moves, slot.moves)) ?? candidati[0]
}
