# Try Me — Remotion MV

[简体中文](README.md) | **English**

An animated fan-made music video for Kero Kero Bonito's **"Try Me"** built entirely in [Remotion](https://www.remotion.dev/) (60 FPS · 2560×1440 2K). The repository ships **both a 2D main edition and a parallel true-3D cuboid edition** (4 final MV compositions), a **Clawd 2D & 3D character design overview**, a **full-song visual elements design showcase**, plus the custom multi-track audio annotation workbench and signal-analysis toolchain built to produce it.

The visual identity blends **Pop Manga × KKB Toy Plastic × Geek Terminal Stage**: against a deep indigo stage and a bottom `stdout` lyric terminal, high-saturation Candy Soda colors, dark plum-ink outlines, and snap-lock spring motion bring Clawd's playful self-pitch and human–AI collaboration story to life.

> **Copyright & Open-Source Notice**: Original code, visual designs, and documentation in this repository are licensed under **CC BY 4.0 (Attribution 4.0 International)** — please credit the author and link back to this repository when reusing, adapting, or showcasing this work. The bundled Chinese font (`LXGW Neo XiHei`) is licensed under SIL OFL 1.1. The copyrighted song *"Try Me"* and private audio/reference files are **not** included in this repository. **You can launch Remotion Studio and preview or render every visual composition silently out of the box with zero private assets.**

---

## Visual Preview: Clawd 2D & 3D Overview

> All images below are rendered directly from the Remotion showcase compositions (`ClawdOverview` and `MVElementsShowcase`) in this repository, reflecting the exact live 2D vector and true-3D SVG output.

### 1. 2D Vector Skeleton × True-3D 7-Cuboid Architecture & 9 Eye Expressions

![Clawd 2D Vector × 3D Cuboid Architecture](docs/images/clawd-2d-3d-architecture.png)

### 2. The 4+1 Cast — Main Clawd & Mini Clawd Squad (2D vs. 3D Parity)

![Clawd 4+1 Cast 2D vs 3D Parity](docs/images/clawd-2d-3d-cast.png)

### 3. 8 Signature MV Wearables, Held Props & Poses (2D / 3D Side-by-Side)

![Clawd MV Wearables, Held Props & Signature Poses](docs/images/clawd-2d-3d-props.png)

<details>
<summary><strong>Expand to view MV Visual System & Stage Elements Showcase (MVElementsShowcase)</strong></summary>

#### Dual Visual Language, Candy Soda Palette & Stage Infrastructure

![MV Visual System & Stage Infrastructure](docs/images/mv-elements-system.png)

#### Act I · Verse 1 Interactive Props (L002–L065)

![MV Elements Act I Verse 1](docs/images/mv-elements-act1.png)

#### Act V · Finale Achievement Cards, RÉSUMÉ Stamp & Curtain Call (L051–L063)

![MV Elements Act V Finale](docs/images/mv-elements-finale.png)

</details>

---

## Remotion Compositions

After running `npm run dev`, compositions are organized into three folders in Remotion Studio:

### 1. Final MV Editions (`MV-Final` · 2560×1440 · 60 FPS)

| Composition ID | Edition | Description |
| --- | --- | --- |
| `TryMeVerse1MV` | 2D Main · Original | Complete 2D MV with 4s pre-show lead-in, bottom terminal lyrics, and 952-hit percussion popups |
| `TryMeVerse1MV-CN` | 2D Main · CN Notes | Adds `// 中文` lyric annotations inside the terminal using the bundled `LXGW Neo XiHei` font |
| `TryMeVerse1MV-3D` | 3D Parallel · Original | Shares the exact POV camera, stage, and pose contract with 2D, switching Clawd and all mini agents to true-3D 7-cuboid flat-shaded SVG models |
| `TryMeVerse1MV-3D-CN` | 3D Parallel · Director's Cut | 3D edition + terminal CN notes + top-right `DirectorNoteCard` commentary explaining each section's choreography and references |

### 2. Clawd 2D & 3D Character Showcases (`Clawd-2D-3D`)

