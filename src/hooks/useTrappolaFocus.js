// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

import { useEffect } from 'react'
import { trappolaTab } from '../lib/popupTastiera.js'

// `tabindex="-1"` non è una tappa di Tab nemmeno su un bottone (righe della finestra mossa).
const FOCALIZZABILI = ['button:not([disabled])', 'input:not([disabled])', 'textarea:not([disabled])', 'select:not([disabled])', '[tabindex]']
  .map(s => `${s}:not([tabindex="-1"])`).join(', ')

/**
 * La trappola del focus di FinestraModale, condivisa col dettaglio della matrice.
 * Al montaggio il focus entra in `rif` (prima `[data-autofocus]`, poi il primo
 * focalizzabile); allo smontaggio torna a ciò che l'aveva prima. Restituisce il
 * gestore di `onKeyDown`: Esc chiude, Tab e Maiusc+Tab restano dentro.
 */
export default function useTrappolaFocus(rif, onChiudi) {
  useEffect(() => {
    const prima = document.activeElement
    const el = rif.current
    ;(el.querySelector('[data-autofocus]') ?? el.querySelector(FOCALIZZABILI) ?? el).focus()
    return () => prima?.focus?.()
  }, [rif])

  return (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); onChiudi(); return }
    if (e.key !== 'Tab') return
    const el = [...rif.current.querySelectorAll(FOCALIZZABILI)]
    const dove = trappolaTab(e.shiftKey, el.indexOf(document.activeElement), el.length)
    if (dove) { e.preventDefault(); el[dove === 'primo' ? 0 : el.length - 1].focus() }
  }
}
