// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/** Gli elenchi delle mosse imparabili, chiesti solo quando servono. */
let promessa
/** Una sola `import()`: se fallisce si riprova ricaricando la pagina. */
export const caricaElenchi = () => (promessa ??= import('./elenchiMosse.js'))
