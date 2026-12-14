# Roadmap — la coda di The Sixth Ember

Questo file è **l'unica coda**: dice *cosa si fa dopo*. Non racconta e non spiega.
Il racconto sessione per sessione e il dettaglio di ogni voce aperta stanno in
`docs/piano-risanamento.md` (archivio e sezione «Aperto — tutto post-lancio»):
qui ogni voce è **un titolo e un rimando**, mai una copia del testo. Due copie
della stessa lista invecchiano in modo diverso, e nessun test le rilegge.

Una sessione = un compito = un branch. Si apre con `/apri-sessione`, si chiude
con `/chiudi-sessione`.

Ultimo aggiornamento: 14/12/2026, alla chiusura di LLL (**ultima sessione chiusa: LLL, 14/12/2026**).

## Prossima sessione

**Resti della vista telefono: fatti (XX, YY, BBB).**

**Rework matrice e dettaglio: fatto (S1, S2, S3).** Restano i minor in `docs/piano-risanamento.md`, sezione MM (parte S3), e le decisioni di Simone sotto. Non rigenerati `lighthouse:gen`, `og:gen` e `layout:gen` (vedi decisioni).

**Pannello slot, resta:** precisione ed effetto delle mosse (serve una fonte, `moves.json` non li ha). Il resto è in VV (piano).

**Flussi di L: fatti (WW).** Restano solo i residui in `docs/piano-risanamento.md`, sezione WW (lingua del browser da decidere, prove Chrome fuori dalla CI).

## Decisioni aperte di Simone

