// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/**
 * Testo e indirizzi della segnalazione («Segnala un problema»).
 * Solo funzioni pure: i clic e le aperture di finestra si verificano nel browser.
 */

import { describe, it, expect } from 'vitest'
import {
  EMAIL_SEGNALAZIONI, DISCORD_URL, GITHUB_REPO, MAX_NOTA, MAX_CODIFICATO,
  componiSegnalazione, urlGitHub, urlEmail,
} from '../lib/segnalazione.js'

const base = { nota: 'Il danno non torna', versione: '0.10.0 beta', reg: 'M-D', lingua: 'it', linkSquadra: '' }

describe('componiSegnalazione', () => {
  it('senza link della squadra non scrive la riga «Squadra»', () => {
    const t = componiSegnalazione(base)
    expect(t).toContain('Versione: 0.10.0 beta')
    expect(t).toContain('Regolamento: M-D')
    expect(t).toContain('Lingua: it')
    expect(t).not.toContain('Squadra:')
  })

  it('con il link lo scrive, intero', () => {
    const link = 'https://sixthember.com/?share=abc'
    expect(componiSegnalazione({ ...base, linkSquadra: link })).toContain(`Squadra: ${link}`)
  })

  it('taglia la nota a MAX_NOTA, non il link della squadra', () => {
    const link = 'https://sixthember.com/?share=' + 'x'.repeat(300)
    const t = componiSegnalazione({ ...base, nota: 'n'.repeat(MAX_NOTA + 4000), linkSquadra: link })
    expect(t).toContain(link)
    expect(t.match(/n+/g).sort((a, b) => b.length - a.length)[0].length).toBe(MAX_NOTA)
  })
})

describe('lunghezza e caratteri', () => {
  it('una nota di 1000 ideogrammi non porta l\'indirizzo oltre MAX_CODIFICATO, e il link della squadra resta', () => {
    const link = 'https://sixthember.com/?share=' + 'x'.repeat(2500)
    const t = componiSegnalazione({ ...base, nota: '漢'.repeat(MAX_NOTA), linkSquadra: link })
    expect(t).toContain(link)
    expect(encodeURIComponent(t).length).toBeLessThanOrEqual(MAX_CODIFICATO)
  })

  it('una nota di emoji al confine non si spezza a metà: gli indirizzi si compongono senza errore', () => {
    const t = componiSegnalazione({ ...base, nota: 'a' + '😀'.repeat(MAX_NOTA) })
    expect(() => urlEmail(t)).not.toThrow()
    expect(() => urlGitHub(t)).not.toThrow()
  })

  it('il link della squadra sta prima della nota: un taglio esterno colpisce la nota, non il link', () => {
    const t = componiSegnalazione({ ...base, linkSquadra: 'https://sixthember.com/?share=abc' })
    expect(t.indexOf('Squadra:')).toBeLessThan(t.indexOf(base.nota))
  })
})

describe('indirizzi', () => {
  it('l\'email codifica &, # e a capo: nessun separatore grezzo nel corpo', () => {
    const url = urlEmail('a&b #c\nd')
    expect(url.startsWith(`mailto:${EMAIL_SEGNALAZIONI}?subject=`)).toBe(true)
    expect(url).toContain('a%26b%20%23c%0Ad')
    expect(url.split('&body=')[1]).not.toMatch(/[&# \n]/)
  })

  it('GitHub parte dal repository e dal modulo «calcolo sbagliato»', () => {
    const url = urlGitHub('testo & prova', 'Titolo')
    expect(url.startsWith(`${GITHUB_REPO}/issues/new?template=wrong-calculation.yml`)).toBe(true)
    expect(url).toContain('title=Titolo')
    expect(url).toContain('scenario=testo%20%26%20prova')
  })

  it('i tre indirizzi fissi sono quelli dichiarati', () => {
    expect(EMAIL_SEGNALAZIONI).toBe('info@sixthember.com')
    expect(DISCORD_URL).toBe('https://discord.gg/geVYUp7Zkv')
    expect(GITHUB_REPO).toBe('https://github.com/KrAros/sixthember')
  })
})
