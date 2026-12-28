# Security Policy

## Scope
`satyamjha108.github.io` (`https://satyamkumar.me/`) is a static HTML/CSS/JS portfolio hosted on GitHub Pages.

- Zero backend, zero database, zero user accounts, and zero server-side API keys.
- Strict Content-Security-Policy (`script-src 'self'`, `frame-ancestors 'none'`, `base-uri 'self'`, `object-src 'none'`).
- Vendored local scripts only (`./vendor/three.module.min.js`, `./vendor/gsap.min.js`, `./vendor/ScrollTrigger.min.js`); zero third-party script CDNs.
- Safe DOM rendering only (`createElement` + `textContent`; zero `innerHTML` on dynamic data).
- Project inquiry dialog performs client-side validation, honeypot spam filtering, and a 30-second submit cooldown before constructing a sanitized `mailto:` link.
- Zero third-party analytics or tracking cookies; `localStorage` stores only theme preference and local saved-project bookmarks.
- Outbound links enforce `rel="noopener noreferrer"`.
- Automated security scan (`scripts/security_scan.py`) runs in CI on every push and manual dispatch.

## Reporting a Vulnerability
If you find a security issue, broken CSP rule, or XSS vector on `satyamkumar.me`, email **Satyamjha8424@gmail.com** or open a private GitHub Security Advisory.
