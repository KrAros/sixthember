// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/**
 * Chiavi di `moves.json` corrette dopo la pubblicazione: i dati già salvati o
 * condivisi portano la vecchia, quindi si traducono a ogni ingresso.
 */
const RINOMINATE = new Map([['strenght sap', 'strength sap']])

export const mossaAttuale = (m) => RINOMINATE.get(m) ?? m
export const mosseAttuali = (mosse) => Array.isArray(mosse) ? mosse.map(mossaAttuale) : mosse
