// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/**
 * Formato `v2.` del link `?share=`: lo stesso oggetto minificato di prima
 * (`{ t1, t2, f }`), scritto come testo corto invece che come JSON in base64.
 * Sul link di 12 Pokémon: da 2437 a circa 1050 caratteri.
 *
 *   v2.<squadra 1>!<squadra 2>[!<campo>]
 *   slot      chiave,mosse,sp,natura,abilità,strumento[*campo:valore…]
 *   lista     elementi separati da «.»; spazi dei nomi → «_»
 *   uguale    «=n» al posto di uno slot identico allo slot n della squadra 1
 *
 * Qui si fa solo il trasporto: i valori letti passano poi, come prima, dalle
 * funzioni di controllo di `decodeTeamsFromURL`. I nomi dei dati non contengono
 * nessuno dei separatori (lo prova `linkCompatto.test.js`).
 *
 * VINCOLI per chi aggiunge un campo a `minify` o al campo di gioco: chiave di 1-3 lettere
 * minuscole, valore intero o testo senza `* ~ ! ,` (no booleani, no null, no oggetti oltre `af`).
 * Un campo che non li rispetta sparisce o cambia in silenzio nel link.
 */

export const PREFISSO = 'v2.'

const CHIAVE = /^[a-z]{1,3}$/ // chiavi minificate: tre lettere al massimo, così «__proto__» non entra mai
const BASE = ['k', 'm', 'sp', 'n', 'a', 'i']

const spazi = (t) => String(t).replace(/ /g, '_')
const valore = (t) => (/^-?\d+$/.test(t) ? Number(t) : t.replace(/_/g, ' '))
const coppie = (o, prefisso = '') => Object.entries(o).flatMap(([k, v]) =>
  (v && typeof v === 'object' && !Array.isArray(v)) ? coppie(v, `${prefisso}${k}.`) : [`${prefisso}${k}:${typeof v === 'string' ? spazi(v) : v}`])

function scriviSlot(s) {
  const nucleo = [
    s.k ?? '',
    Array.isArray(s.m) ? s.m.map(x => (x == null ? '' : spazi(x))).join('.') : '',
    Array.isArray(s.sp) ? s.sp.join('.') : '',
    s.n != null ? spazi(s.n) : '',
    s.a != null ? spazi(s.a) : '',
    s.i != null ? spazi(s.i) : '',
  ].join(',').replace(/,+$/, '')
  const resto = Object.fromEntries(Object.entries(s).filter(([k]) => !BASE.includes(k)))
  const extra = coppie(resto)
  return extra.length ? `${nucleo}*${extra.join('*')}` : nucleo
}

function leggiSlot(testo) {
  if (!testo) return {}
  const [nucleo, ...extra] = testo.split('*')
  const [k, m, sp, n, a, i] = nucleo.split(',')
  const s = {}
  if (k) s.k = k
  if (m) s.m = m.split('.').map(x => (x === '' ? null : x.replace(/_/g, ' ')))
  if (sp) s.sp = sp.split('.').map(Number)
  if (n) s.n = n.replace(/_/g, ' ')
  if (a) s.a = a.replace(/_/g, ' ')
  if (i) s.i = i.replace(/_/g, ' ')
  for (const parte of extra) {
    const due = parte.indexOf(':')
    if (due < 1) continue
    const chiave = parte.slice(0, due)
    const v = valore(parte.slice(due + 1))
    if (chiave.startsWith('af.')) {
      const sotto = chiave.slice(3)
      if (CHIAVE.test(sotto)) (s.af ??= {})[sotto] = v
    } else if (CHIAVE.test(chiave) && chiave !== 'af') s[chiave] = v
  }
  return s
}

/** @param {{t1: object[], t2: object[], f?: object}} data */
export function scriviCompatto({ t1, t2, f }) {
  const testiT1 = t1.map(scriviSlot)
  const testiT2 = t2.map(scriviSlot).map(t => {
    const i = testiT1.indexOf(t)
    return t && i >= 0 ? `=${i}` : t
  })
  const squadra = (testi) => testi.join('~').replace(/~+$/, '')
  let testo = `${PREFISSO}${squadra(testiT1)}!${squadra(testiT2)}`
  const campo = f ? coppie(f) : []
  if (campo.length) testo += `!${campo.join('*')}`
  return testo
}

/** Lancia un errore se il testo non è in formato `v2.`; il chiamante lo cattura. */
export function leggiCompatto(testo) {
  if (typeof testo !== 'string' || !testo.startsWith(PREFISSO)) throw new Error('non è un link v2')
  const [s1 = '', s2 = '', sf = ''] = testo.slice(PREFISSO.length).split('!')
  const t1 = s1.split('~').map(leggiSlot)
  const t2 = s2.split('~').map(t => {
    if (!t.startsWith('=')) return leggiSlot(t)
    const origine = t1[Number(t.slice(1))]
    return origine ? JSON.parse(JSON.stringify(origine)) : {}
  })
  const dati = { t1, t2 }
  if (sf) {
    const f = {}
    for (const parte of sf.split('*')) {
      const due = parte.indexOf(':')
      if (due > 0 && CHIAVE.test(parte.slice(0, due))) f[parte.slice(0, due)] = valore(parte.slice(due + 1))
    }
    dati.f = f
  }
  return dati
}
