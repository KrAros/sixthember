// SPDX-License-Identifier: LicenseRef-Proprietary
// Copyright (C) 2026 KrAros

/**
 * PresetSelect.jsx
 *
 * Dropdown preset meta + set custom, con modal unificato per gestione custom.
 *
 * ARCHITETTURA:
 * - <select> nativo con due gruppi:
 *     1. Meta preset (dall'archivio metaPresets.js)
 *     2. <optgroup "★ Custom"> con i set salvati dall'utente in localStorage
 * - Il valore delle <option> custom usa il prefisso "custom:" + id per
 *   distinguerle dai meta preset nell'onChange.
 * - Modal "Custom set" (aperto dal bottone in SlotEditor):
 *     - Sezione SALVA: anteprima Showdown dello slot corrente + input nome
 *     - Sezione LISTA: ogni set custom con nome e bottone Elimina
 * - I custom set sono tenuti in stato React (useState) e sincronizzati
 *   con localStorage via useMemo su [currentSlug, externalRev].
 *
 * CHIAVE localStorage: 'sixth_ember_custom_sets'
 * STRUTTURA: { [slug]: [ { id, label, nature, item, ability, sps, moves } ] }
 */

import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import useCalcStore from '../../store/useCalcStore'
import { PRESETS_BY_SLUG } from '../../data/metaPresets'
import { scegliCorrispondente } from '../../lib/scegliPreset.js'
import { findMoveKey } from '../../utils/showdownIO.js'
import { abilitaPerSpecie } from '../../lib/abilitaSpecie.js'
import useReg, { TUTTE } from '../../store/useReg.js'
import { loadCustomSets } from '../../lib/setPersonali.js'
import ScegliChip from './ScegliChip.jsx'
import ConfermaModale from '../ConfermaModale.jsx'
import { IconaSet } from './iconeChip.jsx'

// ── PresetSelect ───────────────────────────────────────────────────────────

