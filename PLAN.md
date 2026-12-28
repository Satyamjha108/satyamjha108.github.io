# Architecture & Security Plan: satyamkumar.me

## 1. Objective
Redesign `satyamjha108.github.io` (`https://satyamkumar.me/`) into a personal, 3D-interactive portfolio built around architectural minimalism, real product case studies, and zero AI-template tropes.

## 2. Design System & Inspirations
- **Inspirations**:
  - `threeui.com` (KAGE / RASTER RUN): Atmospheric receding monolith portal frames paired with a displaced raster-horizon field in Three.js, responding smoothly to pointer parallax and scroll depth.
  - `tasteskill.dev`: Disciplined typography, intentional whitespace, clean modular ES architecture, zero bloated frameworks, responsive audit gates.
  - `gsap.com`: Choreographed hero reveal, masked role cycling, 3D perspective door swings, scroll-linked timeline progression, and smooth transitions paired with native `@view-transition`.
  - `21st.dev`: Customized sharp-cornered native `<dialog>` project brief sheet, debounced/paginated archive search, semantic skeleton loaders.
- **Color Palette (Warm Architectural Darkroom, Zero Pure White, Zero Purple/Neon)**:
  - `--bg-void: #11110E` (warm matte obsidian ground)
  - `--bg-plane: #181713` (elevated architectural plate)
  - `--bg-panel: #201F1A` (active surface / dialog)
  - `--rule: #2F2D25` (1px structural hairline)
  - `--rule-strong: #4A463B` (active/hover hairline)
  - `--ink: #EAE6DC` (warm bone text, contrast > 14:1 on `#11110E`)
  - `--ink-muted: #A39E91` (secondary text, contrast > 6.5:1 on `#11110E`)
  - `--accent: #C86D3B` (burnished copper / darkroom terracotta)
  - `--accent-ink: #11110E` (ink on solid copper CTAs)
  - `--sage: #7F8F7D` (quiet mineral status tone)
- **Light Mode Variant** (`prefers-color-scheme: light` / manual toggle):
  - Warm archival linen `#ECE7DC` ground, `#E2DCD0` planes, `#171612` charcoal ink (never pure `#FFFFFF`).
- **Typography (Banned: Inter, Geist, Space Grotesk)**:
  - Display Serif: `Newsreader` (optical serif)
  - Body / UI Sans: `Instrument Sans`
  - Archival Index Mono: `IBM Plex Mono`
- **Geometry**:
  - `border-radius: 0px` across structural components, buttons, doors, media frames, dialogs, and inputs.
  - Zero drop shadows, zero backdrop blur / liquid glass, zero harsh gradients, zero radial orbs, zero dot grids.

## 3. Project File Layout
```
satyamjha108.github.io/
├── index.html                  # Homepage: Hero + Role Cycle, 4 Interactive Doors, Timeline 2026->2022, Archive, Start Project Dialog
├── styles.css                  # Shared architectural design tokens, layout, 3D door CSS, skeleton states, print/a11y rules
├── privacy.html                # Privacy Policy (styled consistently, zero trackers)
├── terms.html                  # Terms of Service (styled consistently, MIT/as-is disclosures)
├── work/
│   ├── phone-link-mac.html     # Real screenshots (macOS + Android + GIF) & PeerGuard security teardown
│   ├── tare-suite.html         # Real renders + ~70 GiB APFS teardown table & SafetyGuard invariants
│   ├── maclink-hotspot.html    # 5 GHz AWDL bridge modes, RAM-only kernel safety guarantee
│   ├── campus-os.html          # Hybrid BM25 + Dense RRF RAG & academic workflows
│   ├── edge-vision-mlops.html  # FP32 vs INT8 quantization table & ADWIN/PSI drift engine
│   └── sentinel-devops-agent.html # LangGraph + network-disabled Docker sandbox architecture
├── js/
│   ├── data.js                 # Grounded structured data: projects, doors, timeline (2026->2022), archive
│   ├── logger.js               # Structured client event logger + AbortController fetch wrapper (5s timeout)
│   ├── scene3d.js              # Vendored Three.js KAGE monolith + RASTER RUN displaced terrain (pauses off-screen / reduced motion)
│   └── app.js                  # GSAP choreography, role cycle w/ pause control, 3D doors, scroll timeline, debounced paginated archive, optimistic bookmarks, validated project brief dialog, skeleton loaders
├── vendor/
│   ├── three.module.min.js     # Pinned local Three.js module (zero external script CDN)
│   ├── gsap.min.js             # Pinned local GSAP core
│   └── ScrollTrigger.min.js    # Pinned local GSAP ScrollTrigger
├── assets/
│   ├── *.webp + fallback jpg/png
│   ├── favicon-64.png          # Compact favicon (replaces 1.1 MB AppIcon-1024 on initial load)
│   ├── contributions.json      # Live GitHub contribution snapshot
│   └── demo.gif                # Real Phone Link Android companion recording
├── scripts/
│   └── security_scan.py        # Automated scan: secrets, unsafe sinks, inline JS handlers, external scripts, AI tropes
├── tests/
│   └── test_site.py            # Automated verification written BEFORE implementation (30-trope audit, HTML links, assets, CSP, legal pages, sitemap)
├── PLAN.md
├── MEMORY.md
├── AGENTS.md
├── SECURITY.md
└── PRODUCTION_READINESS.md
```

## 4. Security & Backup Model (First Priority)
1. **Strict CSP**: `default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com 'unsafe-inline'; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self' mailto:;`
2. **Vendored JS Only**: `three`, `gsap`, and `ScrollTrigger` ship locally inside `./vendor/` so zero third-party script hosts execute code on `satyamkumar.me`.
3. **Zero Unsafe DOM Sinks**: No `innerHTML` with user or untrusted strings; DOM nodes built with `createElement` + `textContent`.
4. **Validated Project Inquiry Dialog**: Strict client-side schema validation (name, email regex, scope allowlist, message length bounds), honeypot field, and 30-second client-side rate limit cooldown. Constructs a sanitized `mailto:` link and copyable brief (no fake backend endpoints, no exposed API keys).
5. **Automated Backups & Rollback**: CI packages a timestamped static snapshot archive + `SHA256SUMS.txt` artifact on every main build; rollback is a deterministic `git revert` + redeploy.
6. **Honest Static Scope**: Backend-only controls (Redis, Argon2id, SQLi, RBAC, DB replicas, job queues, auto-scaling, OTel backend) do not run on static GitHub Pages. They are documented explicitly in `PRODUCTION_READINESS.md`.
