// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/**
 * Footer: il pulsante «Segnala un problema» e il link Discord vero al posto del
 * «social in arrivo». L'apertura della finestra si verifica nel browser.
 */

import { describe, it, expect, beforeAll } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { caricaLingua } from '../i18n.js'
import { DISCORD_URL, GITHUB_REPO } from '../lib/segnalazione.js'
import Footer from '../components/Footer.jsx'

beforeAll(() => caricaLingua('it'))

describe('footer', () => {
  it('ha il pulsante «Segnala un problema» e il link Discord vero', () => {
    const h = renderToStaticMarkup(<Footer />)
    expect(h).toMatch(/<button[^>]*type="button"[^>]*>Segnala un problema<\/button>/)
    expect(h).toContain(`href="${DISCORD_URL}"`)
  })

  it('non dice più «prossimamente» e non ha il cursore di «non disponibile»', () => {
    const h = renderToStaticMarkup(<Footer />)
    expect(h).not.toContain('prossimamente')
    expect(h).not.toContain('cursor-not-allowed')
  })

  it('il numero di versione apre «Novità»', () => {
    const h = renderToStaticMarkup(<Footer />)
    expect(h).toContain(`aria-label="v${__APP_VERSION__} beta — Novità"`)
    expect(h).toContain(`>v${__APP_VERSION__} beta</button>`)
  })

  it('il link a GitHub resta', () => {
    expect(renderToStaticMarkup(<Footer />)).toContain(`href="${GITHUB_REPO}"`)
  })
})
