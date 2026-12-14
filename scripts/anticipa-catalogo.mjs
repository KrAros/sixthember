// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/**
 * Il render aspetta il catalogo della lingua (`main.jsx`), ma il browser lo
 * scopre solo eseguendo il modulo d'ingresso: un giro di rete in fila. Questo
 * script inline lo chiede subito, insieme al resto.
 */

import { linguaSalvata } from '../src/linguaSalvata.js'

const CATALOGO = /\/src\/locales\/(\w+)\.json(\?catalogo)?$/

export function scriptAnticipo(base, bundle) {
  const file = {}
  for (const c of Object.values(bundle)) {
    const lingua = c.facadeModuleId?.match(CATALOGO)?.[1]
    if (lingua) file[lingua] = base + c.fileName
  }
  // Un chunk rinominato o non più separato spegnerebbe l'anticipo in silenzio.
  if (!file.en || !file.it) throw new Error('anticipa-catalogo: catalog en/it assente dal bundle')
  return `var h=${JSON.stringify(file)}[(${linguaSalvata})()];` +
    `if(h){var l=document.createElement('link');l.rel='modulepreload';l.crossOrigin='';l.href=h;document.head.appendChild(l)}`
}

export function anticipaCatalogo() {
  let base
  return {
    name: 'sixth-ember:anticipa-catalogo',
    apply: 'build',
    configResolved(config) { base = config.base },
    transformIndexHtml: {
      order: 'post',
      // Prima del modulo d'ingresso, quindi anche prima del foglio di stile:
      // uno script classico dopo il CSS aspetterebbe il CSS.
      handler: (html, { bundle }) => html.replace(
        '<script type="module"',
        () => `<script>${scriptAnticipo(base, bundle)}</script>\n    <script type="module"`,
      ),
    },
  }
}