| Composition ID | Duration | Description |
| --- | --- | --- |
| `ClawdOverview` | 15s (900f) | **Complete 2D & 3D Character Sheet**: 2D `16×10` blueprint × 3D 7-cuboid orbit, all 9 eye states + overheat flush, 4+1 cast 2D/3D parity, and 8 MV props/actions side-by-side |
| `ClawdBasic` | 6s (360f) | 1:1 original proportions, `16×10` grid, terminal ASCII prototype (`▐▛███▜▌ / ▝▜█████▛▘ / ▘▘ ▝▝`), and 6 foundational body actions |
| `ClawdVerse1Body` | 6s (360f) | Verse 1 narrative body action library (A1–A9) with live stage-envelope progress bars |
| `Clawd3DOrbitLab` | 12s (720f) | 360° horizontal orbit, pitch sweep, diagonal 4-leg gait occlusion check, and 6-angle volumetric contact sheet |
| `Clawd3DActionsLab` | 8s (480f) | 3×3 grid reviewing all major 2D interactions on the 3D body (wave, tilt-invite, walk, bounce, book, keyboard, trumpet, Dab, peek & reach) |

### 3. MV Visual Elements Design Showcases (`MV-Design-Showcase`)

| Composition ID | Duration | Description |
| --- | --- | --- |
| `MVElementsShowcase` | 24s (1440f) | **6-Chapter Full-MV Elements Board**: renders the actual MV components live across the visual system, stage infrastructure, and Acts I–V |
| `FullSongPercussion` | Full song | Standalone visualizer for the confirmed 952-hit 4-voice percussion score (Clap, Snare, Hi-Hat/Cymbal, Kick) |

See [docs/design-showcase.md](docs/design-showcase.md) and [docs/mv-modules.md](docs/mv-modules.md) for the visual/module index, and **[docs/script.md](docs/script.md)** for the complete act-by-act, phrase-by-phrase full-film production script & Easter-egg guide (in Chinese).

---

## Quick Start

### 1. Prerequisites & Install

