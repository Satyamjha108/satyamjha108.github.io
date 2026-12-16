const EMAIL = "Satyamjha8424@gmail.com";
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// --- 1. Toast & Copy Email ---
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

// --- 2. Cursor-Spotlight Dot Matrix (rAF) ---
if (!REDUCED_MOTION) {
  let mx = -400;
  let my = -400;
  let dirty = false;
  window.addEventListener("pointermove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    dirty = true;
  });
  const tick = () => {
    if (dirty) {
      document.documentElement.style.setProperty("--mouse-x", `${mx}px`);
      document.documentElement.style.setProperty("--mouse-y", `${my}px`);
      dirty = false;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// --- 3. Scroll-Reveal Stagger (IntersectionObserver) ---
const revealEls = document.querySelectorAll(".reveal");
if (!REDUCED_MOTION && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 },
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

// --- 4. Magnetic Hover Physics (up to 4px) ---
if (!REDUCED_MOTION && window.matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      const dx = Math.max(-4, Math.min(4, ((e.clientX - r.left) / r.width - 0.5) * 8));
      const dy = Math.max(-4, Math.min(4, ((e.clientY - r.top) / r.height - 0.5) * 8));
      btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    });
    btn.addEventListener("pointerleave", () => {
      btn.style.transform = "";
    });
  });
}

// --- 5. Project Card 3-Tab Switcher & Sample Streaming ---
const SAMPLES = {
  campus: JSON.stringify(
    {
      query: "How does RRF combine BM25 and Dense search?",
      mode: "hybrid",
      latency_ms: 18.4,
      rrf_precision: 0.948,
      citations: [{ source: "ML_Hybrid_RAG.pdf", page: 14, rrf_score: 0.0328 }],
    },
    null,
    2,
  ),
  sentinel: `[guardrails] redacted 1 secret (sk-proj-***) prior to LLM\n[docker] booted sentinel-sandbox:py311 (network_disabled=True) in 175ms\n[pytest] 1 passed in 0.00s | status: VERIFIED`,
  edge: JSON.stringify(
    {
      fp32_p50_ms: 38.6,
      int8_p50_ms: 14.2,
      memory_reduction_pct: 75,
      adwin_psi: 0.44,
      drift_alert: true,
      retrain_pipeline: "LoRA PEFT -> model_int8.onnx",
    },
    null,
    2,
  ),
  phonelink: JSON.stringify(
    {
      device: "Xiaomi 2406ERN9CI",
      release: "v2.2.0",
      transport: "Local Wi-Fi (Zero Cloud)",
      ports: { control: 48721, audio_pcm: 48722, files: 48723, screen_mirror: 48724 },
      features: ["Screen Mirror + Touch", "Dialer + Call Audio", "SMS Inbox", "File Explorer", "Photos"],
    },
    null,
    2,
  ),
};

document.querySelectorAll("[data-card][data-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const card = btn.dataset.card;
    const tab = btn.dataset.tab;
    const root = btn.closest(".card");
    if (!root || !card || !tab) return;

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

const streamTimers = new Map();
document.querySelectorAll("[data-run-sample]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.runSample;
    const pre = document.querySelector(`.term-pre[data-output="${key}"]`);
    if (!key || !pre) return;
    const text = SAMPLES[key];
    if (REDUCED_MOTION) {
      pre.textContent = text;
      return;
    }
    clearInterval(streamTimers.get(key));
    pre.textContent = "";
    let i = 0;
    const id = setInterval(() => {
      i += 4;
      pre.textContent = text.slice(0, i);
      if (i >= text.length) clearInterval(id);
    }, 12);
    streamTimers.set(key, id);
  });
});

document.querySelectorAll("[data-copy-sample]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.copySample;
    const pre = document.querySelector(`.term-pre[data-output="${key}"]`);
    if (pre) copyText(pre.textContent || "", "Copied terminal output");
  });
});

