# Portfolio Improvement Plan

## Goal
Make the public GitHub profile and portfolio clearer, more resilient, and more credible for internship, hackathon, and open-source reviewers without inventing metrics or changing the warm architectural visual system.

## Priorities

1. **Positioning**
   - Lead with native macOS + Android and local-first AI systems.
   - Keep the existing disciplines and projects, but make the flagship path obvious.
2. **Progressive enhancement**
   - Replace loading-only static copy with useful fallback text.
   - Keep archive and telemetry usable when JavaScript or the telemetry snapshot is unavailable.
3. **Accessibility**
   - Preserve semantic landmarks, skip navigation, live-region status, keyboard focus, reduced motion, and native dialog behavior.
   - Add explicit labels and no-script guidance where dynamic content is involved.
4. **Performance**
   - Keep the hero image in HTML with dimensions and high priority.
   - Keep below-fold imagery lazy, reserve layout space, and contain long sections.
5. **Credibility**
   - Add a direct “start here” path to the three flagship projects.
   - Explain that benchmark claims are project-specific measurements rather than universal guarantees.
6. **Verification**
   - Run `python3 tests/test_site.py`.
   - Run `python3 scripts/security_scan.py`.
   - Check local references, GitHub Pages workflow, and live HTTP status/MIME types.

## Scope

- `index.html`, `styles.css`, and `js/app.js` in the portfolio repository.
- `README.md` in the profile repository.
- No changes to `CNAME`, legal pages, sitemap, robots, verification file, protected assets, or unrelated repositories.
