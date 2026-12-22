const EMAIL = "Satyamjha8424@gmail.com";
const BREW_CMD = "brew install --cask satyamjha108/tap/phone-link-mac";
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE_POINTER = window.matchMedia("(pointer: fine)").matches;

// --- 1. Toast & Clipboard ---
const toast = document.getElementById("toast");
let toastTimer = null;
function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}
async function copyText(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label || `Copied ${text}`);
  } catch {
    showToast(text);
  }
}
document.getElementById("copy-email")?.addEventListener("click", () => copyText(EMAIL, `Copied ${EMAIL}`));
document.getElementById("copy-brew")?.addEventListener("click", () => copyText(BREW_CMD, "Copied Homebrew install command!"));

// --- 2. Theme (System/Light/Dark per Modern Web Guidance) & Accent Swatches ---
const schemeMeta = document.querySelector('meta[name="color-scheme"]');
const osDark = window.matchMedia("(prefers-color-scheme: dark)");
function renderedScheme() {
  const cur = schemeMeta?.content;
  if (cur === "light" || cur === "dark") return cur;
  return osDark.matches ? "dark" : "light";
}
function toggleColorScheme() {
  const next = renderedScheme() === "dark" ? "light" : "dark";
  const sys = osDark.matches ? "dark" : "light";
  try {
    if (next === sys) localStorage.removeItem("color-scheme");
    else localStorage.setItem("color-scheme", next);
  } catch {}
  if (schemeMeta) schemeMeta.content = next === sys ? "light dark" : next;
  showToast(`Theme: ${next.toUpperCase()}`);
}
document.getElementById("theme-toggle")?.addEventListener("click", toggleColorScheme);
window.addEventListener("storage", (e) => {
  if (e.key === "color-scheme" && schemeMeta) schemeMeta.content = e.newValue ?? "light dark";
});

const ACCENTS = ["emerald", "cyan", "violet", "amber"];
const ACCENT_RGB = {
  emerald: [16, 185, 129],
  cyan: [56, 189, 248],
  violet: [167, 139, 250],
  amber: [245, 158, 11],
};
function setAccent(name) {
  if (!ACCENTS.includes(name)) return;
  document.documentElement.dataset.accent = name;
  try { localStorage.setItem("portfolio-accent", name); } catch {}
  showToast(`Accent: ${name.toUpperCase()}`);
}
function cycleAccent() {
  const cur = document.documentElement.dataset.accent || "emerald";
  setAccent(ACCENTS[(ACCENTS.indexOf(cur) + 1) % ACCENTS.length]);
}
document.querySelectorAll("[data-set-accent]").forEach((btn) =>
  btn.addEventListener("click", () => setAccent(btn.dataset.setAccent))
);

// --- 3. Scroll-Progress Fallback (when animation-timeline unsupported) ---
if (!CSS.supports?.("animation-timeline", "scroll()")) {
  const bar = document.getElementById("scroll-progress");
  window.addEventListener("scroll", () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (bar) bar.style.transform = `scaleX(${Math.min(1, window.scrollY / max)})`;
  }, { passive: true });
}

// --- 4. Scroll Reveal ---
const reveals = document.querySelectorAll(".reveal");
if (!REDUCED_MOTION && "IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
    });
  }, { threshold: 0.08 });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-visible"));
}

// --- 5. Global Spotlight + 3D Tilt & Specular Border Glare ---
let mouseX = -500;
let mouseY = -500;
if (!REDUCED_MOTION) {
  let dirty = false;
  window.addEventListener("pointermove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dirty = true;
  }, { passive: true });
  const loop = () => {
    if (dirty) {
      document.documentElement.style.setProperty("--mouse-x", `${mouseX}px`);
      document.documentElement.style.setProperty("--mouse-y", `${mouseY}px`);
      dirty = false;
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  if (FINE_POINTER) {
    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        card.style.setProperty("--cx", `${x}px`);
        card.style.setProperty("--cy", `${y}px`);
        const rx = ((y / r.height) - 0.5) * -3.8;
        const ry = ((x / r.width) - 0.5) * 3.8;
        card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });

    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = Math.max(-5, Math.min(5, ((e.clientX - r.left) / r.width - 0.5) * 10));
        const dy = Math.max(-5, Math.min(5, ((e.clientY - r.top) / r.height - 0.5) * 10));
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });
  }
}

