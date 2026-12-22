# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A generic, reusable graphic-adventure/visual-novel engine (Vite + React 19). It is used as a **GitHub template**: for each new client, someone clicks "Use this template" to create an independent repo, then customizes only the story content and assets — not the engine code.

## Commands

```
npm install      # install dependencies
npm run dev       # start Vite dev server
npm run build     # production build to dist/
npm run preview   # preview the production build
npm run lint      # eslint .
```

There is no test suite/runner configured in this repo.

## Architecture

**The entire game is data-driven from `src/config/story.json`.** Components in `src/components/` are the generic "engine" and are not meant to be modified for a normal client onboarding — only `story.json` and the assets it references under `public/` change. See `README.md` for the full onboarding checklist (new repo from template → replace `story.json` → add assets under `public/images|videos|audio/` → test → deploy).

### Story data shape (`src/config/story.json`)

- Top level: `title`, `subtitle`, `backgroundMusic`, `landingPageUrl`, `homeBackground`, `characters`, `chapters`.
- `landingPageUrl`: a fixed link back to the template's own service landing page (not client-specific — the same URL across every client repo built from this template). When non-empty, `HomePage` and `EndScreen` each render a "Visita il sito" button linking to it (opens in a new tab); when empty, the button is omitted entirely rather than rendering a dead link.
- `characters`: map of character key → `{ name, image }`. Referenced by dialogue entries via the `character` key.
- `items`: optional, same shape as `characters` (`{ name, image }`), for inanimate things rather than speakers — e.g. an item obtained during the story. Referenced via the optional `item` key on any dialogue entry; when present it takes priority over `character` for what `GameContainer` shows in the character-display area (via `ItemIcon.jsx` instead of `CharacterIcon`), independent of the entry's `type` or dialogue box text. Unlike `CharacterIcon` (image *or* name as a placeholder), `ItemIcon` always shows the caption (`item.name`) and the image on top of it when one exists — items don't "speak", so the name is the point, not a stand-in for missing art.
- `chapters`: ordered array. Each chapter has `id`, `title`, `background`, `dialogues`, and optionally `choices`.
- `chapter.selectable`: optional, defaults to `true`. Set to `false` to hide a chapter from the "Capitoli" picker in `HomePage` while still playing through it normally mid-game — used for the second half of a chapter that was split in two (see "one level of branching per chapter" below), so the picker never drops a player mid-scene, past a choice they never made.
- `background` (chapter-level) and `homeBackground` (top-level) each accept either a plain path string (same image on every device) or `{ desktop, mobile }` (different image per breakpoint, picked via `<picture>`/`<source media>` at `max-width: 768px` in `BackgroundImage.jsx` — no JS viewport detection).
- `dialogues`: ordered array of entries with a `type`. `character` is optional on any entry — omit it for lines nobody actually speaks (sound effects, phone/transition captions like "📞 Nessuna risposta."); `DialogueSystem` drops the `with-title` name tab entirely when there's no `character`, rather than inventing a "Narratore" speaker for things that aren't narration.
  - `"dialogue"` — plain line, shows a "Avanti" (Next) button to advance.
  - `"question"` — has a `choices` array (`{ text, next }`); rendered as buttons. `next` is a key into the chapter's `choices` map, which swaps in a different dialogue array branch (via `GameContainer.handleChoice`). The engine supports only **one level of branching per chapter** — once a branch array ends, the next chapter plays regardless of which branch was taken, there's no "return to the main flow" within the same chapter. If the script needs a bivio that reconverges into shared content afterward, split that chapter into two consecutive chapters with the **same `title`** (invisible seam to the player): the first ends on the `question`, the second (`selectable: false`) holds the shared continuation — reaching the end of any branch naturally advances into it.
  - `"video"` — has `videoPath`; `DialogueSystem` renders `VideoPlayer` instead of advancing via a button, and auto-advances when the video ends (or errors — see `VideoPlayer` below). If `videoPath` is empty (asset not delivered yet), it's treated as a no-op dialogue line instead of rendering `VideoPlayer` — shows a "🎬 Video non ancora disponibile." placeholder and the normal Avanti/Indietro nav, so an unfilled placeholder never soft-locks the player behind a blank fullscreen overlay with nothing to interact with.
  - `"image"` — has `imagePath`; `DialogueSystem` renders `ImageViewer` (a framed, non-modal overlay like `Banner`/`Checklist`) in place of the normal text box, but — unlike `"video"` — the Indietro/Avanti nav stays active underneath since a still photo has no "ended" event to auto-advance on. If `imagePath` is empty, falls back to the normal text box showing a "📷 Foto non ancora disponibile." placeholder.
  - `"banner"` — no `character`; `DialogueSystem` renders it via `Banner.jsx` in place of the normal text box. Shape: `{ text, variant? }`, `variant` ∈ `"success"` (default) | `"alert"`. For single-line emphasis: achievements, items recovered, warnings, endings unlocked.
  - `"checklist"` — no `character`; renders via `Checklist.jsx`, same presentation mechanism as `"banner"`. Shape: `{ title, text?, items: [{ text, status? }] }`, `status` ∈ `"pending" | "done" | "failed" | "unknown"` (shows ⬜/✅/❌/❓) or omitted (plain bullet — e.g. a stat card with no pass/fail state). For mission checklists, status recaps, item/stat cards.
