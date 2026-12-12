// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 KrAros

export const toTitleCase = s => s.replace(/(^|-)\w/g, c => c.replace('-', ' ').toUpperCase()).trim()
