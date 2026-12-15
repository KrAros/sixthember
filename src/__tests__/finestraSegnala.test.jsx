// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/**
 * «Segnala un problema»: cosa c'è nella finestra. Non copre i clic (apertura di
 * GitHub, email, Discord, appunti): niente jsdom, verificati nel browser.
 */

import { describe, it, expect, afterAll } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { caricaLingua } from '../i18n.js'
import { REG_PIU_RECENTE } from '../lib/reg.js'
import { EMAIL_SEGNALAZIONI } from '../lib/segnalazione.js'
import FinestraSegnala from '../components/FinestraSegnala.jsx'

afterAll(() => caricaLingua('it'))

const html = () => renderToStaticMarkup(<FinestraSegnala onChiudi={() => {}} />)

describe('finestra «Segnala un problema»', () => {
  it('in italiano ha i tre pulsanti, il campo con la sua etichetta e il contesto incluso', async () => {
    await caricaLingua('it')
    const h = html()
    expect(h).toContain('role="dialog"')
    expect(h).toContain('aria-label="Segnala un problema"')
    expect(h).toContain('Apri su GitHub')
    expect(h).toContain('Scrivi un&#x27;email')
    expect(h).toContain('Copia e apri Discord')
    expect(h).toMatch(/<label[^>]*>Cosa è successo\?/)
    expect(h).toContain(EMAIL_SEGNALAZIONI)
    expect(h).toContain(__APP_VERSION__)
    expect(h).toContain(REG_PIU_RECENTE)
  })

  it('senza squadra la spunta è disattivata e dice perché', async () => {
    await caricaLingua('it')
    const h = html()
    expect(h).toMatch(/<input[^>]*type="checkbox"[^>]*disabled/)
    expect(h).toContain('Nessuna squadra da allegare')
    expect(h).not.toContain('Allega la squadra aperta')
  })

  it('in inglese è tradotta, senza restare a metà', async () => {
    await caricaLingua('en')
    const h = html()
    expect(h).toContain('aria-label="Report a problem"')
    expect(h).toContain('Open on GitHub')
    expect(h).toContain('Copy and open Discord')
    expect(h).not.toContain('Cosa è successo')
  })
})
