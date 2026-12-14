// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

export const toTitleCase = s => s.replace(/(^|-)\w/g, c => c.replace('-', ' ').toUpperCase()).trim()
