// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import FinestraModale from './FinestraModale'
import novita from '../data/novita.json'
import { segnaVista } from '../lib/novitaVista.js'

export default function FinestraNovita({ onChiudi }) {
  const { t, i18n } = useTranslation()
  const lingua = i18n.language.startsWith('it') ? 'it' : 'en'
  // Si segna vista solo quando la finestra è davvero comparsa: se il file non arriva, riappare al prossimo avvio.
  useEffect(() => { segnaVista(__APP_VERSION__) }, [])
  const mese = new Intl.DateTimeFormat(lingua, { month: 'long', year: 'numeric' })
  return (
    <FinestraModale nome={t('novita.titolo')} onChiudi={onChiudi} inBasso>
      <div className="flex items-center justify-between gap-2 border-b border-line py-1 pl-4 pr-1">
        <span className="text-sm font-medium text-gray-100">{t('novita.titolo')}</span>
        <button type="button" aria-label={t('ui.close')} onClick={onChiudi}
          className="grid size-11 shrink-0 place-items-center rounded-lg text-gray-400 hover:text-gray-200">✕</button>
      </div>
      {/* `tabIndex`: l'elenco scorre anche da tastiera. */}
      <div tabIndex={0} className="overflow-y-auto p-4 text-[13px]">
        {/* Solo la versione nuova: le precedenti restano nel file e nel CHANGELOG. */}
        {novita.slice(0, 1).map(({ versione, data, voci }) => (
          <section key={versione} className="mb-4 last:mb-0">
            <h2 className="mb-3 font-semibold text-gray-100">
              {versione} beta{' '}
              <span className="ml-2 text-xs font-normal text-gray-400">{mese.format(new Date(`${data}-15`))}</span>
            </h2>
            <ul className="grid gap-3">
              {voci.map(voce => (
                <li key={voce.it.titolo}>
                  <p className="font-medium text-gray-100">{voce[lingua].titolo}</p>
                  <p className="text-gray-300">{voce[lingua].testo}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </FinestraModale>
  )
}