- Node.js `^20.19.0 || ^22.13.0 || >=24`
- *(Optional, only for local audio analysis & final-chorus smooth splice)* [`uv`](https://docs.astral.sh/uv/) + Python 3.12

```bash
npm ci
```

### 2. Launch Remotion Studio (Silent Preview Out of the Box)

```bash
npm run dev
```

Without private audio files, all MV and showcase compositions automatically fall back to **silent visual preview mode** so you can explore every 2D/3D animation and design board immediately.

### 3. (Optional) Sync with Your Own Legally Purchased Audio

Support the artists by purchasing the lossless track from Bandcamp:
**[Kero Kero Bonito — *Bonito Generation* (Bandcamp)](https://kerokerobonito.bandcamp.com/album/bonito-generation)**

Place the FLAC file into the gitignored private directory:

```text
public/private/audio/try-me.flac
```

To generate the sample-aligned smooth final-chorus splice (`D047`):

```bash
uv sync
uv run python tools/audio-analyzer/repair-final-chorus.py
```

If the derived splice track is absent, the MV automatically falls back to two-segment playback from the original FLAC; if the private avatar (`public/private/images/levent-avatar.png`) is absent, collaboration cards automatically render a built-in SVG avatar.

### 4. Render Videos

Render any final MV edition or design showcase from the root using the `@try-me/mv` workspace (outputs go to gitignored `out/`):

```bash
# 2D editions
npx --workspace @try-me/mv remotion render TryMeVerse1MV ../../out/try-me-2d.mp4
npx --workspace @try-me/mv remotion render TryMeVerse1MV-CN ../../out/try-me-2d-cn.mp4

# 3D editions
npx --workspace @try-me/mv remotion render TryMeVerse1MV-3D ../../out/try-me-3d.mp4
npx --workspace @try-me/mv remotion render TryMeVerse1MV-3D-CN ../../out/try-me-3d-cn.mp4

# Clawd 2D/3D Overview & MV Visual Elements Showcase
npx --workspace @try-me/mv remotion render ClawdOverview ../../out/clawd-overview.mp4
npx --workspace @try-me/mv remotion render MVElementsShowcase ../../out/mv-elements-showcase.mp4
```

### 5. Audio Annotation Workbench & Verification Checks

```bash
# Launch the local multi-track waveform annotator (http://127.0.0.1:4321)
npm run annotate

# Run all tests (MV rhythm/terminal tests + annotator tests + batch API tests)
npm test

# ESLint + TypeScript typecheck
npm run lint

# Verify git index privacy boundaries (no audio, private dirs, or outputs staged)
npm run check:repo
```

---

## Repository Structure

```text
apps/
  mv/                    Remotion MV & design showcase app (@try-me/mv)
    src/
      animation/clawd/   Clawd skeletal pose solver, action library & easing primitives
      components/clawd/  Clawd 2D vector & 3D 7-cuboid renderers, faces, outfits & 4-mini squad
      components/        Stage infrastructure (terminal, note highway, spotlight, percussion) & props
      performances/      Full-song choreography (Intro → Verse 1 → Chorus 1 → Verse 2 → Riemann → Finale)
      scenes/            4 final MV compositions + Clawd 2D/3D & MV elements showcases
      styles/            POP_PALETTE Candy Soda swatches & bundled font loader
      timeline/          Beat grid, lyrics & 952-hit percussion execution timelines
  annotator/             Local WaveSurfer multi-track timeline & script workbench (@try-me/annotator)
packages/
  shared/                Shared seconds/frames time-mapping utilities & types (@try-me/shared)
annotations/             Unified multi-track timeline JSON & Agent collaboration brief
tools/
  annotator/             Batch timeline read/preview/apply CLI (project-cli.ts)
  audio-analyzer/        Audio verification, final-chorus smooth splice, drum-score export & MV tests
  design/                SVG generator scripts for annotator & storyboard diagrams
  repo-guard/            Git index privacy guard (check-repo.ts)
public/
  assets/fonts/          Bundled open-source Chinese font (LXGW Neo XiHei, SIL OFL 1.1)
  private/               Local-only audio & private assets (gitignored)
docs/                    Design showcase index, preview images, scripts, storyboards, asset registry & decisions
local/                   Local analysis outputs & working copies (gitignored)
out/                     Rendered videos & verification stills (gitignored)
```

---

## Documentation

- **[Full-Film Production Script (docs/script.md)](docs/script.md)**: Complete hierarchical screenplay (Prologue + Acts I–V) synced 1:1 with the final code, covering dual timestamps, phrase-level choreography, props, and cross-act callbacks/Easter eggs (Chinese).
- [Design & Character Showcase Index](docs/design-showcase.md): Clawd 2D/3D architecture and full-MV visual elements guide.
- [MV Reusable Modules Reference](docs/mv-modules.md): Motion primitives, skeletal rig capabilities, 4-mini squad roster, and stage building blocks.
- [Asset & License Registry](docs/assets.md): Public vs. private runtime asset boundaries.
- [Decision Log](docs/decisions.md): Creative, visual, timing, and engineering decisions (D001–D051).
- [Annotator Workbench Spec](docs/annotator/README.md) & [Agent Batch API](docs/annotator/agent-api.md): Multi-track timeline workbench architecture and batch protocol.

---

## License & Credits

- **Original code, visual designs & documentation**: [Creative Commons Attribution 4.0 International (CC BY 4.0)](LICENSE). When using, adapting, showcasing, or redistributing this work, please attribute **`ArcadiaLin`**, link to `https://github.com/ArcadiaLin/try-me` and the CC BY 4.0 license, and indicate if changes were made (see also [CITATION.cff](CITATION.cff) or GitHub's *"Cite this repository"* button).
- **LXGW Neo XiHei v1.309**: SIL Open Font License 1.1 ([public/assets/fonts/LXGWNeoXiHei-OFL.txt](public/assets/fonts/LXGWNeoXiHei-OFL.txt)).
- **Feather Icons** (annotator visibility/lock icons): MIT License, copyright & license preserved inline in `apps/annotator/web/src/components/StateIcon.tsx`.
- **Music & Third-Party Trademarks**: *"Try Me"* by Kero Kero Bonito (from [*Bonito Generation*](https://kerokerobonito.bandcamp.com/album/bonito-generation)) remains the copyright of its respective rights holders and is not distributed in this repository. Clawd is inspired by the Claude Code terminal mascot and is used here strictly for a personal, non-commercial fan project.