// --- 6. Interactive 60 FPS Canvas2D Neural Mesh ---
const canvas = document.getElementById("bg-canvas");
if (canvas && !REDUCED_MOTION) {
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0, h = 0;
  const nodes = [];
  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);
  const COUNT = Math.min(56, Math.max(24, Math.floor(w / 28)));
  for (let i = 0; i < COUNT; i++) {
    nodes.push({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.42,
      vy: (Math.random() - 0.5) * 0.42,
      r: Math.random() * 1.8 + 0.9,
    });
  }
  function drawMesh() {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    const [cr, cg, cb] = ACCENT_RGB[document.documentElement.dataset.accent || "emerald"] || [16, 185, 129];
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > w) a.vx *= -1;
      if (a.y < 0 || a.y > h) a.vy *= -1;
      const dxm = mouseX - a.x;
      const dym = mouseY - a.y;
      const dm = Math.hypot(dxm, dym);
      if (dm < 180 && dm > 1) {
        a.x += dxm * 0.004;
        a.y += dym * 0.004;
      }
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${cr},${cg},${cb},0.55)`;
      ctx.fill();
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 135) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${cr},${cg},${cb},${(1 - dist / 135) * 0.22})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(drawMesh);
  }
  requestAnimationFrame(drawMesh);
}

// --- 7. Interactive ASCII Matrix Portrait (scramble & decode on hover) ---
const portraitEl = document.getElementById("ascii-portrait");
const portraitCard = document.getElementById("portrait-card");
let basePortrait = "";
const GLYPHS = ".:-=+*#%@01";
let matrixTimer = null;

function scramblePortrait() {
  if (!portraitEl || !basePortrait || REDUCED_MOTION) return;
  clearInterval(matrixTimer);
  let frame = 0;
  const total = 14;
  matrixTimer = setInterval(() => {
    frame++;
    const p = frame / total;
    let out = "";
    for (let i = 0; i < basePortrait.length; i++) {
      const ch = basePortrait[i];
      if (ch === "\n" || ch === " ") out += ch;
      else if (Math.random() < p) out += ch;
      else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }
    portraitEl.textContent = out;
    if (frame >= total) {
      portraitEl.textContent = basePortrait;
      clearInterval(matrixTimer);
    }
  }, 36);
}
fetch("./assets/portrait-ascii.txt")
  .then((r) => r.text())
  .then((txt) => {
    basePortrait = txt.trimEnd();
    if (portraitEl) portraitEl.textContent = basePortrait;
  })
  .catch(() => { if (portraitEl) portraitEl.textContent = "SATYAM KUMAR // ONLINE"; });
portraitCard?.addEventListener("pointerenter", scramblePortrait);

// --- 8. Live GitHub Telemetry (Heatmap + 12-Month Velocity + Count-up) ---
function animateCount(el, target) {
  if (!el || REDUCED_MOTION) { if (el) el.textContent = String(target); return; }
  const start = performance.now();
  const dur = 900;
  function step(now) {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = String(Math.round(target * eased));
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const tooltip = document.getElementById("hm-tooltip");
function renderTelemetry(data) {
  const meta = document.getElementById("telemetry-meta");
  if (meta) meta.textContent = `${data.total} contributions · ${data.active_days} active days`;
  document.getElementById("stat-best").textContent = `${data.best_day.count}`;
  document.getElementById("stat-streak").textContent = `${data.current_streak.length}d`;
  document.getElementById("stat-longest").textContent = `${data.longest_streak.length}d`;
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = el.parentElement?.textContent?.includes("Contributions") ? data.total : Number(el.dataset.count);
    animateCount(el, target);
  });

  // Heatmap
  const grid = document.getElementById("heatmap-grid");
  if (grid && Array.isArray(data.days)) {
    grid.innerHTML = "";
    const firstDt = new Date(`${data.days[0].date}T00:00:00Z`);
    const pad = firstDt.getUTCDay();
    for (let i = 0; i < pad; i++) {
      const sp = document.createElement("span");
      grid.appendChild(sp);
    }
    data.days.slice(-365).forEach((d) => {
      const cell = document.createElement("span");
      cell.className = `hm-cell hm-l${Math.max(0, Math.min(4, d.level))}`;
      cell.addEventListener("pointerenter", (e) => {
        if (!tooltip) return;
        tooltip.textContent = `${d.count} contrib${d.count === 1 ? "" : "s"} · ${d.date}`;
        tooltip.hidden = false;
        tooltip.style.left = `${e.clientX + 12}px`;
        tooltip.style.top = `${e.clientY - 30}px`;
      });
      cell.addEventListener("pointermove", (e) => {
        if (!tooltip || tooltip.hidden) return;
        tooltip.style.left = `${e.clientX + 12}px`;
        tooltip.style.top = `${e.clientY - 30}px`;
      });
      cell.addEventListener("pointerleave", () => { if (tooltip) tooltip.hidden = true; });
      grid.appendChild(cell);
    });
  }

  // Monthly velocity bars
  const bars = document.getElementById("velocity-bars");
  if (bars && Array.isArray(data.monthly)) {
    bars.innerHTML = "";
    const maxC = Math.max(...data.monthly.map((m) => m.count), 1);
    const peak = data.monthly.find((m) => m.count === maxC);
    const pkEl = document.getElementById("velocity-peak");
    if (pkEl && peak) pkEl.textContent = `Peak: ${peak.label} (${peak.count})`;
    data.monthly.forEach((m) => {
      const col = document.createElement("div");
      col.className = "v-col";
      col.title = `${m.label}: ${m.count} contributions`;
      const bar = document.createElement("div");
      const pct = m.count > 0 ? Math.max(10, Math.round((m.count / maxC) * 100)) : 5;
      bar.className = `v-bar${m.count === maxC && maxC > 0 ? " is-peak" : ""}${m.count === 0 ? " is-zero" : ""}`;
      bar.style.height = `${pct}%`;
      const lbl = document.createElement("span");
      lbl.className = "v-lbl mono";
      lbl.textContent = m.label.slice(0, 1);
      col.append(bar, lbl);
      bars.appendChild(col);
    });
  }
}

fetch("https://raw.githubusercontent.com/Satyamjha108/Satyamjha108/main/data/contributions.json")
  .then((r) => (r.ok ? r.json() : Promise.reject()))
  .catch(() => fetch("./assets/contributions.json").then((r) => r.json()))
  .then(renderTelemetry)
  .catch(() => {
    const meta = document.getElementById("telemetry-meta");
    if (meta) meta.textContent = "Offline snapshot";
  });

// --- 9. Spotlight Media Toggle, Tabs & Filters ---
document.querySelectorAll("[data-media]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.media;
    document.querySelectorAll("[data-media]").forEach((b) => {
      const act = b === btn;
      b.classList.toggle("is-active", act);
      b.setAttribute("aria-selected", String(act));
    });
    document.querySelectorAll("[data-media-item]").forEach((img) => {
      img.classList.toggle("is-active", img.dataset.mediaItem === key);
    });
  });
});

document.querySelectorAll("[data-card][data-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const { card, tab } = btn.dataset;
    const root = btn.closest(".project-card");
    if (!root) return;
    root.querySelectorAll("[data-card][data-tab]").forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    root.querySelectorAll(".tab-panel").forEach((p) => {
      p.classList.toggle("is-active", p.dataset.panel === `${card}-${tab}`);
    });
  });
});

document.querySelectorAll("[data-filter-proj]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const f = btn.dataset.filterProj;
    document.querySelectorAll("[data-filter-proj]").forEach((b) => b.classList.toggle("is-active", b === btn));
    document.querySelectorAll(".project-card").forEach((c) => {
      c.classList.toggle("is-hidden", f !== "all" && c.dataset.category !== f);
    });
  });
});

document.querySelectorAll("[data-filter-pr]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const f = btn.dataset.filterPr;
    document.querySelectorAll("[data-filter-pr]").forEach((b) => b.classList.toggle("is-active", b === btn));
    document.querySelectorAll(".oss-card").forEach((c) => {
      c.classList.toggle("is-hidden", f !== "all" && c.dataset.prCat !== f);
    });
  });
});

// --- 10. Live Terminal Samples ---
const SAMPLES = {
  tare: `$ tare audit-ollama\n[HIDDEN/DUP] 6.15 GB qwen3.5:9b (llamacpp copy · 0 shared)\n[ACTIVE]     8.29 GB qwen3.5:9b-mlx (protected)\n[CLI] brew install --cask satyamjha108/tap/tare\nReclaimed in M-series teardown: ~70 GiB · 0 B telemetry`,
  phonelink: JSON.stringify({
    app: "Phone Link for Mac v1.0.0",
    install: "brew install --cask satyamjha108/tap/phone-link-mac",
    google_rank: "#1 for 'phone link mac github'",
    ports: { control: 48721, audio_pcm: 48722, files: 48723, screen_mirror: 48724 },
    security: "6-digit PIN + UUID token + PeerGuard IP gate",
  }, null, 2),
  campus: JSON.stringify({
    query: "How does RRF combine BM25 and Dense search?",
    latency_ms: 18.4,
    rrf_precision: 0.948,
    citations: [{ source: "ML_Hybrid_RAG.pdf", page: 14, rrf_score: 0.0328 }],
  }, null, 2),
  sentinel: `[guardrails] redacted secret (sk-proj-***) prior to LLM\n[docker] booted sentinel-sandbox:py311 (net=none) in 175ms\n[pytest] 4/4 passed · status: VERIFIED`,
  edge: JSON.stringify({
    fp32_p50_ms: 38.6,
    int8_p50_ms: 14.2,
    ram_saved_pct: 75,
    adwin_psi: 0.44,
    action: "trigger LoRA PEFT -> model_int8.onnx",
  }, null, 2),
};
const streamTimers = new Map();
document.querySelectorAll("[data-run-sample]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.runSample;
    const pre = document.querySelector(`.term-pre[data-output="${key}"]`);
    if (!key || !pre) return;
    const text = SAMPLES[key] || "";
    if (REDUCED_MOTION) { pre.textContent = text; return; }
    clearInterval(streamTimers.get(key));
    pre.textContent = "";
    let i = 0;
    const id = setInterval(() => {
      i += 5;
      pre.textContent = text.slice(0, i);
      if (i >= text.length) clearInterval(id);
    }, 12);
    streamTimers.set(key, id);
  });
});
document.querySelectorAll("[data-copy-sample]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const pre = document.querySelector(`.term-pre[data-output="${btn.dataset.copySample}"]`);
    if (pre) copyText(pre.textContent || "", "Copied terminal output");
  });
});

// --- 11. Apple Silicon Local AI Lab Ring + Bars ---
const CIRC = 2 * Math.PI * 48;
const LAB_PRESETS = {
  campus: { used: 45, w: "5.4 GB", wp: 34, kv: "1.8 GB", kvp: 11, hd: "8.8 GB", hdp: 55, tp: "48.5 t/s · 18.4ms RRF", rt: "Ollama Q4_K_M + FastAPI" },
  sentinel: { used: 39, w: "4.8 GB", wp: 30, kv: "1.4 GB", kvp: 9, hd: "9.8 GB", hdp: 61, tp: "175ms Sandbox Boot · 4/4 Pass", rt: "LangGraph + Docker SDK" },
  edge: { used: 7, w: "0.4 GB", wp: 3, kv: "0.6 GB", kvp: 4, hd: "15.0 GB", hdp: 93, tp: "14.2ms INT8 p50 · 70 FPS", rt: "ONNX Runtime INT8 + ADWIN" },
  phonelink: { used: 4, w: "0.2 GB", wp: 2, kv: "0.3 GB", kvp: 2, hd: "15.5 GB", hdp: 96, tp: "22 FPS Mirror · 16kHz PCM", rt: "SwiftUI + Network.framework" },
  tare: { used: 2, w: "0.05 GB", wp: 1, kv: "0.05 GB", kvp: 1, hd: "15.9 GB", hdp: 98, tp: "0.35s Scan · ~70 GiB Reclaimed", rt: "SwiftUI + TareCore (0 Deps)" },
};
document.querySelectorAll("[data-lab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-lab]").forEach((b) => b.classList.toggle("is-active", b === btn));
    const d = LAB_PRESETS[btn.dataset.lab];
    if (!d) return;
    document.getElementById("lab-bar-weights")?.style.setProperty("--w", `${d.wp}%`);
    document.getElementById("lab-bar-kv")?.style.setProperty("--w", `${d.kvp}%`);
    document.getElementById("lab-bar-headroom")?.style.setProperty("--w", `${d.hdp}%`);
    document.getElementById("lab-val-weights").textContent = d.w;
    document.getElementById("lab-val-kv").textContent = d.kv;
    document.getElementById("lab-val-headroom").textContent = d.hd;
    document.getElementById("lab-throughput").textContent = d.tp;
    document.getElementById("lab-runtime").textContent = d.rt;
    document.getElementById("ring-pct").textContent = `${d.used}%`;
    const ring = document.getElementById("ring-used");
    if (ring) ring.style.strokeDashoffset = `${CIRC * (1 - d.used / 100)}`;
  });
});

// --- 12. Native Animated Dialogs (with Safari light-dismiss & exit fallback) ---
let supportsDispTrans;
function canTransitionDisplay() {
  if (supportsDispTrans !== undefined) return supportsDispTrans;
  if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) return false;
  const p = document.createElement("div");
  p.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
  document.body.appendChild(p);
  getComputedStyle(p).display;
  p.style.display = "none";
  supportsDispTrans = getComputedStyle(p).display === "block";
  p.remove();
  return supportsDispTrans;
}
async function closeDialogAnimated(dlg) {
  if (!dlg?.open) return;
  if (!(window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay())) {
    dlg.setAttribute("data-closing", "");
    const anims = dlg.getAnimations({ subtree: true });
    if (anims.length) await Promise.race([Promise.allSettled(anims.map((a) => a.finished)), new Promise((r) => setTimeout(r, 400))]);
    if (!dlg.hasAttribute("data-closing")) return;
    dlg.removeAttribute("data-closing");
  }
  dlg.close();
}

document.querySelectorAll("dialog").forEach((dlg) => {
  dlg.addEventListener("cancel", (e) => { e.preventDefault(); closeDialogAnimated(dlg); });
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    dlg.addEventListener("click", (e) => {
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      const inside = r.top <= e.clientY && e.clientY <= r.top + r.height && r.left <= e.clientX && e.clientX <= r.left + r.width;
      if (!inside) closeDialogAnimated(dlg);
    });
  }
});
document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
  btn.addEventListener("click", () => closeDialogAnimated(document.getElementById(btn.dataset.closeDialog)));
});
document.querySelectorAll("[data-open-case]").forEach((btn) => {
  btn.addEventListener("click", () => document.getElementById("case-dialog")?.showModal());
});

// --- 13. ⌘K Command Palette & OS Terminal ---
const palette = document.getElementById("command-palette");
const input = document.getElementById("palette-input");
const list = document.getElementById("palette-list");
const cliOut = document.getElementById("palette-cli-out");

const CLI_ANSWERS = {
  whoami: "Satyam Kumar — B.Tech AI & ML @ Sandip University, Nashik.\nCreator of Phone Link for Mac (#1 on Google).",
  oss: "6 Open PRs:\n• BerriAI/litellm#58464 [APPROVED]\n• traceloop/openllmetry#4957 [NEW]\n• traceloop/openllmetry#4855 · #4856\n• awesome-mac#6095 · open-source-mac-os-apps#3046",
  brew: `$ ${BREW_CMD}`,
  stack: "SwiftUI · Kotlin · Python 3.11+ · FastAPI · LangGraph · ONNX INT8 · Ollama · React 19 · Docker",
  lab: "M5 MacBook Air (16GB Unified) · 14.2ms INT8 p50 · 94.8% RRF · 175ms Sandbox Boot",
};

const COMMANDS = [
  { label: "Install Phone Link via Homebrew", tag: "COPY BREW", run: () => copyText(BREW_CMD, "Copied Homebrew command!") },
  { label: "Install Tare Suite via Homebrew", tag: "COPY TARE", run: () => copyText("brew install --cask satyamjha108/tap/tare", "Copied Tare Homebrew command!") },
  { label: "Open Tare Suite Website", tag: "SITE", run: () => window.open("https://satyamkumar.me/tare-mac/", "_blank", "noopener") },
  { label: "Open Phone Link Case Study Modal", tag: "MODAL", run: () => document.getElementById("case-dialog")?.showModal() },
  { label: "Jump -> Contribution Telemetry", tag: "#telemetry", run: () => document.getElementById("telemetry")?.scrollIntoView() },
  { label: "Jump -> Flagship Systems", tag: "#projects", run: () => document.getElementById("projects")?.scrollIntoView() },
  { label: "Jump -> Local AI Lab", tag: "#lab", run: () => document.getElementById("lab")?.scrollIntoView() },
  { label: "Jump -> Open-Source Deck", tag: "#opensource", run: () => document.getElementById("opensource")?.scrollIntoView() },
  { label: "Scramble Matrix Portrait", tag: "FX", run: () => { window.scrollTo({ top: 0, behavior: "smooth" }); scramblePortrait(); } },
  { label: "Cycle Accent Color (Emerald/Cyan/Violet/Amber)", tag: "ACCENT", run: cycleAccent },
  { label: "Toggle Light / Dark Scheme", tag: "THEME", run: toggleColorScheme },
  { label: "Copy Email (Satyamjha8424@gmail.com)", tag: "EMAIL", run: () => copyText(EMAIL) },
];

function renderPalette(q = "") {
  if (!list || !cliOut) return;
  const term = q.trim().toLowerCase();
  if (CLI_ANSWERS[term]) {
    cliOut.textContent = `$ ${term}\n${CLI_ANSWERS[term]}`;
    cliOut.classList.add("is-open");
  } else {
    cliOut.classList.remove("is-open");
  }
  list.innerHTML = "";
  COMMANDS.filter((c) => c.label.toLowerCase().includes(term) || c.tag.toLowerCase().includes(term)).forEach((cmd) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cmd-item-btn";
    btn.innerHTML = `<span>${cmd.label}</span><span class="text-accent">${cmd.tag}</span>`;
    btn.addEventListener("click", () => {
      closeDialogAnimated(palette);
      cmd.run();
    });
    li.appendChild(btn);
    list.appendChild(li);
  });
}

function openPalette() {
  if (!palette) return;
  renderPalette("");
  if (input) input.value = "";
  palette.showModal();
}
input?.addEventListener("input", (e) => renderPalette(e.target.value));
input?.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const v = input.value.trim().toLowerCase();
  if (v === "theme") { e.preventDefault(); cycleAccent(); }
  else if (v === "mode") { e.preventDefault(); toggleColorScheme(); }
  else if (v === "matrix") { e.preventDefault(); closeDialogAnimated(palette); window.scrollTo({ top: 0, behavior: "smooth" }); scramblePortrait(); }
  else if (v === "brew") { e.preventDefault(); copyText(BREW_CMD, "Copied Homebrew command!"); }
  else if (v === "email") { e.preventDefault(); copyText(EMAIL); }
});
document.getElementById("open-palette")?.addEventListener("click", openPalette);
document.getElementById("open-palette-hero")?.addEventListener("click", openPalette);

window.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (palette?.open) closeDialogAnimated(palette);
    else openPalette();
  }
});
