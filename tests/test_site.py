#!/usr/bin/env python3
"""Automated test suite written BEFORE implementation for satyamkumar.me."""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

CASE_STUDIES = [
    "work/portage.html",
    "work/mac-digital-wellbeing.html",
    "work/phone-link-mac.html",
    "work/tare-suite.html",
    "work/maclink-hotspot.html",
    "work/campus-os.html",
    "work/edge-vision-mlops.html",
    "work/sentinel-devops-agent.html",
]

REQUIRED_FILES = [
    "assets/hero-portage.svg",
    "index.html",
    "styles.css",
    "privacy.html",
    "terms.html",
    "CNAME",
    "robots.txt",
    "sitemap.xml",
    "googlead27cb579d0fd515.html",
    "SECURITY.md",
    "PRODUCTION_READINESS.md",
    "MEMORY.md",
    "PLAN.md",
    "js/data.js",
    "js/logger.js",
    "js/scene3d.js",
    "js/app.js",
    "vendor/three.module.min.js",
    "vendor/gsap.min.js",
    "vendor/ScrollTrigger.min.js",
    "assets/contributions.json",
    "assets/demo.gif",
    *CASE_STUDIES,
]

EMOJI_RE = re.compile(
    "[\U0001F300-\U0001FAFF\U00002700-\U000027BF\U00002600-\U000026FF\U0001F1E0-\U0001F1FF]"
)
EM_DASH_RE = re.compile(r"\u2014|&mdash;|&#8212;")
BANNED_COPY_RE = re.compile(r"\b(?:it['\u2019]s not\b.{1,60}\bit['\u2019]s\b|not just\b.{1,40}\bbut\b)", re.I)
CHECKMARK_RE = re.compile(r"[\u2713\u2714\u2705]")
LUCIDE_RE = re.compile(r"\blucide\b|data-lucide", re.I)
BANNED_FONT_RE = re.compile(r"family=(?:Inter|Geist|Space\+Grotesk)|['\"](?:Inter|Geist|Space Grotesk)['\"]", re.I)
PURE_WHITE_BG_RE = re.compile(r"background(?:-color)?\s*:\s*#(?:fff|ffffff)\b", re.I)
DROP_SHADOW_RE = re.compile(r"\bbox-shadow\s*:\s*(?!none\b)", re.I)
LIQUID_GLASS_RE = re.compile(r"backdrop-filter\s*:\s*blur", re.I)
PURPLE_HEX_RE = re.compile(r"#(?:7c3aed|8b5cf6|9333ea|a855f7|6d28d9|5b21b6|7363fc)\b", re.I)
RADIUS_VALUE_RE = re.compile(r"border-radius\s*:\s*([^;}]+)", re.I)
LOCAL_REF_RE = re.compile(r"""(?:src|href|srcset)=["'](\./|\.\./|assets/|work/|js/|vendor/)([^"'?#\s]+)""", re.I)


def read(rel: str) -> str:
    return (ROOT / rel).read_text(encoding="utf-8")