- Reaching the end of a chapter's dialogue array calls `onDialoguesComplete` → advances to the next chapter index, or calls `onGameComplete` (→ `App` switches to the `EndScreen`) if on the last chapter.

### Building `story.json` from a raw script

When the user hands over raw story content — a block of pasted dialogue, character lines, scene notes, branching choices, not already structured as JSON — and asks to turn it into the game, generate `src/config/story.json` directly from it instead of asking them to pre-format it. Process:

1. **Characters**: scan for every distinct speaker name. Add one entry per name to `characters` (key = exact name as it appears, `name` = same string, `image: ""`). Asset paths are filled in later during onboarding (see `README.md`), not at this stage.
2. **Chapters**: split wherever the user marks a break (explicit headers like "Capitolo N", a scene change, or similar). If there's no explicit split at all, ask how they want it divided rather than guessing — chapter boundaries drive navigation (`GameContainer.handleNextChapter`) and the chapter-selection list in `HomePage`. Each chapter needs `id` (sequential), `title`, `background: ""`, `dialogues`.
3. **Dialogue lines**: give each a unique sequential `id` and `type: "dialogue"` by default.
4. **Branching points**: if the script marks a choice/bivio, convert it to `type: "question"` with a `choices` array (`{ text, next }`), and put each branch's continuation under that chapter's `choices` map, keyed by a short slug you invent for `next` (e.g. `"good-choice"`, matching the convention already in the sample data). The engine only supports **one level of branching per chapter** (`GameContainer.handleChoice` swaps the whole dialogue array once, see `chapter.selectable` above) — if the script has multiple sequential decisions, or a bivio that **reconverges** into shared content afterward, split into separate chapters at each decision point instead of nesting choices (same `title` across the split, second half `"selectable": false`). Watch for branches that aren't independent — if the script says something like "branches A and B also go through B's content before continuing," duplicate that shared snippet into each branch's array; the engine has no way to let one branch jump into another's content.
5. **Video cues**: if the script marks a point where a video plays, use `type: "video"` with `videoPath: ""` (filled in once the actual file arrives) — this type is a no-op unless the client's `package` includes videos (see feature flags below).
6. **UI/system moments** (achievement unlocked, item recovered, warning, mission checklist, stats card — not spoken by any character) → `type: "banner"` or `type: "checklist"` (see dialogue types above), not plain narrator text. If the moment is specifically about an **object** the story mentions getting/showing (not a speaking character), also add an `items` entry for it (same convention as `characters`: key, `name`, `image: ""`) and set `"item": "<chiave>"` on that dialogue entry — it can sit alongside a `"banner"`/`"checklist"` or a plain `"dialogue"`.
7. **Pure scene directions** (camera/set descriptions with no speaker, e.g. "la cucina, decorazioni natalizie...") are not dialogue — leave them out of `story.json` entirely and list them back to the user as background-art references instead, rather than forcing them into a narrator line.
8. Leave `backgroundMusic`, `landingPageUrl`, `homeBackground`, and `package` untouched if already set; ask for `package` (1/2/3) only if this is the first time `story.json` is being written for this client, or if the content requires a feature (e.g. videos) the current `package` doesn't include. `landingPageUrl` in particular is never client-specific — don't change or clear it when regenerating `story.json` from a new script.
9. All dialogue text, character names, and choice labels stay in Italian (see Language note below) unless the user's script is in another language.
10. If anything is genuinely ambiguous for steps 2 or 4 (where to split, whether branches reconverge) — ask, don't guess; getting chapter structure wrong is expensive to unwind across dozens of dialogue entries. For everything else, make a reasonable call and move on.
11. After writing the file, validate referential integrity before reporting done: every `character` used by a dialogue exists in `characters`, every `item` exists in `items`, every `next` in a `question` has a matching key in that chapter's `choices`, no duplicate `id`s. A throwaway Node script (`require('./src/config/story.json')` + a few loops) catches mistakes that are easy to make by hand across a long script and easy to miss by eye.

This produces only the **content structure** — asset paths (`image`, `background`, `videoPath`, `backgroundMusic`, `homeBackground`) stay empty strings until the client's actual media arrives; wiring those up is the next onboarding step, not part of this one.

### Package-based feature flags (`src/config/features.js`)

The template is sold as 3 packages with different feature sets. `story.json` has a top-level `"package": 1 | 2 | 3` field; `features.js` maps it to `{ chapterSelection, mobileView, videos }` booleans (package 1: chapters + mobile, no video; package 2: none of the three; package 3: all three). Components import `{ features }` from this module to gate: `HomePage` hides the "Capitoli" button when `!features.chapterSelection`; `DialogueSystem` falls back to plain text (no `VideoPlayer`) for `type: "video"` dialogues when `!features.videos`; `App` renders `MobileBlocked` (a black full-screen "versione mobile non disponibile" overlay, CSS-gated to `max-width: 768px`) when `!features.mobileView`, regardless of which screen is active.