// --- 6. Apple Silicon Local AI Lab Switcher ---
const LAB_PRESETS = {
  campus: { w: "5.4 GB", wp: 34, kv: "1.8 GB", kvp: 11, hd: "8.8 GB", hdp: 55, tp: "48.5 t/s · 18.4ms RRF", rt: "Ollama Q4_K_M + FastAPI" },
  sentinel: { w: "4.8 GB", wp: 30, kv: "1.4 GB", kvp: 9, hd: "9.8 GB", hdp: 61, tp: "175ms Sandbox Boot · 4/4 Pass", rt: "LangGraph + Colima Docker" },
  edge: { w: "0.4 GB", wp: 3, kv: "0.6 GB", kvp: 4, hd: "15.0 GB", hdp: 93, tp: "14.2ms INT8 p50 · 70 FPS", rt: "ONNX Runtime INT8 + ADWIN" },
};

document.querySelectorAll("[data-lab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-lab]").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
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
  });
});

// --- 7. Native ⌘K Command Palette & Quick Terminal ---
const dialog = document.getElementById("command-palette");
const input = document.getElementById("palette-input");
const list = document.getElementById("palette-list");
const cliOut = document.getElementById("palette-cli-out");

if (!("closedBy" in HTMLDialogElement.prototype) && dialog) {
  let outsideDown = false;
  const isOutside = (e) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  dialog.addEventListener("pointerdown", (e) => { outsideDown = isOutside(e); });
  dialog.addEventListener("pointerup", (e) => { if (outsideDown && isOutside(e)) dialog.close(); });
}
dialog?.addEventListener("close", () => { dialog.returnValue = ""; });

const ACCENTS = ["emerald", "cyan", "violet"];
let accentIdx = 0;
function cycleAccent() {
  accentIdx = (accentIdx + 1) % ACCENTS.length;
  document.documentElement.dataset.accent = ACCENTS[accentIdx];
  showToast(`Accent: ${ACCENTS[accentIdx].toUpperCase()}`);
}

const CLI_ANSWERS = {
  whoami: "Satyam Kumar — B.Tech AI & ML @ Sandip University, Nashik.",
  oss: "BerriAI/litellm PR #58464 | traceloop/openllmetry PR #4855",
  stack: "Python 3.11+ · FastAPI · LangGraph · ONNX INT8 · Ollama · React 19 · Docker",
};

const COMMANDS = [
  { label: "Jump -> CampusOS", tag: "#card-campus", run: () => document.getElementById("card-campus")?.scrollIntoView() },
  { label: "Jump -> Sentinel DevOps Agent", tag: "#card-sentinel", run: () => document.getElementById("card-sentinel")?.scrollIntoView() },
  { label: "Jump -> Edge Vision MLOps", tag: "#card-edge", run: () => document.getElementById("card-edge")?.scrollIntoView() },
  { label: "Jump -> Phone Link for Mac", tag: "#card-phonelink", run: () => document.getElementById("card-phonelink")?.scrollIntoView() },
  { label: "Open -> Phone Link Releases (DMG/APK)", tag: "v2.2.0", run: () => window.open("https://github.com/Satyamjha108/phone-link-mac/releases/tag/v2.2.0", "_blank", "noopener") },
  { label: "Open -> CampusOS Live App", tag: "DEMO", run: () => window.open("https://satyamjha108.github.io/campus-os/", "_blank", "noopener") },
  { label: "Open -> Sentinel Live App", tag: "DEMO", run: () => window.open("https://satyamjha108.github.io/sentinel-devops-agent/", "_blank", "noopener") },
  { label: "Open -> Edge Vision Live App", tag: "DEMO", run: () => window.open("https://satyamjha108.github.io/edge-vision-mlops/", "_blank", "noopener") },
  { label: "Action -> Copy Email (Satyamjha8424@gmail.com)", tag: "EMAIL", run: () => copyText(EMAIL) },
  { label: "Theme -> Cycle Accent (Emerald / Cyan / Violet)", tag: "THEME", run: cycleAccent },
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
      dialog?.close();
      cmd.run();
    });
    li.appendChild(btn);
    list.appendChild(li);
  });
}

function openPalette() {
  if (!dialog) return;
  renderPalette("");
  if (input) input.value = "";
  dialog.showModal();
}

input?.addEventListener("input", (e) => renderPalette(e.target.value));
input?.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && input.value.trim().toLowerCase() === "theme") {
    e.preventDefault();
    cycleAccent();
  }
});
document.getElementById("open-palette")?.addEventListener("click", openPalette);
document.getElementById("open-palette-hero")?.addEventListener("click", openPalette);

window.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (dialog?.open) dialog.close();
    else openPalette();
  }
});
