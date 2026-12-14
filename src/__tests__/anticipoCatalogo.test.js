// Lo script inline che anticipa il catalogo della lingua salvata.
// Si esegue il testo vero, quello che finisce in index.html.
import { describe, it, expect } from 'vitest'
import { scriptAnticipo } from '../../scripts/anticipa-catalogo.mjs'

const chunk = (fileName, facadeModuleId) => ({ type: 'chunk', fileName, facadeModuleId })
const BUNDLE = {
  a: chunk('assets/en-AAA.js', '/x/src/locales/en.json?catalogo'),
  b: chunk('assets/it-BBB.js', '/x/src/locales/it.json'),
  c: chunk('assets/index-CCC.js', '/x/index.html'),
  d: { type: 'asset', fileName: 'assets/x.css' },
}

function esegui(localStorage) {
  const inseriti = []
  const document = {
    createElement: () => ({}),
    head: { appendChild: el => inseriti.push(el) },
  }
  new Function('localStorage', 'document', scriptAnticipo('/base/', BUNDLE))(localStorage, document)
  return inseriti
}
const salvata = v => ({ getItem: k => (k === 'lang' ? v : null) })

describe('anticipo del catalogo di lingua', () => {
  it.each([
    ['en', '/base/assets/en-AAA.js'],
    ['it', '/base/assets/it-BBB.js'],
    [null, '/base/assets/en-AAA.js'],
  ])('lang=%s precarica solo %s', (lang, href) => {
    expect(esegui(salvata(lang))).toEqual([{ rel: 'modulepreload', crossOrigin: '', href }])
  })

  it('una lingua senza catalogo non precarica niente', () => {
    expect(esegui(salvata('de'))).toEqual([])
  })

  it('con localStorage bloccato ripiega sull\'inglese, come l\'app', () => {
    const bloccato = { getItem: () => { throw new Error('SecurityError') } }
    expect(esegui(bloccato).map(l => l.href)).toEqual(['/base/assets/en-AAA.js'])
  })

  it('senza i due cataloghi nel bundle la build si ferma', () => {
    expect(() => scriptAnticipo('/base/', { c: BUNDLE.c })).toThrow(/catalog/i)
  })
})
