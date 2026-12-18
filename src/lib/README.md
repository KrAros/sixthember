<!-- SPDX-License-Identifier: LicenseRef-Proprietary -->

# src/lib

## Overview
La logica di dominio dell'app senza React e senza accesso diretto allo store: formule del danno, preparazione dei due lati, matrice, regole del gioco, registro dei regolamenti, e le funzioni pure che i componenti chiamano (indirizzo `#c=`, link `?share=`, tastiera, segnalazione). Quasi tutti i file sono funzioni pure, così si provano in node senza DOM (test SSR). Il motore vero (`calculateDamage`) sta fuori, in `src/calcEngine.js`: qui ci sono le regole e i pezzi che usa.

Cartella piatta: 35 file, nessuna sottocartella.

## Interface
- **Regole e tabelle del gioco**: `rules.js` (tipo di Weather Ball, abilità -ate, Forecast e Mimicry, SP ed EV, boost, meteo canonico, schermi, potenze speciali per Gyro Ball, Flail, Low Kick, Fling e simili, danni fissi, stati, orbi a doppio tipo, `mossaEntraNelCalcolo`); `stats.js` (`calcStat`, `getBaseStat`, `getNatureModifier`); `modifiers.js` (`pokeRound`, `chainMods`, tabella `MOD` in virgola fissa 4096).
- **Danno e fine turno**: `damage.js` (fine turno, contraccolpo, probabilità di KO con programmazione dinamica, `verdettoTurno`, `koCombinato`); `preparazione.js` (`preparaCoppia`, `preparaSingolo`, `abilitaEffettive`: paradosso, Intimidate, Download, Sword/Shield, Trace e simili).
- **Dal motore alla schermata**: `battleState.js` (`buildAttackerInput`, `buildDefenderInput`, `buildField`, `buildMatchup`); `matrice.js` (`costruisciMatrice`, `calcolaCella`); `statMostrata.js` (colonna «Mod»); `potenzaMostrata.js` (potenza mostrata nell'editor); `ordineCumulativo.js`; `immuneLabel.js`; `psSlot.js`; `contatoreSP.js`.
- **Regolamenti**: `reg.js` (stagioni, `regPredefinita`, `regConSetPiuRecente`); `regSpecie.js` (specie per reg o stagione, da importare solo dove serve); `gap.js` (badge «non calcolata»).
- **Squadre e set**: `libreriaTeam.js` (squadre salvate), `setPersonali.js` (set personali), `scegliPreset.js`, `abilitaSpecie.js`, `formaMega.js`, `flagLevetta.js`, `modificatori.js`, `condizioni.js`.
- **Mosse imparabili**: `elenchiMosse.js` (`elencoDi`, `filtraTeam`); `caricaElenchi.js` (lo carica a richiesta); `mosseRinominate.js` (converte le chiavi di mossa rinominate, a ogni lettura di dati salvati).
- **Indirizzi e link**: `linkCompatto.js` (formato `v2.` del link `?share=`), `selezioneUrl.js` e `selezioneVoce.js` (indirizzo `#c=…` e selezione delle celle), `dettaglio.js` (pannello laterale e vista piena), `popupTastiera.js` (frecce e Tab nei popup).
- **Servizio**: `novitaVista.js` (apertura di «Novità»), `segnalazione.js` («Segnala un problema»), `debugBus.js` (log di debug con `?debug=yes`).

## Invariants
- **Niente React e niente store** in `battleState.js`, `matrice.js`, `modifiers.js`, `dettaglio.js`, `condizioni.js`, `popupTastiera.js`, `selezioneVoce.js`: la lettura dallo store sta in `hooks/useFieldState.js`. `dettaglio.js` non tocca `window`: riceve `win` come argomento. [intestazioni dei file]
- **La preparazione segue un ordine che conta**: `preparaCoppia` applica paradosso, semi, Sword/Shield, Intimidate, Syrup, Embody Aspect, Battle Bond, Download, statistica più alta, boost su KO e assorbimento; riordinarli cambia i numeri. Convenzione `p1` = difensore, `p2` = attaccante. [preparazione.js:preparaCoppia]
- **Una sola strada per il verdetto**: matrice, pannello e fascia passano da `verdettoTurno`; non va creata una seconda. [damage.js:verdettoTurno]
- **Aritmetica del gioco**: `pokeRound` a 0,5 esatto arrotonda per difetto; `chainMods` salta i 4096 e usa `Math.round`; i `Math.floor` di `calcStat` sono voluti; `daDecimale` lancia errore se la conversione non è esatta. [modifiers.js, stats.js]
- **Meteo canonico**: `normalizzaMeteo` si applica una volta all'ingresso del motore; chi chiama `calcStat` o `tipoPallaClima` da fuori passa un nome canonico. [rules.js:normalizzaMeteo]
- **Liste ordinate che sono la meccanica**: `STRUMENTI_DOPPIO_TIPO` e `potenzaLancio` (l'ordine dei rami riproduce il riferimento): non convertirle in mappe. [rules.js]
- **Divergenze volute dal riferimento** registrate in `src/__tests__/divergenzeAggiudicate.test.js` (Rock Head e contraccolpo, Supersweet Syrup, Battle Bond) e in `parentalBond.test.js` (`MOSSE_SENZA_PARENTAL_BOND`): non si «correggono». [damage.js, preparazione.js, rules.js]
- **`statMostrata` è la fonte unica della colonna «Mod»** e copia l'ordine delle catene di `calcEngine.js`; un test lo confronta col motore. [statMostrata.js]
- **`regSpecie.js` fuori dal bundle d'ingresso**: `reg.js` non deve importarlo (582 slug in più). [regSpecie.js, reg.js]
- **`learnsets.json` fuori dal bundle d'ingresso**: `elenchiMosse.js` si importa solo da un chunk a richiesta (`caricaElenchi`, finestra delle mosse). [elenchiMosse.js]
- **`gapNoti.json` contiene solo chiavi** (più il blocco `meta`, senza le righe di prova); `mossaEntraNelCalcolo` ha due lettori (il motore e `scripts/gen-gap-noti.mjs`) e va tenuta in una copia sola. [gap.js, rules.js]
- **Salvataggi**: `persistSavedTeams` e `saveCustomSets` restituiscono `true`/`false`; chi chiama deve dirlo a chi usa l'app. Nome squadra non vuoto, al massimo 40 caratteri, unico, al massimo 20 squadre. [libreriaTeam.js, setPersonali.js]
- **Link `?share=` (`v2.`)**: chiavi di 1-3 lettere minuscole, valori senza `* ~ ! ,`; `leggiCompatto` lancia errore se manca il prefisso e il chiamante lo cattura. [linkCompatto.js]

## Side Effects
- **Quasi nessuno**: le funzioni sono pure e non modificano gli argomenti.
- **`localStorage`**: `sixth_ember_saved_teams` (`libreriaTeam.js`), `sixth_ember_custom_sets` (`setPersonali.js`), `sixth_ember_novita_vista` (`novitaVista.js`, che legge anche `lang`, `vgc-overwhelm-teams` e scorre le chiavi `sixth_ember_*`).
- **Cronologia del browser**: `dettaglio.js` e `selezioneVoce.js` chiamano `pushState`, `replaceState` e `history.back()` sull'oggetto `win` che ricevono.
- **Stato di modulo**: `caricaElenchi.js` tiene la promessa del caricamento (se fallisce si riprova ricaricando); `debugBus.js` tiene l'ultimo log e gli iscritti, e programma le notifiche con `requestAnimationFrame` (ripiego `setTimeout`); `IS_DEBUG` legge l'indirizzo una volta all'import.
- **Data di sistema**: `reg.js` legge `new Date()` come valore predefinito; `libreriaTeam.js` la usa per id e data di una squadra.
- **Al caricamento**: `reg.js` importa `regChampions.json` (entra nel bundle d'ingresso); `gap.js`, `psSlot.js`, `abilitaSpecie.js` e `ordineCumulativo.js` costruiscono insiemi dai dati.
- **Ciclo di import**: `rules.js` e `src/data/itemEffects.js` si importano a vicenda; funziona perché `ITEM_EFFECTS` si legge dentro le funzioni, non al caricamento.

## Verification
- Run: `npx vitest run --maxWorkers=2` (la suite con i worker di default può essere uccisa su questa macchina); poi `npm run snapshot:diff`.
