// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/** L'ingresso del chunk della finestra mossa: `.js` a sé perché non è un componente. */
import { createElement } from 'react'
import FinestraMossa from './FinestraMossa.jsx'
import useReg from '../../store/useReg.js'
import { elencoDi } from '../../lib/elenchiMosse.js'

/** `(chiudi) => finestra`, oppure `null` se la specie non ha un elenco. */
export default function finestraPer(props) {
  return elencoDi(props.slug, useReg.getState().reg) ? (onChiudi) => createElement(FinestraMossa, { ...props, onChiudi }) : null
}
