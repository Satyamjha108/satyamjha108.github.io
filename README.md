<div align="center">

<a href="https://satyamkumar.me/">
  <img src="./assets/hero-maclink-hotspot.png" alt="Satyam Kumar portfolio and flagship ecosystem preview" width="100%" />
</a>

# Satyam Kumar (`satyamkumar.me`)

**AI-First Developer · B.Tech AI &amp; ML at Sandip University, Nashik (2026 to 2030)**

*Using AI and technology to better myself and the people around me.*

<p>
  <a href="https://satyamkumar.me/"><img src="https://img.shields.io/badge/Live%20Portfolio-satyamkumar.me-c86d3b?style=for-the-badge&labelColor=11110e" alt="Live Portfolio" /></a>
  <a href="https://github.com/Satyamjha108/satyamjha108.github.io/actions"><img src="https://img.shields.io/github/actions/workflow/status/Satyamjha108/satyamjha108.github.io/deploy.yml?style=for-the-badge&label=CI%20%2B%20Backup%20%2B%20Deploy&color=7f8f7d&labelColor=11110e" alt="Deploy Status" /></a>
  <img src="https://img.shields.io/badge/Security-Strict%20CSP%20%2F%200%20CDNs-7f8f7d?style=for-the-badge&labelColor=11110e" alt="Strict CSP" />
</p>

</div>

---

## Live Ecosystem

Every project site serves under the custom root domain `https://satyamkumar.me/` with a cohesive architectural darkroom + warm Paper design system (`Newsreader`, `Instrument Sans`, `IBM Plex Mono`, `0px` corners, zero blur glass, zero drop shadows):

| Site | Live URL | Accent | Highlights |
| :--- | :--- | :--- | :--- |
| **Portfolio** | [satyamkumar.me](https://satyamkumar.me/) | Copper `#C86D3B` | Three.js hero, role cycle, 4 swinging 3D doors, `2026 to 2022` timeline, 6 case studies, archive w/ skeletons |
| **Phone Link for Mac** | [satyamkumar.me/phone-link-mac](https://satyamkumar.me/phone-link-mac/) | Steel-Slate `#7A9AB0` | `v2.0.0`, #1 Google SEO (`"phone link mac satyam kumar"` / `"satyam"`), LAN + BT continuity, PeerGuard |
| **Tare Suite** | [satyamkumar.me/tare-mac](https://satyamkumar.me/tare-mac/) | Mineral Sage `#6E8F79` | `v1.1.0`, offline Trash-first cleaner, interactive Space Lens (~70 GiB reclaimed) |
| **MacLink Hotspot** | [satyamkumar.me/maclink-hotspot](https://satyamkumar.me/maclink-hotspot/) | Brass `#C29547` | `v1.3.0`, 5-mode AWDL/LAN/USB bridge, interactive SVG topology, verified release |
| **Bharat Civic RAG** | [satyamkumar.me/bharat-civic-scheme-rag](https://satyamkumar.me/bharat-civic-scheme-rag/) | Ochre `#C87D3B` | Hybrid BM25 + Dense RRF scholarship &amp; eligibility search |
| **CampusOS** | [satyamkumar.me/campus-os](https://satyamkumar.me/campus-os/) | Copper `#C86D3B` | Attendance planner, CGPA simulator, Hybrid RAG Studio |
| **Sentinel DevOps Agent** | [satyamkumar.me/sentinel-devops-agent](https://satyamkumar.me/sentinel-devops-agent/) | Iron `#B86A4B` | LangGraph PR reviewer, secret redaction, isolated Docker sandboxes |
| **Edge Vision MLOps** | [satyamkumar.me/edge-vision-mlops](https://satyamkumar.me/edge-vision-mlops/) | Sage `#7F8F7D` | INT8 ONNX quantization (-75% tensor RAM) &amp; ADWIN/PSI drift watchdog |

---

## Architecture &amp; Engineering Rules

- **Security First:** Vendored local `Three.js`, `GSAP`, and `ScrollTrigger` inside `./vendor/` so CSP locks `script-src 'self'`. Zero `innerHTML` on dynamic data, zero API keys, zero tracking cookies.
- **Automated Verification &amp; Backups:** Every push runs `scripts/security_scan.py` and `tests/test_site.py`, then creates a checksummed backup tarball (`SHA256SUMS.txt`, 30-day retention) prior to deploying via `upload-pages-artifact@v4`.
- **Persistent Context:** Read [MEMORY.md](./MEMORY.md), [PLAN.md](./PLAN.md), [SECURITY.md](./SECURITY.md), and [PRODUCTION_READINESS.md](./PRODUCTION_READINESS.md).

## Local Verification

```bash
python3 tests/test_site.py
python3 scripts/security_scan.py
```

<div align="center">
  <sub><a href="https://satyamkumar.me/privacy.html">Privacy Policy</a> &middot; <a href="https://satyamkumar.me/terms.html">Terms of Service</a> &middot; <a href="mailto:Satyamjha8424@gmail.com">Satyamjha8424@gmail.com</a></sub>
</div>