- Logo grande dell'anteprima generato con Gemini: condizioni d'uso non verificate (piano, sezione QQ)
- «Solo KO» e Focalnastro/Robustezza a PS pieni (piano, sezione QQ)
Non sono lavoro per Claude: sono scelte che sbloccano lavoro. Una decisione si
scrive come domanda (cosa cambia se scegli in un modo o nell'altro).
- **Icone Nintendo**: unico elemento che può fermare il lancio; da risolvere prima di registrare `sixthember.gg` (`SCORCIO = false` in `gen-og-image.mjs` produce l'anteprima senza). Dettaglio: CLAUDE.md «Dove siamo».
- **Metrica gzip** da fissare per il criterio di E (Vite o `gzip -c`: differiscono di ~5 kB).
- **Rework S2**: nel pannello laterale 721–1180 px la seconda cella del cumulativo (verso t2) può stare sotto il pannello (98–174 px coperti): da tastiera si raggiunge, col mouse no. Va bene o serve un'altra soluzione (es. pannello più stretto, o chiudibile senza perdere la prima cella)? «Lanciafiamme» si spezza a metà parola nelle card mosse (già in `modern` a 360 px, ora visibile anche nel laterale): lo correggo in S3?
- **Rework S3**: riga delle condizioni a 360 px in italiano: il caso più lungo («Distortozona · 1 avversario · Nebbioso · Pioggia») si tronca di 47 px (a 414 ci sta; in inglese ci sta): vuoi togliere l'etichetta «Condizioni» sotto i 400 px? Rigenerare `lighthouse:gen` (misura il sito PUBBLICATO: dopo il deploy), `og:gen` (l'anteprima fotografa la matrice, resta la questione delle icone Nintendo) e `layout:gen` (il banco conta 21 «testo tagliato» a 360 px, nomi troncati apposta): quando, e con quale base?
- **GitHub**: descrizione, homepage e topics del repository.
- **Rework S1**: accettare 21 come nuova base di «testo tagliato» a 360 px (nomi troncati apposta) o far ignorare al banco i troncamenti con `title`? Le righe a 360 px restano alte 82–114 px (mockup 61): va bene, o serve un mockup più compatto? Tipo, bordo e HKO nella cella non c'erano mai: li vuoi?

## Decise (14/12/2026)

- Nomi delle mosse tagliati: per ora restano così.
- Niente set pronti per M-C: stagione superata.

## Candidate (dal piano, sezione «Aperto — tutto post-lancio»)
Un rimando per voce; il dettaglio sta nel piano.
- Griglia dei tiri senza fine turno nella soglia; Salt Cure a fine turno (piano, sezione PPP)
- Resti dell'audit vectorlab (LL): `layout:gen` da rigenerare dopo il testo a 12 px; aree 44 px sovrapposte sul tocco, mai provate su un telefono
- Margine del bundle a 0,72 kB (piano, «Aperto», KKK)
- Funzioni nuove di NCP non portate e «stick»/«Gambo» (piano, «Aperto», KKK)
- Learnset per specie e set dalle statistiche d'uso di M-D (piano, «Aperto», KKK)
- Resti dei difetti EEE: gergo inglese in IT (decisione) (piano, sezione GGG)
- Chat 7: PWA — piano in `docs/superpowers/plans/2026-12-12-pwa.md`, quattro decisioni di Simone prima del codice
- Intestazione SPDX di `scripts/ncp/prelude.js` (K)
- Chunk `dati` (321 kB, 77 gzip): `pokemon.json` differito varrebbe ~42 kB gzip, ma serve uno stato di caricamento (decisione e mockup); `latin-ext`
- Prestazioni: `pokemon.json` diviso fra roster e resto (-27 kB), catalogo di lingua fuori dal conto del bundle (piano, sezione LLL)
- Campo `target` in `moves.json` (§1.11), pesi (40 divergenze), 19 specie non mappabili su NCP
- Clone vecchio `~/vgc-overwhelm` fermo su `main` (da sistemare)

## Versioni
Numero `X.Y.Z` (approvato da Simone il 14/12/2026). `X`: squadre salvate o link condivisi non funzionano più come prima. `Y`: funzione o regolamento nuovo. `Z`: solo correzioni.
Si rilascia quando lo decide Simone: versione in `package.json`, «Non ancora rilasciato» del CHANGELOG diventa la sezione della versione, tag `vX.Y.Z`, release su GitHub.
- **0.10.0**: tutto il lavoro dopo la 0.9.0 — rilasciata il 14/12/2026
- **1.0.0**: lancio su `sixthember.gg` (prima: icone Nintendo, prova su telefono)
- **1.1.0**: «Novità» nell'app e PWA

## Idee (backlog)
Una riga con data per ogni idea che Simone propone durante una sessione. Si
scrive qui e si riprende il compito in corso, **senza implementarla**; se
Simone dice di farla subito, prima il piano.
- 2026-11-19 — sessione di analisi dell'aspetto grafico del sito (solo analisi: l'esito è un elenco di difetti e una direzione, più eventuali mockup per vedere cosa migliorare; nessun codice dell'app). Sigla prevista KK, dopo i flussi utente (JJ).
- 2026-12-14 — sistema di versione che aumenta in base alle modifiche, e un «Novità» (what’s new) consultabile nell’app che riepiloga le modifiche.

## Fatte
La cronaca vera è `docs/piano-risanamento.md` (archivio, una sezione `### <sigla>`
per sessione). Qui non si duplica: serve solo l'ultima, per orientarsi.
- Ultima chiusa: **PPP**, 14/12/2026 — il fine turno, trappole comprese, nel KO ovunque (piano, sezione PPP).
- Prima: **MMM**, 14/12/2026 — mosse dell’editor di nuovo su una riga, III annullata (piano, sezione MMM).
- Prima: **KKK**, 14/12/2026 — dati di M-D, set NCP e riferimento aggiornato (piano, sezione KKK).
- Prima: **JJJ**, 14/12/2026 — cerchio del dettaglio a due colori (piano, sezione JJJ).
- Prima: **III**, 14/12/2026 — nomi delle mosse interi nell'editor (piano, sezione III).
- Prima: **HHH**, 14/12/2026 — ritocchi estetici dopo GGG: plurale, avvisi e toast, virgolette e ★ (piano, sezione HHH).
- Prima: **GGG**, 13/12/2026 — difetti medi e minori dei flussi utente: testi italiani, import, SP, set, focus (piano, sezione GGG).
- Prima: **DDD**, 13/12/2026 — test sensibili al carico: minimo di 20 campioni e soglie più strette (piano, sezione DDD).
- Prima: **FFF**, 13/12/2026 — il link condiviso chiede conferma prima di sostituire le squadre salvate (piano, sezione FFF).
- Prima: **EEE**, 13/12/2026 — flussi utente percorsi a mano, corretti i difetti su numeri sbagliati e squadra persa (piano, sezione EEE).
- Prima: **CCC**, 12/12/2026 — minor del rework, ricerca da tastiera, piano PWA (piano, sezione CCC).
- Prima: **BBB**, 12/12/2026 — testi di immunità e mossa che fallisce nel dettaglio (piano, sezione BBB).
- Prima: **ZZ**, 12/12/2026 — Slow Start e stadi di Velocità (piano, sezione ZZ).
- Prima: **YY**, 12/12/2026 — tre difetti minori del telefono: «Fallisce», bollino ①②, pastiglie 5+5 (piano, sezione YY).
- Prima: **AAA**, 12/12/2026 — generatori `ncp:gen` e `forme:gen` idempotenti (piano, sezione AAA).
- Prima: **XX**, 11/12/2026 — resti della vista telefono: pastiglie, bollino ①②, «Fails» (piano, sezione XX).
- Prima: **UU**, 11/12/2026 — nomi veri nelle schede squadra (piano, sezione UU).
- Prima: **SS**, 11/12/2026 — vista telefono dal mockup approvato; resti nel piano, sezione SS.
- Prima: **PP**, 11/12/2026 — sidebar del dettaglio uguale al mockup; resti nel piano, sezione PP.
- Prima: **OO**, 10/12/2026 — rifinitura grafica (piano, sezione OO; resta il vuoto sotto la matrice col danno sommato).
- Prima: **NN**, 10/12/2026 — due bug dall'ispezione di S4 (piano, sezione NN).
- Prima: **S1+S2+S3 del rework** (sigla MM), 10/12/2026 — matrice senza scorrimento, indirizzo `#c=`, dettaglio a tre modi, modificatori per lato, azioni al posto giusto, condizioni su telefono (piano, sezione MM).
