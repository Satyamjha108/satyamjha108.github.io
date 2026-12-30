<div align="center">

<a href="https://satyamkumar.me/">
  <img src="./assets/og-studio.png" alt="Satyam Kumar independent studio card: four shipped open-source products" width="100%" />
</a>

# Satyam Kumar (`satyamkumar.me`)

**AI-First Developer · B.Tech AI &amp; ML at Sandip University, Nashik (2026 to 2030)**

*Four shipped open-source products across macOS, Android, and local-first AI. Native Swift and Kotlin, zero cloud relays, zero telemetry.*

<p>
  <a href="https://satyamkumar.me/"><img src="https://img.shields.io/badge/studio-satyamkumar.me-5F8F6D?style=flat-square&labelColor=11110E" alt="Live Studio" /></a>
  <a href="https://github.com/Satyamjha108/satyamjha108.github.io/actions"><img src="https://img.shields.io/github/actions/workflow/status/Satyamjha108/satyamjha108.github.io/deploy.yml?style=flat-square&label=ci%20%2B%20deploy&color=5F8F6D&labelColor=11110E" alt="Deploy Status" /></a>
  <img src="https://img.shields.io/badge/csp-strict%20%2F%200%20cdns-11110E?style=flat-square&labelColor=201F1A" alt="Strict CSP" />
</p>

</div>

---

## The Shelf (Live Ecosystem)

Every product site serves under `https://satyamkumar.me/` in one shared editorial system (`Newsreader`, `Instrument Sans`, `IBM Plex Mono`, Obsidian `#11110E` / Paper `#ECE7DC`, `0px` corners, zero blur, zero shadows). Each release owns one risograph ink:

| Product | Live URL | Ink | Version | What it ships |
| :--- | :--- | :--- | :--- | :--- |
| **Mac Digital Wellbeing** | [satyamkumar.me/mac-digital-wellbeing](https://satyamkumar.me/mac-digital-wellbeing/) | Copper `#C86D3B` | `v0.3.0` | Native Swift 6 menu bar app for foreground Screen Time + `rusage_info_v6` battery attribution, verified by a **Blood `0.0.27`** engine &amp; `2.0 KB` gz WASM32 widget |
| **Tare Suite** | [satyamkumar.me/tare-mac](https://satyamkumar.me/tare-mac/) | Ochre `#D4962A` | `v1.1.0` | Trash-first macOS, iOS, and Android storage cleaner with local Ollama duplicate auditor and companion CLI |
| **Phone Link for Mac** | [satyamkumar.me/phone-link-mac](https://satyamkumar.me/phone-link-mac/) | Cobalt `#2E6FA3` | `v2.0.0` | Local Wi-Fi Android-to-macOS mirroring, SMS inbox, calls, and file transfer (zero cloud) |
| **MacLink Hotspot** | [satyamkumar.me/maclink-hotspot](https://satyamkumar.me/maclink-hotspot/) | Vermilion `#C84B3E` | `v1.3.0` | Five-mode USB and 5 GHz AWDL bridge (Modes 02 to 04 stock; Mode 01 requires rooted Snapdragon / KernelSU) |

---

## Architecture &amp; Engineering Rules

- **Security First:** Vendored local `Three.js`, `GSAP`, and `ScrollTrigger` inside `./vendor/` so CSP locks `script-src 'self'`. Zero `innerHTML` on dynamic data, zero API keys, zero tracking cookies.
- **Anti-Trope CI Gate:** `tests/test_site.py` blocks em dashes, emojis, checkmarks, purple accents, drop shadows, blur glass, non-zero `border-radius`, and broken local references on every push.
- **Automated Verification &amp; Backups:** Every push runs `scripts/security_scan.py` and `tests/test_site.py`, then creates a checksummed backup tarball (`SHA256SUMS.txt`, 30-day retention) prior to deploying via `upload-pages-artifact@v4`.
- **Persistent Context:** Read [MEMORY.md](./MEMORY.md), [PLAN.md](./PLAN.md), [SECURITY.md](./SECURITY.md), and [PRODUCTION_READINESS.md](./PRODUCTION_READINESS.md).

## Local Verification

```bash
python3 tests/test_site.py
python3 scripts/security_scan.py
```

---

More from the studio · [Mac Digital Wellbeing](https://github.com/Satyamjha108/mac-digital-wellbeing) · [Tare Suite](https://github.com/Satyamjha108/tare-mac) · [Phone Link for Mac](https://github.com/Satyamjha108/phone-link-mac) · [MacLink Hotspot](https://github.com/Satyamjha108/maclink-hotspot) · [satyamkumar.me](https://satyamkumar.me/)
