/* godtier.js — Native <dialog> Cmd+K Palette (Single Source of Truth from ./js/data.js),
 * Astryx full-surface themes with View Transition crossfade,
 * Safari-safe container-level Bento Spotlight sheen, & Hairline bridge parallax.
 * Zero innerHTML, strict CSP (script-src 'self'), zero external deps.
 */
import { PROJECTS, OPEN_SOURCE_PRS } from "./js/data.js";

const PALETTES = [
  { id: "verdigris", name: "Verdigris", swatch: "#429990" },
  { id: "darkroom", name: "Darkroom", swatch: "#d47b4a" },
  { id: "paper", name: "Paper", swatch: "#f7f4ec" },
  { id: "matcha", name: "Matcha", swatch: "#7ec26f" },
  { id: "chocolate", name: "Chocolate", swatch: "#de9b68" },
  { id: "butter", name: "Butter", swatch: "#fcf6e4" },
  { id: "stone", name: "Stone", swatch: "#d4cdc0" },
  { id: "y2k", name: "Y2K", swatch: "#4cc2ff" },
];

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "text") node.textContent = v;
    else node.setAttribute(k, String(v));
  }
  for (const child of children) {
    node.append(typeof child === "string" ? document.createTextNode(child) : child);
  }
  return node;
}

function applyFullPalette(id) {
  const valid = PALETTES.some((p) => p.id === id) ? id : "darkroom";
  const commit = () => {
    document.documentElement.dataset.palette = valid;
    try {
      localStorage.setItem("satyam-palette", valid);
    } catch (_) {}
    document.querySelectorAll("[data-gt-palette]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.gtPalette === valid);
    });
    document.querySelectorAll(".pg-swatch").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.paletteBtn === valid);
    });
  };
  if (typeof document.startViewTransition === "function" && !reducedMotion()) {
    document.startViewTransition(commit);
  } else {
    commit();
  }
  return valid;
}

function copyText(text, btn, feedbackLabel = "Copied") {
  if (!navigator.clipboard) return;
  navigator.clipboard.writeText(text).then(() => {
    if (btn) {
      const target = btn.querySelector("span:last-child");
      if (target) {
        const prev = target.textContent;
        target.textContent = feedbackLabel;
        setTimeout(() => {
          target.textContent = prev;
        }, 1600);
      }
    }
  }).catch(() => {});
}

function buildCommands() {
  const cmds = [];

  PROJECTS.forEach((p) => {
    cmds.push({
      group: "Projects",
      title: p.title,
      sub: p.stack,
      keywords: `${p.title} ${p.stack} ${p.discipline} ${p.summary}`.toLowerCase(),
      run: () => {
        if (p.external) window.open(p.href, "_blank", "noopener,noreferrer");
        else window.location.href = p.href;
      },
    });
  });

  PALETTES.forEach((pal) => {
    cmds.push({
      group: "Themes (Astryx Tokens)",
      title: `Switch theme: ${pal.name}`,
      sub: `data-palette="${pal.id}"`,
      keywords: `theme palette color astryx ${pal.id} ${pal.name}`.toLowerCase(),
      run: () => applyFullPalette(pal.id),
    });
  });

  cmds.push(
    {
      group: "Actions",
      title: "Copy Phone Link Homebrew command",
      sub: "brew install --cask satyamjha108/tap/phone-link-mac",
      keywords: "brew install cask phone link mac terminal copy".toLowerCase(),
      run: () => copyText("brew install --cask satyamjha108/tap/phone-link-mac"),
    },
    {
      group: "Actions",
      title: "Copy Tare Suite Homebrew command",
      sub: "brew install --cask satyamjha108/tap/tare",
      keywords: "brew install cask tare cleaner cli copy".toLowerCase(),
      run: () => copyText("brew install --cask satyamjha108/tap/tare"),
    },
    {
      group: "Actions",
      title: "Copy email address",
      sub: "Satyamjha8424@gmail.com",
      keywords: "email contact hire mail satyam".toLowerCase(),
      run: () => copyText("Satyamjha8424@gmail.com"),
    },
    {
      group: "Actions",
      title: "Open /llms.txt (plain-text dossier)",
      sub: "llms.txt",
      keywords: "llms txt whoami dossier curl agent".toLowerCase(),
      run: () => {
        window.location.href = "./llms.txt";
      },
    },
    {
      group: "Actions",
      title: "Jump to Project Archive",
      sub: "#archive",
      keywords: "archive search all repos".toLowerCase(),
      run: () => document.getElementById("archive")?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" }),
    }
  );

  return cmds;
}