export default function PresetSelect({ team, index, currentSlug, currentSlot, externalRev = 0, apertoIniziale = false }) {
  const { t } = useTranslation()
  const setPokemon = useCalcStore(s => s.setPokemon)
  const setNature  = useCalcStore(s => s.setNature)
  const setItem    = useCalcStore(s => s.setItem)
  const setAbility = useCalcStore(s => s.setAbility)
  const setSPs     = useCalcStore(s => s.setSPs)
  const setMove    = useCalcStore(s => s.setMove)

  // selected è derivato dallo slot corrente confrontandolo con i preset
  // disponibili. Questo garantisce che il dropdown rifletta sempre lo stato
  // reale dello store, anche dopo import da nomi o caricamento da URL.
  //
  // PRIORITÀ: meta preset > custom set > '__blank__'
  // Il confronto usa item + ability + nature come firma del set (le mosse
  // possono avere ordine diverso, ma item+ability+nature sono sufficienti
  // per distinguere i preset meta comuni).
  const [manualSelected, setManualSelected] = useState({})



  /**
   * ─── LA CHIAVE DI UN SET META ────────────────────────────────────────────
   *
   * Era l'ETICHETTA, e ci finiva dentro il `value` dell'`<option>`. Reggeva
   * finche' i set venivano da un periodo solo; con due lo stesso Incineroar
   * ha avuto un «Sitrus Support» per parte, e `find` avrebbe preso il primo
   * lasciando il secondo IRRAGGIUNGIBILE — senza errori, senza avvisi,
   * semplicemente non selezionabile.
   *
   * `reg|etichetta` basta perche' la tendina e' gia' filtrata per specie: lo
   * slug e' implicito. `metaPresets.test.js` presidia la chiave completa
   * `slug + reg + etichetta`.
   */
  const chiaveMeta = (p) => `${p.reg}|${p.label}`


  const regScelta = useReg(s => s.reg)
  const setCaricati = useReg(s => s.setCaricati)

  // Meta preset per questo slug, filtrati per la reg scelta.
  const metaPresets = useMemo(() => {
    const tutti = (currentSlug && PRESETS_BY_SLUG[currentSlug]) || []
    return regScelta === TUTTE ? tutti : tutti.filter(p => p.reg === regScelta)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSlug, regScelta, setCaricati])

  // useMemo rilega customPresets ogni volta che slug o externalRev cambia.
  // externalRev è incrementato da SlotEditor dopo ogni apertura/chiusura del
  // modal custom set, garantendo che il dropdown si aggiorni senza setState
  // dentro un effect.
  const customPresets = useMemo(() => {
    const all = loadCustomSets()
    return (currentSlug && all[currentSlug]) || []
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSlug, externalRev])

  // Deriva il valore selected dal confronto slot corrente vs preset
  const selected = useMemo(() => {
    // 1. La scelta fatta a mano vale finché lo slot le corrisponde ancora:
    //    cambiata la natura, il chip non continua a dire il set di prima.
    const scelta = manualSelected[currentSlug]
    const set = scelta?.startsWith('custom:')
      ? customPresets.find(p => `custom:${p.id}` === scelta)
      : metaPresets.find(p => chiaveMeta(p) === scelta)
    // Ciò che il set non dice (abilità, strumento) non lo smentisce.
    if (set && currentSlot && scegliCorrispondente(
      [{ ...set, item: set.item ?? null, ability: set.ability || currentSlot.ability }], currentSlot)) return scelta
    if (!currentSlot || !currentSlug) return '__blank__'
    // 2. Controlla meta preset
    const metaMatch = scegliCorrispondente(metaPresets, currentSlot)
    if (metaMatch) return chiaveMeta(metaMatch)
    // 3. Controlla custom preset
    const customMatch = scegliCorrispondente(customPresets, currentSlot)
    if (customMatch) return `custom:${customMatch.id}`
    return '__blank__'
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSlug, currentSlot?.item, currentSlot?.ability, currentSlot?.nature,
      currentSlot?.sps, currentSlot?.moves,
      metaPresets, customPresets, manualSelected])

  // Quando l'utente sceglie esplicitamente dal select, registriamo la scelta
  // manuale così da non sovrascriverla con la derivazione automatica.
  // Resettiamo il manualSelected quando cambia Pokémon.
  const setSelected = v => setManualSelected(prev => ({ ...prev, [currentSlug]: v }))

    // ── Applica preset ───────────────────────────────────────────────────────

  function applyPreset(preset, isCustom = false) {
    if (!isCustom) {
      // Meta preset: il Pokémon può cambiare (es. forma mega)
      setPokemon(team, index, preset.slug)
      setNature(team, index, preset.nature.toLowerCase())
    } else {
      // Custom preset: il Pokémon rimane lo stesso
      setNature(team, index, preset.nature ?? null)
    }
    // Un set senza strumento (o natura) li toglie: non restano quelli di prima.
    setItem(team, index, preset.item ?? null)
    if (preset.ability) setAbility(team, index, preset.ability)
    setSPs(team, index, preset.sps || [0,0,0,0,0,0])
    ;(preset.moves || [null,null,null,null]).forEach((m, mi) =>
      setMove(team, index, mi, findMoveKey(m))
    )
  }

  // «Set vuoto» cancella mosse, SP, natura e strumento: con qualcosa dentro chiede.
  const [daSvuotare, setDaSvuotare] = useState(false)
  const pieno = () => !!(currentSlot?.item || currentSlot?.nature ||
    currentSlot?.moves?.some(Boolean) || currentSlot?.sps?.some(Boolean))

  function handleChange(value) {
    if (value === '__blank__' && pieno()) { setDaSvuotare(true); return }
    applica(value)
  }

  function applica(value) {
    setSelected(value)

    if (value === '__blank__') {
      if (currentSlug) setPokemon(team, index, currentSlug)
      setNature(team, index, null)
      setItem(team, index, null)
      setAbility(team, index, abilitaPerSpecie(currentSlug, null))
      setSPs(team, index, [0,0,0,0,0,0])
      ;[0,1,2,3].forEach(mi => setMove(team, index, mi, null))
      return
    }

    if (value.startsWith('custom:')) {
      // Valore custom: "custom:<id>"
      const id = value.slice(7)
      const preset = customPresets.find(p => p.id === id)
      if (preset) applyPreset(preset, true)
      return
    }

    // Meta preset
    const preset = metaPresets.find(p => chiaveMeta(p) === value)
    if (preset) applyPreset(preset, false)
  }



  const etichettaMeta = (p) => regScelta === TUTTE ? `${p.label} · ${p.reg}` : p.label
  const voci = [
    { chiave: '__blank__', etichetta: t('ui.blank_set'), letterale: true },
    ...metaPresets.map(p => ({ chiave: chiaveMeta(p), etichetta: etichettaMeta(p), letterale: true })),
    // La reg si mostra solo quando non si sta filtrando su una sola: altrimenti
    // sarebbe la stessa sigla ripetuta su ogni riga.
    ...(customPresets.length > 0
      ? [{ intestazione: `★ ${t('ui.custom_sets_header')}` }, ...customPresets.map(p => ({ chiave: `custom:${p.id}`, etichetta: `★\u00a0${p.label}`, letterale: true }))]
      : []),
  ]
  // Il testo del chip viene dal valore scelto, non dall'elenco: se la voce non
  // c'è più (set cancellato) resta «Set vuoto», non la prima voce a caso.
  const scelta = voci.find(v => v.chiave === selected) ?? voci[0]

  return (
    <>
    <ScegliChip
      tagMasc
      icona={<IconaSet />}
      nome={t('aria.preset')}
      larghezza={320}
      valore={scelta.etichetta}
      opzioni={voci}
      selezionato={selected}
      onScegli={handleChange}
      apertoIniziale={apertoIniziale}
    />
    {daSvuotare && (
      <ConfermaModale
        titolo={t('ui.blank_set_confirm_title')}
        testo={t('ui.blank_set_confirm_body')}
        azione={t('ui.blank_set_action')}
        onAnnulla={() => setDaSvuotare(false)}
        onConferma={() => { setDaSvuotare(false); applica('__blank__') }}
      />
    )}
    </>
  )
}
