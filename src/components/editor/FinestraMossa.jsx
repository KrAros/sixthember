// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/** La finestra di scelta della mossa (mockup/mosse-popup.html). Chunk a richiesta. */
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import useCalcStore from '../../store/useCalcStore'
import useReg from '../../store/useReg.js'
import { elencoDi } from '../../lib/elenchiMosse.js'
import { nomeCompleto } from '../../utils/nomiPokemon.js'
import movesData from '../../data/moves.json'
import { TYPE_NAMES, TYPE_COLORS } from '../../data/typeChart.js'
import { tipoDaAbilita, tipoPallaClima } from '../../lib/rules.js'
import { normalizeAbilityKey } from '../../data/abilityEffects.js'
import { indiceFrecce } from '../../lib/popupTastiera.js'
import FinestraModale from '../FinestraModale.jsx'
import BadgeTipo from './BadgeTipo.jsx'
import { IconaCategoria } from './iconeChip.jsx'
import { COLORE_CATEGORIA, corrisponde, precisione, segniMossa } from './mossaComune.js'

// Più alta è |priorità|, più acceso il fondo; il segno dice il verso anche senza colore.
const PRIORITA_SU = ['#0d3320', '#11472a', '#145a32', '#17703b', '#198044']
const PRIORITA_GIU = ['#3b0d0d', '#511010', '#671414', '#7f1d1d', '#991b1b', '#b91c1c', '#d12424']

// Tabella o scheda si decide in rem: col carattere grande le colonne crescono, e la tabella vuole più spazio.
// Le colonne sono larghe quanto il contenuto più lungo (subgrid: intestazioni e righe le condividono).
const TABELLA = 'min-[52rem]:grid min-[52rem]:grid-cols-[repeat(5,max-content)_minmax(min-content,1fr)] min-[52rem]:content-start min-[52rem]:gap-x-7'
const RIGA = 'min-[52rem]:col-span-full min-[52rem]:grid min-[52rem]:grid-cols-subgrid min-[52rem]:gap-x-7'
const PILLOLA = 'inline-flex min-h-9 max-[721px]:min-h-11 items-center gap-1 rounded-full border px-3 text-xs [&>svg]:size-3.5'

