# Avventura Grafica — Template

Motore generico per avventure grafiche interattive (Vite + React), pensato per essere riutilizzato per ogni nuovo cliente tramite il pulsante **"Use this template"** di GitHub.

## Onboarding di un nuovo cliente

1. Clicca **"Use this template"** su questa repo per crearne una nuova e indipendente.
2. Sostituisci il contenuto di `src/config/story.json` con la storia del cliente (titolo, personaggi, capitoli, dialoghi, scelte). Per i formati più avanzati — bivi che si richiudono, banner/checklist per trofei e missioni, oggetti (`items`) con immagine e didascalia — la guida dettagliata su come strutturarli è in `CLAUDE.md` ("Story data shape" e "Building story.json from a raw script"); se lavori con Claude Code puoi anche incollargli direttamente la sceneggiatura grezza del cliente e farglielo costruire.
3. Imposta il campo `"package": 1 | 2 | 3` in `story.json` in base al pacchetto acquistato dal cliente (vedi sotto).
4. Aggiungi gli asset del cliente (immagini, video, audio) dentro `public/`, nelle sottocartelle `images/`, `videos/`, `audio/`, e referenziali dai percorsi dentro `story.json`.
5. Aggiorna anche `index.html`: `<title>`, `og:title`, `og:description` con titolo/sottotitolo del cliente — **non si aggiornano da soli** leggendo `story.json`, perché i crawler di WhatsApp/Facebook (che generano l'anteprima quando si condivide il link) non eseguono JavaScript e leggono solo l'HTML statico. Il titolo della scheda del browser invece *si aggiorna automaticamente* da `story.json` a runtime, quello in `index.html` è solo il valore visto dai crawler/prima del caricamento.
6. Non serve modificare nessun componente in `src/components/` — leggono tutto da `story.json`.
7. Testa in locale:
   ```
   npm install
   npm run dev
   ```
8. Fai il deploy (es. Vercel/Netlify) puntando al branch principale.

## Pacchetti (`story.json` → `package`)

Il campo `"package"` in `story.json` attiva/disattiva alcune feature tramite `src/config/features.js`:

| Pacchetto | Selezione capitoli dalla home | Versione mobile | Video nei dialoghi |
|---|---|---|---|
| 1 | ✅ | ✅ | ❌ |
| 2 | ❌ | ❌ (schermata "versione mobile non disponibile") | ❌ |
| 3 | ✅ | ✅ | ✅ |

Un dialogo con `type: "video"` in un pacchetto che non include i video viene mostrato semplicemente come testo normale (nessun errore).

## Asset pesanti → Git LFS

Questa repo traccia già via Git LFS i formati media pesanti (vedi `.gitattributes`): `.mp4`, `.mov`, `.png`, `.jpg`, `.jpeg`, `.mp3`, `.wav`. Basta `git add` come al solito: LFS si attiva in automatico per questi file. Se cloni la repo su una macchina nuova, assicurati di avere `git-lfs` installato (`git lfs install`) prima del clone.

## Struttura

- `src/components/` — motore del gioco (non toccare per onboarding standard)
- `src/config/story.json` — **unico file da sostituire** per una nuova storia
- `public/` — asset statici (immagini, video, audio) del cliente