### Component flow

- `App.jsx` switches between three screens via a `screen` state (`'home' | 'game' | 'end'`): `HomePage` (title screen), `GameContainer` (the actual playthrough), `EndScreen` (shown via `onGameComplete` after the last chapter, with `ShareButton` + a way back home). No router.
- `GameContainer` is the orchestrator: owns `currentChapter` and `currentDialogues` state, reads chapter data directly from the imported `story.json`, renders `BackgroundImage`, `CharacterIcon`, `DialogueSystem`, and `AudioPlayer`. It receives an `initialChapter` prop (plain array index into `gameConfig.chapters`, not `chapter.id`) from `HomePage`'s "Capitoli" picker — keep that in mind when reordering chapters or renumbering `id`s, since the picker's `onStartFromChapter(index)` passes the filtered array's original index, not the `id`.
- `DialogueSystem` owns the per-chapter dialogue index and decides what to render based on `dialogue.type` (text+Next button / choices / VideoPlayer). It calls back up to `GameContainer` via props (`onChoice`, `onVideoStart/End`, `onDialoguesComplete`, `onDialogueIndexChange`) rather than owning global game state.
- `AudioPlayer` is driven by a `shouldPlay` boolean computed in `GameContainer` as `!isVideoPlaying` — background music auto-pauses only while a video is playing (loops otherwise, including during choice prompts).
- `ShareButton` (used by both `HomePage` and `EndScreen`) tries `navigator.share({ title, url })` first (native OS share sheet); if unavailable, it generates a QR code client-side (`qrcode` package, `QRCode.toDataURL`) pointing at `window.location.href` and shows it in an overlay with a "copy link" fallback — no third-party API call.
- `VideoPlayer` plays inside a centered, framed overlay (`nes-container` styling, scaled to the video's own aspect ratio) rather than jumping to fullscreen; fullscreen is only entered if the user taps the native video controls. Calls `onEnded` (advances the dialogue, exits fullscreen if active) on both normal completion and load errors (broken `videoPath`), so a bad video file doesn't softlock the dialogue.
- `CharacterIcon` and `BackgroundImage` are presentational; both silently render nothing/placeholder when given an empty path, since client `story.json` starts with empty string asset paths. `BackgroundImage` also accepts the `{ desktop, mobile }` shape described above. `ItemIcon` renders in the same character-display area instead of `CharacterIcon` when the current dialogue has an `item` (see `items` above); it silently skips the image when empty but always shows the caption.
- `ImageViewer` shows a `type: "image"` dialogue's photo (see above) in a non-modal `<dialog>` overlay, same mechanism as `Banner`/`Checklist`.
- Every component that turns a `story.json` path into a real `src`/`srcSet` (`BackgroundImage`, `CharacterIcon`, `ItemIcon`, `AudioPlayer`, `VideoPlayer`, `ImageViewer`) runs it through `withBase()` (`src/utils/assetPath.js`) first. `story.json` paths are root-absolute (`/images/...`) because the app has historically lived at the domain root (Vercel/Netlify); `withBase` prepends `import.meta.env.BASE_URL` so the same paths also resolve correctly when deployed under a subpath (e.g. GitHub Pages' `username.github.io/repo/`, configured via `base` in `vite.config.js`). `index.html`'s own public-asset references (favicon, built JS/CSS) don't need this — Vite rewrites those automatically at build time.
- `Banner` and `Checklist` are rendered by `DialogueSystem` in place of the normal text box for `type: "banner"`/`"checklist"` entries (see dialogue types above). Each wraps its content in a native `<dialog>` (nes.css `.nes-dialog` styling) opened non-modally via `dialog.show()` — not `showModal()`, which would make the rest of the page (including the Indietro/Avanti nav) inert. A `pointer-events: none` full-screen dimming layer sits behind the card, and `.dialogue-nav-buttons` is raised above it via `z-index` so the nav row stays undimmed and interactive in its normal position, exactly as for any other dialogue type.

### Styling

Each component has a co-located `.css` file (no CSS modules — plain global-ish class names). UI chrome (dialogue box, buttons) uses `nes.css` (retro 8-bit NES-style UI kit) classes like `nes-container`, `nes-btn`; Bootstrap is also a dependency.

### Assets and Git LFS

Heavy media (`*.mp4 .mov .png .jpg .jpeg .mp3 .wav`) is tracked via Git LFS per `.gitattributes`. Clients' assets live under `public/images/`, `public/videos/`, `public/audio/` and are referenced by relative/absolute path strings inside `story.json` (e.g. `chapter.background`, `dialogue.videoPath`, `character.image`, `backgroundMusic`, `homeBackground`). A machine cloning this repo needs `git lfs install` before cloning for these to resolve correctly.

### Language note

All in-repo content (story text, UI strings like "Avanti", code comments, commit messages) is in Italian. Match that when editing `story.json` or user-facing strings unless told otherwise.