export default function FinestraMossa({ slug, value, posto, ability, onScegli, onChiudi, piede }) {
  const { t, i18n } = useTranslation()
  const meteo = useCalcStore(s => s.weather)
  const reg = useReg(s => s.reg)
  const elenco = elencoDi(slug, reg)
  const titolo = `${posto} · ${nomeCompleto(slug)}`
  const [query, setQuery] = useState('')
  const [categoria, setCategoria] = useState(null)
  const [tipo, setTipo] = useState('')
  const [attivo, setAttivo] = useState(null)
  const lista = useRef(null)
  const campo = useRef(null)
  // Sul telefono il focus sulla ricerca aprirebbe la tastiera sopra l'elenco: va sulla ✕.
  const stretto = window.matchMedia?.('(max-width: 720px)').matches

  // La mossa già scelta si porta in vista all'apertura.
  useEffect(() => { lista.current?.querySelector('[aria-selected="true"]')?.scrollIntoView?.({ block: 'center' }) }, [])

  const tipoDi = (m) => {
    const base = tipoPallaClima(m, meteo, ability) ?? movesData[m].type
    return tipoDaAbilita(normalizeAbilityKey(ability || ''), m, base, movesData[m].sound === true).tipo
  }
  const nomeTipo = (n) => t(`types.${TYPE_NAMES[n]}`, { defaultValue: TYPE_NAMES[n] })
  const tutte = [...elenco].filter(m => movesData[m])
    .map(m => ({ m, d: movesData[m], tipo: tipoDi(m), nome: t(`moves.${m}`, { defaultValue: m.replace(/-/g, ' ') }) }))
    .sort((a, b) => a.nome.localeCompare(b.nome, i18n.language))
  const tipi = [...new Set(tutte.map(v => v.tipo))].sort((a, b) => nomeTipo(a).localeCompare(nomeTipo(b), i18n.language))
  const q = query.trim().toLowerCase()
  const voci = tutte.filter(v => (categoria === null || v.d.category === categoria)
    && (tipo === '' || v.tipo === Number(tipo))
    && corrisponde(v.m, q, 'moves', i18n))

  // Una sola riga è tappa di Tab: l'ultima col focus, altrimenti la scelta, altrimenti la prima.
  const inElenco = (m) => voci.some(v => v.m === m)
  const tappa = [attivo, value].find(inElenco) ?? voci[0]?.m

  const scegli = (m) => { if (m !== value) onScegli(m); onChiudi() }

  // Frecce: dalla ricerca si scende nell'elenco, poi di riga in riga.
  const sulleFrecce = (e) => {
    // Solo dalle righe (e ↓ dalla ricerca): ✕, pillole e «Svuota» tengono il focus.
    const daRicerca = e.target === campo.current
    if (daRicerca ? e.key !== 'ArrowDown' : e.target.getAttribute('role') !== 'option') return
    const righe = [...lista.current.querySelectorAll('[role="option"]')]
    const qui = righe.indexOf(e.target)
    if (e.key === 'ArrowUp' && qui === 0) { e.preventDefault(); campo.current.focus(); return }
    const i = indiceFrecce(e.key, qui, righe.length)
    if (i !== null) { e.preventDefault(); righe[i].focus() }
  }

  return createPortal(
    // Il portale fa risalire gli eventi ai genitori React: i tasti si fermano qui.
    <div onKeyDown={e => e.stopPropagation()}>
      <FinestraModale nome={titolo} onChiudi={onChiudi}
        larghezza="max-w-[62rem] min-[721px]:h-[80vh] max-[721px]:mx-0 max-[721px]:self-end max-[721px]:h-[90dvh] max-[721px]:max-h-[90dvh] max-[721px]:rounded-b-none">
        <div onKeyDown={sulleFrecce} className="flex min-h-0 flex-1 flex-col p-3 text-sm text-gray-200">
          <h2 className="flex items-center justify-between gap-2 px-1 font-semibold">
            {titolo}
            <button type="button" aria-label={t('ui.close')} onClick={onChiudi} className="grid size-11 shrink-0 place-items-center rounded-lg text-gray-400 hover:text-white">✕</button>
          </h2>
          <input
            ref={campo}
            data-autofocus={stretto ? undefined : true}
            className="h-10 max-[721px]:h-11 w-full shrink-0 rounded-lg border border-gray-600 bg-gray-700 px-2.5 max-[721px]:text-base outline-none! placeholder:text-gray-400 focus:border-brace"
            aria-label={t('aria.search_move')}
            placeholder={t('aria.search_move')}
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          <div className="flex flex-wrap gap-1.5 py-2.5">
            {[null, 0, 1, 2].map(c => (
              <button key={String(c)} type="button" aria-pressed={categoria === c} onClick={() => setCategoria(c)}
                className={`${PILLOLA} ${categoria === c ? 'border-brace text-brace' : 'border-gray-600 hover:bg-gray-800'}`}>
                {c !== null && <IconaCategoria categoria={c} />}{t(c === null ? 'editor.filter_all' : `editor.filter_${c}`)}
              </button>
            ))}
            <span className="relative inline-flex">
              <select aria-label={t('editor.filter_type')} value={tipo} onChange={e => setTipo(e.target.value)}
                className={`${PILLOLA} h-9 max-[721px]:h-11 field-sizing-content appearance-none bg-gray-900 pr-8 ${tipo === '' ? 'border-gray-600' : 'border-brace text-brace'}`}>
                <option value="">{t('editor.filter_type')}</option>
                {tipi.map(n => <option key={n} value={n}>{nomeTipo(n)}</option>)}
              </select>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-gray-400"><path d="M6 9l6 6 6-6" /></svg>
            </span>
          </div>
          <div ref={lista} className={`min-h-0 flex-1 overflow-y-auto ${TABELLA}`}>
            <div aria-hidden="true" className={`sticky top-0 z-10 hidden ${voci.length ? '' : 'invisible'} border-b border-gray-700 bg-gray-900 px-2 pb-1.5 text-center text-xs text-gray-400 ${RIGA}`}>
              <span>{t('editor.name_col')}</span><span>{t('editor.category_short')}</span><span>{t('editor.filter_type')}</span>
              <span>{t('editor.power_short')}</span><span>{t('editor.accuracy_short')}</span><span>{t('editor.flag_effect')}</span>
            </div>
            <div role="listbox" aria-label={titolo} className="min-[52rem]:col-span-full min-[52rem]:grid min-[52rem]:grid-cols-subgrid">
            {voci.map(({ m, d, tipo: n, nome }) => (
              <button key={m} type="button" role="option" aria-selected={m === value} data-valore={m} onClick={() => scegli(m)}
                tabIndex={m === tappa ? 0 : -1} onFocus={() => setAttivo(m)}
                className={`flex w-full min-h-11 flex-wrap items-center gap-x-1.5 gap-y-0.5 border-b border-white/9 px-2 py-1.5 text-left hover:bg-white/6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gray-100 aria-selected:bg-brace/10 aria-selected:shadow-[inset_3px_0_var(--color-brace)] ${RIGA}`}>
                <span data-nome className="min-w-0 wrap-anywhere font-medium capitalize max-[52rem]:flex-1">{nome}</span>
                <span className={`inline-flex w-fit items-center justify-self-center gap-1 whitespace-nowrap rounded border px-1.5 text-xs leading-5 [&>svg]:size-3.5 ${COLORE_CATEGORIA[d.category] ?? COLORE_CATEGORIA[2]}`}>
                  <IconaCategoria categoria={d.category} />{t(`editor.cat_${d.category}`)}
                </span>
                <BadgeTipo nome={nomeTipo(n)} colore={TYPE_COLORS[TYPE_NAMES[n]] || 'bg-gray-600 text-white'} />
                {/* Sul telefono si va a capo qui: riga di sopra nome e badge, sotto i numeri e l'effetto. */}
                <span aria-hidden="true" className="basis-full min-[52rem]:hidden" />
                <span className="text-xs min-[52rem]:text-center min-[52rem]:text-sm tabular-nums max-[52rem]:text-gray-400">
                  <span className="min-[52rem]:sr-only">{t('editor.power_short')} </span>{d.power > 0 ? d.power : '—'}
                </span>
                <span className="text-xs min-[52rem]:text-center min-[52rem]:text-sm tabular-nums max-[52rem]:text-gray-400">
                  <span className="min-[52rem]:sr-only">{t('editor.accuracy_short')} </span>{precisione(d)}
                </span>
                <span className="flex min-w-0 items-center gap-1.5 text-xs text-gray-400 max-[52rem]:flex-wrap">
                  {segniMossa(d).map(k => (
                    <span key={k} className="shrink-0 whitespace-nowrap rounded-[5px] border border-brace/40 px-1.5 text-xs leading-4 text-brace">{t(`editor.flag_${k}`)}</span>
                  ))}
                  {!!d.priority && (
                    <span className={`shrink-0 rounded-[5px] border px-1.5 text-xs leading-4 font-bold text-white ${d.priority > 0 ? 'border-green-400' : 'border-red-400'}`}
                      style={{ background: d.priority > 0 ? PRIORITA_SU[Math.min(d.priority, 5) - 1] : PRIORITA_GIU[Math.min(-d.priority, 7) - 1] }}>
                      {d.priority > 0 ? '+' : ''}{d.priority}
                    </span>
                  )}
                  {i18n.exists(`moves_fx.${m}`) && <span>{t(`moves_fx.${m}`)}</span>}
                </span>
              </button>
            ))}
            </div>
          </div>
          {!voci.length && <p role="status" className="px-2 py-3 text-gray-400">{t(q ? 'editor.moves_none' : 'editor.moves_none_filter')}</p>}
          {piede && <div className="pt-2">{piede}</div>}
          {value && (
            <div className="pt-2.5">
              <button type="button" onClick={() => { onScegli(null); onChiudi() }}
                className="min-h-10 max-[721px]:min-h-11 rounded-lg border border-red-400/40 px-4 font-medium text-red-400 hover:bg-red-950/50">
                {t('aria.clear_move')}
              </button>
            </div>
          )}
        </div>
      </FinestraModale>
    </div>,
    document.body,
  )
}
