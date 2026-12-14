// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

import { toTitleCase } from '../utils/toTitleCase.js'

/** Perché il colpo non passa: testo, forma breve per la cella del telefono e colore. */
export function immuneLabel(result, t) {
  if (!result?.immune) return null
  if (result.reason === 'ability') {
    // Il motore dà il nome inglese: la chiave del locale è lo stesso nome col trattino.
    const nome = t(`abilities.${result.abilityName.toLowerCase().replaceAll(' ', '-')}`, { defaultValue: result.abilityName })
    return { text: `Immune (${nome})`, breve: 'Immune', cls: 'text-purple-400' }
  }
  // Meteo estremo: la mossa non viene ridotta, fallisce. Il colore è quello
  // del meteo perché la causa è di campo, non del difensore.
  // La mossa che fallisce da se', senza che il difensore c'entri: oggi solo
  // Dream Eater contro chi non dorme (`calcEngine.js`, `reason: 'move'`).
  if (result.reason === 'move') {
    const mossa = t(`moves.${result.moveName}`, { defaultValue: toTitleCase(result.moveName || '') })
    // Sul telefono la cella è larga 47-56 px: «(Mangiasogni)» si spezzava a metà parola.
    return { text: t('ui.fails_move', { mossa }), breve: t('ui.fails'), cls: 'text-gray-400' }
  }
  // L'immunita' che viene dallo STRUMENTO e non dall'abilita': oggi solo il
  // Palloncino contro le mosse Terra (`calcEngine.js`, `reason: 'item'`). Il
  // colore e' quello degli strumenti, non quello delle abilita': chi legge deve
  // capire da dove viene lo zero senza aprire il pannello.
  if (result.reason === 'item') {
    const nome = t(`items.${result.itemName}`, { defaultValue: toTitleCase(result.itemName || '') })
    return { text: `Immune (${nome})`, breve: 'Immune', cls: 'text-amber-400' }
  }
  if (result.reason === 'weather') {
    const mossa = t(`ui.${result.weatherName}`)
    return { text: t('ui.fails_move', { mossa }), breve: t('ui.fails'), cls: 'text-sky-400' }
  }
  return { text: t('ui.immune_type'), cls: 'text-gray-400' }
}
