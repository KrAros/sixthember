// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

import { useTranslation } from 'react-i18next'
import useCalcStore from '../store/useCalcStore'
import { formatPokeName } from '../utils/nomiPokemon'

export default function AvvisoMosseTolte() {
  const { t } = useTranslation()
  const tolte = useCalcStore(s => s.mosseTolte)
  const chiudi = useCalcStore(s => s.chiudiMosseTolte)
  // Resta fisso in alto: chi modifica la squadra è lontano dalla cima (in basso c'è il toast).
  return (
    <div
      role="alert"
      className="fixed inset-x-3 top-2 z-40 mx-auto max-h-[40vh] max-w-xl overflow-y-auto flex items-start gap-3 rounded-lg border border-amber-600/50 bg-amber-950 px-3 py-2 text-xs text-amber-200 shadow-lg"
    >
      <ul className="flex-1">
        {/* Chiave sull'indice: due slot uguali danno righe identiche; la lista si accoda o si svuota. */}
        {tolte.map(({ slug, mossa }, i) => (
          <li key={i}>{t('ui.mossa_tolta', { pokemon: formatPokeName(slug), mossa: t(`moves.${mossa}`, { defaultValue: mossa.replace(/-/g, ' ') }) })}</li>
        ))}
      </ul>
      <button
        type="button"
        onClick={chiudi}
        className="shrink-0 rounded border border-amber-600/50 px-2 py-1 font-medium hover:bg-amber-800/40 max-[720px]:min-h-11 max-[720px]:min-w-16"
      >
        {t('ui.dismiss')}
      </button>
    </div>
  )
}
