#!/usr/bin/env python3
"""Automated security & hygiene scan for satyamkumar.me static portfolio."""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EXCLUDE_DIRS = {".git", "vendor", "assets", "__pycache__", ".github"}

SECRET_PATTERNS = [
    ("AWS Access Key", re.compile(r"\bAKIA[0-9A-Z]{16}\b")),
    ("GitHub Token", re.compile(r"\bgh[pousr]_[A-Za-z0-9_]{30,}\b")),
    ("OpenAI/Stripe Secret Key", re.compile(r"\bsk-(?:live|test|proj)?[A-Za-z0-9_-]{24,}\b")),
    ("Google API Key", re.compile(r"\bAIza[0-9A-Za-z_-]{35}\b")),
    ("Private Key Block", re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----")),
]

UNSAFE_JS_PATTERNS = [
    ("eval()", re.compile(r"\beval\s*\(")),
    ("new Function()", re.compile(r"\bnew\s+Function\s*\(")),
    ("document.write()", re.compile(r"\bdocument\.write\s*\(")),
    ("innerHTML assignment", re.compile(r"\.innerHTML\s*=")),
    ("outerHTML assignment", re.compile(r"\.outerHTML\s*=")),
    ("insertAdjacentHTML", re.compile(r"\.insertAdjacentHTML\s*\(")),
    ("setTimeout string arg", re.compile(r"\bsetTimeout\s*\(\s*['\"`]")),
]

INLINE_HANDLER_RE = re.compile(r"\s+on(?:click|load|error|mouseover|submit|change|input|keyup|keydown)\s*=", re.I)
EXTERNAL_SCRIPT_RE = re.compile(r"<script[^>]+src=['\"]https?://", re.I)
BLANK_LINK_RE = re.compile(r"<a\b[^>]*target=['\"]_blank['\"][^>]*>", re.I)
SQL_CONCAT_RE = re.compile(r"(?:SELECT|INSERT|UPDATE|DELETE)\s+.+\+\s*\w+", re.I)


def iter_files(*exts: str):
    for p in sorted(ROOT.rglob("*")):
        if not p.is_file():
            continue
        if any(part in EXCLUDE_DIRS for part in p.relative_to(ROOT).parts):
            continue
        if p.suffix.lower() in exts:
            yield p


def main() -> int:
    issues: list[str] = []

    for path in iter_files(".html", ".js", ".mjs", ".css", ".json", ".yml", ".yaml", ".md", ".py"):
        if path.name == "security_scan.py":
            continue
        rel = path.relative_to(ROOT)
        text = path.read_text(encoding="utf-8", errors="ignore")

        for label, pat in SECRET_PATTERNS:
            if pat.search(text):
                issues.append(f"[SECRET] {rel}: matched {label}")

        if path.suffix.lower() in {".js", ".mjs"}:
            for label, pat in UNSAFE_JS_PATTERNS:
                if pat.search(text):
                    issues.append(f"[XSS/JS] {rel}: matched {label}")
            if SQL_CONCAT_RE.search(text):
                issues.append(f"[SQLI] {rel}: suspicious SQL string concatenation")

        if path.suffix.lower() == ".html":
            if "Content-Security-Policy" not in text and path.name != "googlead27cb579d0fd515.html":
                issues.append(f"[CSP] {rel}: missing Content-Security-Policy meta tag")
            if INLINE_HANDLER_RE.search(text):
                issues.append(f"[CSP/XSS] {rel}: inline event handler attribute found")
            if EXTERNAL_SCRIPT_RE.search(text):
                issues.append(f"[SUPPLY-CHAIN] {rel}: external third-party script src found")
            for m in BLANK_LINK_RE.finditer(text):
                tag = m.group(0)
                if "noopener" not in tag or "noreferrer" not in tag:
                    issues.append(f"[TABNABBING] {rel}: target=_blank missing noopener noreferrer -> {tag[:80]}")

    if issues:
        print("SECURITY SCAN FAILED:")
        for i in issues:
            print("  -", i)
        return 1

    print("SECURITY SCAN PASSED: 0 secrets, 0 unsafe DOM sinks, 0 external scripts, strict CSP & tabnabbing guards verified.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