def main() -> int:
    errors: list[str] = []

    # 1. Required files exist
    for rel in REQUIRED_FILES:
        if not (ROOT / rel).is_file():
            errors.append(f"[MISSING] {rel}")

    if errors:
        print(f"TEST SUITE FAILED ({len(errors)} missing required files):")
        for e in errors:
            print("  -", e)
        return 1

    # 2. CSS anti-trope & visual contract checks
    css = read("styles.css")
    if BANNED_FONT_RE.search(css):
        errors.append("[TROPE-10] styles.css references banned font (Inter/Geist/Space Grotesk)")
    if PURE_WHITE_BG_RE.search(css):
        errors.append("[TROPE-3] styles.css contains pure white background")
    if DROP_SHADOW_RE.search(css):
        errors.append("[TROPE-5] styles.css contains drop box-shadow")
    if LIQUID_GLASS_RE.search(css):
        errors.append("[TROPE-8] styles.css contains liquid glass backdrop-filter blur")
    if PURPLE_HEX_RE.search(css):
        errors.append("[TROPE-20] styles.css contains banned purple hex accent")
    for radius_val in RADIUS_VALUE_RE.findall(css):
        if radius_val.strip().lower() not in {"0", "0px", "0rem", "0em", "0%", "none"}:
            errors.append(f"[TROPE-19] styles.css contains non-zero border-radius: {radius_val.strip()}")
    if "radial-gradient" in css.lower():
        errors.append("[TROPE-22] styles.css contains radial-gradient (avoid radial orbs)")
    if "dot-grid" in css.lower() or "radial-gradient(#" in css.lower():
        errors.append("[TROPE-23] styles.css contains dot grid pattern")
    if "@view-transition" not in css:
        errors.append("[PRETTY-24] styles.css missing @view-transition rule")
    if "prefers-reduced-motion" not in css:
        errors.append("[A11Y] styles.css missing prefers-reduced-motion handling")
    if "aria-busy" not in css:
        errors.append("[TROPE-21/PRETTY-25] styles.css missing aria-busy skeleton loader styles")
    if "content-visibility" not in css:
        errors.append("[PERF] styles.css missing content-visibility optimization")

    # 3. HTML pages anti-trope, SEO, links, legal, LCP checks
    html_files = ["index.html", "privacy.html", "terms.html", *CASE_STUDIES]
    for rel in html_files:
        html = read(rel)
        if EM_DASH_RE.search(html):
            errors.append(f"[TROPE-9] {rel} contains em dash")
        if EMOJI_RE.search(html):
            errors.append(f"[TROPE-7] {rel} contains emoji")
        if CHECKMARK_RE.search(html):
            errors.append(f"[TROPE-16] {rel} contains checkmark character")
        if BANNED_COPY_RE.search(html):
            errors.append(f"[TROPE-15] {rel} contains 'it is not X, it is Y' trope copy")
        if LUCIDE_RE.search(html):
            errors.append(f"[TROPE-2] {rel} references Lucide icons")
        if BANNED_FONT_RE.search(html):
            errors.append(f"[TROPE-10] {rel} loads banned font")
        if "satyamjha108.github.io" in html and "canonical" in html:
            for line in html.splitlines():
                if "canonical" in line and "satyamjha108.github.io" in line:
                    errors.append(f"[SEO] {rel} canonical URL must use https://satyamkumar.me/")
        if "privacy.html" not in html or "terms.html" not in html:
            errors.append(f"[TROPE-26/27] {rel} missing footer links to privacy.html / terms.html")
        # Check relative local asset/page references resolve on disk
        base = (ROOT / rel).parent
        for prefix, rest in LOCAL_REF_RE.findall(html):
            target = (base / (prefix + rest)).resolve()
            if not target.exists():
                errors.append(f"[BROKEN-REF] {rel} -> {prefix}{rest} not found")

    # 4. Homepage structural requirements (Rishi pattern + 41-step applicable items)
    idx = read("index.html")
    idx_text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", idx))
    for required_phrase in [
        "UI/UX Designer",
        "App Developer",
        "AI-First Developer",
        "Photographer",
        "The workshop behind the doors",
        "Let's go back in time",
        "Start a project",
        "See my work",
        "2026",
        "2022",
    ]:
        if required_phrase not in idx_text:
            errors.append(f"[STRUCTURE] index.html missing required element: {required_phrase}")
    for raw_attr in ['role="status"', "aria-busy"]:
        if raw_attr not in idx:
            errors.append(f"[STRUCTURE] index.html missing required attribute: {raw_attr}")

    for cs in CASE_STUDIES:
        if cs not in idx and cs not in read("js/data.js"):
            errors.append(f"[CASE-LINK] {cs} not referenced from index.html or js/data.js")

    # 5. JS anti-trope & production readiness checks
    for js_rel in ["js/data.js", "js/logger.js", "js/scene3d.js", "js/app.js"]:
        js = read(js_rel)
        if EM_DASH_RE.search(js):
            errors.append(f"[TROPE-9] {js_rel} contains em dash")
        if EMOJI_RE.search(js):
            errors.append(f"[TROPE-7] {js_rel} contains emoji")
        if CHECKMARK_RE.search(js):
            errors.append(f"[TROPE-16] {js_rel} contains checkmark character")
        if LUCIDE_RE.search(js):
            errors.append(f"[TROPE-2] {js_rel} references Lucide icons")

    app_js = read("js/app.js")
    if "AbortController" not in read("js/logger.js") and "AbortController" not in app_js:
        errors.append("[RELIABLE-17] missing AbortController fetch timeout")
    if "debounce" not in app_js.lower():
        errors.append("[FAST-7] missing debounced search implementation in js/app.js")
    if "page" not in app_js.lower():
        errors.append("[FAST-2] missing archive pagination in js/app.js")

    # 6. WebP conversion check
    webp_files = list((ROOT / "assets").glob("*.webp"))
    if len(webp_files) < 5:
        errors.append(f"[FAST-6] expected >= 5 WebP images in assets/, found {len(webp_files)}")

    # 7. Sitemap & robots checks
    sitemap = read("sitemap.xml")
    for cs in CASE_STUDIES + ["privacy.html", "terms.html"]:
        if f"https://satyamkumar.me/{cs}" not in sitemap:
            errors.append(f"[SEO] sitemap.xml missing https://satyamkumar.me/{cs}")

    cname = read("CNAME").strip()
    if cname != "satyamkumar.me":
        errors.append(f"[DOMAIN] CNAME expected 'satyamkumar.me', got '{cname}'")

    if "https://satyamkumar.me/assets/og-studio.png" not in idx:
        errors.append("[SEO] index.html og:image must point to dedicated og-studio.png")
    if not (ROOT / "assets/og-studio.png").is_file():
        errors.append("[SEO] assets/og-studio.png missing on disk")

    if errors:
        print(f"TEST SUITE FAILED ({len(errors)} issues):")
        for e in errors:
            print("  -", e)
        return 1

    print(f"TEST SUITE PASSED: {len(html_files)} HTML pages, {len(webp_files)} WebP images, 30/30 anti-trope checks green.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
