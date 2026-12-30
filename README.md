<div align="center">

<a href="https://satyamkumar.me/">
  <img src="./assets/og-studio.png" alt="Satyam Kumar independent studio card: four shipped open-source products" width="100%" />
</a>

# Satyam Kumar (`satyamkumar.me`)

**Independent macOS, Android, and local-first AI studio · B.Tech AI &amp; ML at Sandip University, Nashik (2026 to 2030)**

*Four shipped open-source products, zero cloud relays, zero telemetry.*

<p>
  <a href="https://satyamkumar.me/"><img src="https://img.shields.io/badge/studio-satyamkumar.me-5F8F6D?style=flat-square&labelColor=11110E" alt="Live Studio" /></a>
  <a href="https://github.com/Satyamjha108/satyamjha108.github.io/actions"><img src="https://img.shields.io/github/actions/workflow/status/Satyamjha108/satyamjha108.github.io/deploy.yml?style=flat-square&label=ci%20%2B%20deploy&color=5F8F6D&labelColor=11110E" alt="Deploy Status" /></a>
  <img src="https://img.shields.io/badge/csp-strict%20%2F%200%20cdns-11110E?style=flat-square&labelColor=201F1A" alt="Strict CSP" />
  <img src="https://img.shields.io/badge/license-MIT-5F8F6D?style=flat-square&labelColor=11110E" alt="MIT License" />
</p>

</div>

---

## The Shelf

Every flagship serves under `https://satyamkumar.me/` in one shared editorial system (`Newsreader`, `Instrument Sans`, `IBM Plex Mono`, Obsidian `#11110E` / Paper `#ECE7DC`, `0px` corners, zero blur, zero drop shadows). Each release owns one risograph ink:

| Product | Ink | Version | One-liner | Live Site | Case Study |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Mac Digital Wellbeing** | Copper `#C86D3B` | `v0.3.0` | Exact foreground screen time and kernel nanojoule battery attribution with a published residual (Swift 6 + Blood `0.0.27` + 2.0 KB WASM) | [Site](https://satyamkumar.me/mac-digital-wellbeing/) | [Read](https://satyamkumar.me/work/mac-digital-wellbeing.html) |
| **Tare Suite** | Ochre `#D4962A` | `v1.1.0` | Trash-first macOS, iOS, and Android storage cleaner with local Ollama duplicate auditor and companion CLI | [Site](https://satyamkumar.me/tare-mac/) | [Read](https://satyamkumar.me/work/tare-suite.html) |
| **Phone Link for Mac** | Cobalt `#2E6FA3` | `v2.0.0` | Local Wi-Fi Android-to-macOS mirroring, SMS inbox, calls, and files with zero cloud servers | [Site](https://satyamkumar.me/phone-link-mac/) | [Read](https://satyamkumar.me/work/phone-link-mac.html) |
| **MacLink Hotspot** | Vermilion `#C84B3E` | `v1.3.0` | Five-mode USB and 5 GHz AWDL internet bridge (Modes 02 to 04 stock; Mode 01 rooted Snapdragon / KernelSU) | [Site](https://satyamkumar.me/maclink-hotspot/) | [Read](https://satyamkumar.me/work/maclink-hotspot.html) |

Additional engineering case studies hosted on this hub:
- [CampusOS](https://satyamkumar.me/work/campus-os.html): attendance planner, CGPA simulator, and Hybrid RAG Studio.
- [Sentinel DevOps Agent](https://satyamkumar.me/work/sentinel-devops-agent.html): LangGraph PR reviewer, secret redaction, and isolated Docker sandboxes.
- [Edge Vision MLOps](https://satyamkumar.me/work/edge-vision-mlops.html): INT8 ONNX quantization and ADWIN/PSI drift watchdog.

---

## How I Build

1. **Native first:** SwiftUI + IOKit/IOReport on macOS, Kotlin + Material 3 on Android, Blood `0.0.27` where lean zero-dependency math matters. No Electron wrappers.
2. **Local-first by default:** zero cloud relays, zero tracking cookies, zero analytics scripts, and owner-only `0600` local logs where persistence is needed.
3. **Numbers carry their test conditions:** every benchmark states its hardware, corpus, or cache state. Future features are labeled `PLANNED` until the code ships.
4. **Editorial design discipline:** `Newsreader` + `Instrument Sans` + `IBM Plex Mono`, Obsidian `#11110E` and Paper `#ECE7DC` themes, `0px` architectural rules, one hero ink per product.
5. **Open source under MIT:** verifiable SHA-256 checksums, Homebrew tap packaging (`satyamjha108/tap`), and automated CI gates.

---

## Now and Next

- **Shipped today:** real SwiftUI `ImageRenderer` screenshots for Mac Digital Wellbeing, `work/mac-digital-wellbeing.html`, `og-studio.png` and `og-maclink.png`, `Scan Ledger` on Tare Suite, `Port & Security Inspector` on Phone Link, and `5-Mode Matrix` on MacLink Hotspot.
- **In code next (v2.1):** wire activation of `SecureChannel v2` (X25519 + HKDF-SHA256 + AES-256-GCM) in Phone Link for Mac. Until merged, the inspector honestly marks TCP ports as plaintext.
- **External dependency:** Apple Developer ID notarization ($99/yr Apple Developer Program) for MDW, Tare, and Phone Link DMG builds; tracked for future signed releases.

---

## Architecture &amp; Security Rules

- **Strict CSP (`script-src 'self'`):** `Three.js`, `GSAP`, and `ScrollTrigger` are vendored inside `./vendor/`. Zero external scripts, zero `innerHTML` on untrusted data, zero secrets.
- **Automated Anti-Trope &amp; Ecosystem CI Gate:** `tests/test_site.py` blocks em dashes, emojis, checkmarks, purple accents, drop shadows, blur glass, non-zero `border-radius`, broken local links, and missing case studies on every push.
- **Checksums &amp; Backups:** every push runs `scripts/security_scan.py` and `tests/test_site.py`, then creates a checksummed backup tarball (`SHA256SUMS.txt`, 30-day retention) before deploying via `upload-pages-artifact@v4`.
- **Context Docs:** [MEMORY.md](./MEMORY.md) · [PLAN.md](./PLAN.md) · [SECURITY.md](./SECURITY.md) · [PRODUCTION_READINESS.md](./PRODUCTION_READINESS.md).

## Local Verification

```bash
python3 tests/test_site.py
python3 scripts/security_scan.py
```

---

More from the studio · [Mac Digital Wellbeing](https://github.com/Satyamjha108/mac-digital-wellbeing) · [Tare Suite](https://github.com/Satyamjha108/tare-mac) · [Phone Link for Mac](https://github.com/Satyamjha108/phone-link-mac) · [MacLink Hotspot](https://github.com/Satyamjha108/maclink-hotspot) · [satyamkumar.me](https://satyamkumar.me/)