function initCmdK() {
  if (document.getElementById("cmdk-dialog")) return;
  const commands = buildCommands();
  const dialog = el("dialog", {
    id: "cmdk-dialog",
    class: "cmdk-dialog",
    role: "dialog",
    "aria-modal": "true",
    "aria-label": "Command palette",
  });
  const input = el("input", {
    type: "text",
    class: "cmdk-input",
    placeholder: `Search ${PROJECTS.length} projects, themes, brew commands...`,
    autocomplete: "off",
    spellcheck: "false",
    "aria-label": "Filter commands",
  });
  const list = el("div", { class: "cmdk-list", role: "listbox" });
  const domCount = el("span", { text: "DOM: --" });
  const foot = el(
    "div",
    { class: "cmdk-foot" },
    el("span", { text: "Enter to run · Up/Down navigate · Esc close" }),
    domCount
  );

  dialog.append(
    el("div", { class: "cmdk-search-row" }, el("span", { class: "cmdk-prefix", text: "⌘K" }), input),
    list,
    foot
  );
  document.body.append(dialog);

  let filtered = commands;
  let activeIdx = 0;

  function updateDomStat() {
    const count = document.getElementsByTagName("*").length;
    const navEntry = performance.getEntriesByType?.("navigation")?.[0];
    const ttfb = navEntry ? Math.round(navEntry.responseStart) : 0;
    domCount.textContent = `DOM ${count} nodes${ttfb ? ` · TTFB ${ttfb}ms` : ""}`;
  }

  function render() {
    list.textContent = "";
    if (!filtered.length) {
      list.append(el("div", { class: "cmdk-group-label", text: "No matching commands" }));
      return;
    }
    let lastGroup = "";
    filtered.forEach((item, idx) => {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        list.append(el("div", { class: "cmdk-group-label", text: item.group }));
      }
      const btn = el(
        "button",
        {
          type: "button",
          class: "cmdk-item",
          role: "option",
          "aria-selected": idx === activeIdx ? "true" : "false",
        },
        el("span", { class: "cmdk-item-title", text: item.title }),
        el("span", { class: "cmdk-item-sub", text: item.sub })
      );
      btn.addEventListener("pointerenter", () => {
        activeIdx = idx;
        syncSelection();
      });
      btn.addEventListener("click", () => {
        dialog.close();
        item.run();
      });
      list.append(btn);
    });
  }

  function syncSelection() {
    const items = list.querySelectorAll(".cmdk-item");
    items.forEach((node, i) => {
      const sel = i === activeIdx;
      node.setAttribute("aria-selected", sel ? "true" : "false");
      if (sel) node.scrollIntoView({ block: "nearest" });
    });
  }

  function openPalette() {
    input.value = "";
    filtered = commands;
    activeIdx = 0;
    render();
    updateDomStat();
    if (!dialog.open) dialog.showModal();
    input.focus();
  }

  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    filtered = q ? commands.filter((c) => c.keywords.includes(q) || c.title.toLowerCase().includes(q)) : commands;
    activeIdx = 0;
    render();
  });

  input.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowDown") {
      ev.preventDefault();
      if (filtered.length) activeIdx = (activeIdx + 1) % filtered.length;
      syncSelection();
    } else if (ev.key === "ArrowUp") {
      ev.preventDefault();
      if (filtered.length) activeIdx = (activeIdx - 1 + filtered.length) % filtered.length;
      syncSelection();
    } else if (ev.key === "Enter" && filtered[activeIdx]) {
      ev.preventDefault();
      const chosen = filtered[activeIdx];
      dialog.close();
      chosen.run();
    }
  });

  dialog.addEventListener("click", (ev) => {
    if (ev.target === dialog) dialog.close();
  });

  document.addEventListener("keydown", (ev) => {
    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k") {
      ev.preventDefault();
      if (dialog.open) dialog.close();
      else openPalette();
    }
  });

  document.querySelectorAll("[data-open-cmdk]").forEach((btn) => {
    btn.addEventListener("click", openPalette);
  });
}

function initBentoSpotlightAndBridge() {
  const grid = document.getElementById("builder-bento");
  if (!grid || reducedMotion() || !window.matchMedia("(hover: hover)").matches) return;

  const cards = Array.from(grid.querySelectorAll(".bento-card"));
  const bridge = grid.querySelector(".bridge-svg");
  let rafId = 0;
  let lastX = 0;
  let lastY = 0;

  function flush() {
    rafId = 0;
    cards.forEach((card) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty("--cmx", `${(lastX - r.left).toFixed(1)}px`);
      card.style.setProperty("--cmy", `${(lastY - r.top).toFixed(1)}px`);
    });
    if (bridge) {
      const br = bridge.getBoundingClientRect();
      if (br.width && br.height) {
        const nx = Math.max(-1, Math.min(1, ((lastX - br.left) / br.width - 0.5) * 2));
        const ny = Math.max(-1, Math.min(1, ((lastY - br.top) / br.height - 0.5) * 2));
        bridge.style.setProperty("--bx", nx.toFixed(3));
        bridge.style.setProperty("--by", ny.toFixed(3));
      }
    }
  }

  grid.addEventListener(
    "pointermove",
    (ev) => {
      lastX = ev.clientX;
      lastY = ev.clientY;
      if (!rafId) rafId = window.requestAnimationFrame(flush);
    },
    { passive: true }
  );

  grid.addEventListener("pointerleave", () => {
    if (bridge) {
      bridge.style.setProperty("--bx", "0");
      bridge.style.setProperty("--by", "0");
    }
  });
}

function initBentoControls() {
  const current = document.documentElement.dataset.palette || "";
  document.querySelectorAll("[data-gt-palette]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.gtPalette === current);
    btn.addEventListener("click", () => applyFullPalette(btn.dataset.gtPalette));
  });

  document.querySelectorAll("[data-copy-cmd]").forEach((btn) => {
    btn.addEventListener("click", () => copyText(btn.dataset.copyCmd, btn));
  });

  const projCount = document.getElementById("gt-proj-count");
  if (projCount) projCount.textContent = String(PROJECTS.length);
  const prCount = document.getElementById("gt-pr-count");
  if (prCount) prCount.textContent = String(OPEN_SOURCE_PRS.length);
}

function boot() {
  initBentoControls();
  initBentoSpotlightAndBridge();
  initCmdK();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
