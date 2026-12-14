// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/** Il cerchio nel dettaglio: diviso a metà con due tipi, pieno con uno. */

import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Scheda } from '../components/ReportPanel.jsx'

const cerchio = key => renderToStaticMarkup(<Scheda pkey={key} />).match(/rounded-full[^>]*style="([^"]*)"/)[1]

describe('bordo del cerchio', () => {
  it('due tipi: metà e metà', () => {
    expect(cerchio('garchomp')).toMatch(/linear-gradient\(90deg,var\(--color-\S+\) 50%,var\(--color-\S+\) 50%\) border-box/)
  })
  it('un tipo: tinta unita come prima', () => {
    expect(cerchio('pikachu')).toMatch(/^border-color:var\(--color-[^)]+\)$/)
  })
})
