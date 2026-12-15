// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import FinestraModale from './FinestraModale'
import useCalcStore, { encodeTeamsToURL } from '../store/useCalcStore'
import useFieldState from '../hooks/useFieldState'
import { REG_PIU_RECENTE } from '../lib/reg.js'
import { EMAIL_SEGNALAZIONI, DISCORD_URL, componiSegnalazione, urlGitHub, urlEmail } from '../lib/segnalazione.js'

/**
 * «Segnala un problema» (mockup `segnala.html`). Compone il testo e lo manda a
 * GitHub, email o Discord: niente parte da solo, solo al clic su un pulsante.
 * Va caricata con `lazy`: il margine del bundle è di pochi kB.
 */
export default function FinestraSegnala({ onChiudi }) {
  const { t, i18n } = useTranslation()
  const campo = useFieldState()
  const team1 = useCalcStore(s => s.team1)
  const team2 = useCalcStore(s => s.team2)
  const mostraAvviso = useCalcStore(s => s.mostraAvviso)

  const [nota, setNota] = useState('')
  const [allega, setAllega] = useState(true)
  const [daCopiare, setDaCopiare] = useState('') // se gli appunti non funzionano, il testo si vede qui

  // Il link si genera una volta: se non si genera (o la squadra è vuota) la spunta resta spenta e disattivata.
  const linkDisponibile = [...team1, ...team2].some(s => s?.key) ? linkDellaSquadra() : ''
  const linkSquadra = allega ? linkDisponibile : ''

  function linkDellaSquadra() {
    try {
      return window.location.origin + window.location.pathname + `?share=${encodeTeamsToURL(team1, team2, campo)}`
    } catch { return '' } // un link che non si genera non deve impedire la segnalazione
  }

  const testo = () => componiSegnalazione({
    nota, versione: `${__APP_VERSION__} beta`, reg: REG_PIU_RECENTE, lingua: i18n.language, linkSquadra,
  })

  const apri = url => window.open(url, '_blank', 'noopener')

  function perDiscord() {
    // Prima si copia, poi si apre, tutto dentro lo stesso clic e senza `await` in mezzo: aprire prima
    // sposta il focus sulla nuova scheda e Chrome rifiuta di scrivere negli appunti a pagina non in primo piano.
    const scritto = testo()
    const copia = navigator.clipboard?.writeText(scritto)
    apri(DISCORD_URL)
    copia?.then(
      () => { mostraAvviso(t('segnala.copiato')); onChiudi() },
      () => setDaCopiare(scritto),
    ).catch(() => setDaCopiare(scritto))
    if (!navigator.clipboard) setDaCopiare(scritto)
  }

  const via = 'grid w-full grid-cols-[1fr_auto] items-center gap-x-3 rounded-lg border border-line2 bg-gray-800 px-3 py-2.5 text-left min-h-11 max-[721px]:min-h-[52px] hover:border-gray-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-100'
  const freccia = <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" className="row-span-2 col-start-2 row-start-1 text-gray-400"><path d="M6 3h7v7M13 3L5 11" /></svg>

  return (
    <FinestraModale nome={t('segnala.titolo')} onChiudi={onChiudi} larghezza="max-w-[480px]" inBasso>
      <div className="flex items-center justify-between gap-2 border-b border-line py-1 pl-4 pr-1">
        <span className="text-sm font-medium text-gray-100">{t('segnala.titolo')}</span>
        <button type="button" aria-label={t('ui.close')} onClick={onChiudi}
          className="grid size-11 shrink-0 place-items-center rounded-lg text-gray-400 hover:text-gray-200">✕</button>
      </div>
      <div className="grid gap-3 overflow-y-auto p-4 text-xs">
        <div>
          <label htmlFor="segnala-nota" className="mb-1 block text-gray-300">{t('segnala.nota')}</label>
          <textarea id="segnala-nota" data-autofocus rows={3} value={nota} onChange={e => setNota(e.target.value)}
            placeholder={t('segnala.nota_esempio')}
            className="w-full rounded-lg border border-line bg-gray-800 px-2.5 py-2 text-gray-100 placeholder:text-gray-400" />
        </div>
        <label className="flex min-h-11 items-center gap-2 text-gray-100 max-[721px]:min-h-11">
          <input type="checkbox" checked={Boolean(linkSquadra)} disabled={!linkDisponibile} onChange={e => setAllega(e.target.checked)}
            className="size-4 accent-gray-100" />
          {t(linkDisponibile ? 'segnala.allega' : 'segnala.allega_vuota')}
        </label>
        <p className="border-t border-line pt-2.5 text-gray-400">
          <span className="font-medium text-gray-300">{t('segnala.inclusi')}</span>{' '}
          {t('segnala.contesto', { versione: `${__APP_VERSION__} beta`, reg: REG_PIU_RECENTE })}
        </p>
        <div className="grid gap-2">
          <button type="button" className={via} onClick={() => apri(urlGitHub(testo()))}>
            <b className="text-[13px] font-medium text-gray-100">{t('segnala.github')}</b>
            <small className="col-start-1 text-gray-400">{t('segnala.github_nota')}</small>{freccia}
          </button>
          <button type="button" className={via} onClick={() => { window.location.href = urlEmail(testo()) }}>
            <b className="text-[13px] font-medium text-gray-100">{t('segnala.email')}</b>
            <small className="col-start-1 text-gray-400">{t('segnala.email_nota', { indirizzo: EMAIL_SEGNALAZIONI })}</small>{freccia}
          </button>
          <button type="button" className={via} onClick={perDiscord}>
            <b className="text-[13px] font-medium text-gray-100">{t('segnala.discord')}</b>
            <small className="col-start-1 text-gray-400">{t('segnala.discord_nota')}</small>{freccia}
          </button>
        </div>
        {daCopiare && (
          <div>
            <label htmlFor="segnala-copia" className="mb-1 block text-gray-300">{t('segnala.copia_a_mano')}</label>
            <textarea id="segnala-copia" readOnly rows={4} value={daCopiare} onFocus={e => e.target.select()}
              className="w-full rounded-lg border border-line bg-gray-800 px-2.5 py-2 text-gray-100" />
          </div>
        )}
        <p className="text-gray-400">{t('segnala.tempo')}</p>
      </div>
    </FinestraModale>
  )
}
