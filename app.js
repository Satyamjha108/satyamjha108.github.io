const EMAIL = "Satyamjha8424@gmail.com";
const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// --- 1. Live IST Clock ---
const clockEl = document.getElementById("ist-clock");
function updateClock() {
  if (!clockEl) return;
  clockEl.textContent = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());
}
updateClock();
setInterval(updateClock, 1000);

// --- 2. Web Audio API HUD SFX (muted by default) ---
let sfxEnabled = false;
let audioCtx = null;
const sfxBtn = document.getElementById("sfx-toggle");
const sfxLabel = document.getElementById("sfx-label");

function playBlip(freq = 640, duration = 0.045, type = "sine") {
  if (!sfxEnabled) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.35, audioCtx.currentTime + duration);
    gain.gain.setValueAtTime(0.035, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch {
    // AudioContext blocked or unavailable
  }
}

sfxBtn?.addEventListener("click", () => {
  sfxEnabled = !sfxEnabled;
  sfxBtn.setAttribute("aria-pressed", String(sfxEnabled));
  if (sfxLabel) sfxLabel.textContent = sfxEnabled ? "SFX: ON" : "SFX: OFF";
  if (sfxEnabled) playBlip(760, 0.08, "triangle");
});

document.querySelectorAll("[data-sfx='hover']").forEach((el) => {
  el.addEventListener("mouseenter", () => playBlip(520, 0.03));
  el.addEventListener("click", () => playBlip(820, 0.05, "triangle"));
});

// --- 3. Toast & Copy Email ---
const toastEl = document.getElementById("hud-toast");
let toastTimer = null;
function showToast(msg) {
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2400);
}

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(EMAIL);
    showToast(`COPIED // ${EMAIL}`);
  } catch {
    showToast(`EMAIL // ${EMAIL}`);
  }
  playBlip(920, 0.06, "triangle");
}

document.getElementById("hero-copy-email")?.addEventListener("click", copyEmail);
document.getElementById("dock-email")?.addEventListener("click", copyEmail);

// --- 4. Cyber-Scramble Text Decoder ---
const HEX_GLYPHS = "0123456789ABCDEF#/_$";
function scrambleText(el, durationMs = 750) {
  const finalText = el.dataset.final || el.textContent || "";
  if (REDUCED_MOTION || !finalText) {
    el.textContent = finalText;
    return;
  }
  const start = performance.now();
  function frame(now) {
    const progress = Math.min(1, (now - start) / durationMs);
    const lockCount = Math.floor(progress * finalText.length);
    let out = "";
    for (let i = 0; i < finalText.length; i += 1) {
      const ch = finalText[i];
      if (i < lockCount || ch === " " || ch === "/") {
        out += ch;
      } else {
        out += HEX_GLYPHS[Math.floor(Math.random() * HEX_GLYPHS.length)];
      }
    }
    el.textContent = out;
    if (progress < 1) requestAnimationFrame(frame);
    else el.textContent = finalText;
  }
  requestAnimationFrame(frame);
}

document.querySelectorAll(".scramble-target").forEach((el, idx) => {
  setTimeout(() => scrambleText(el, 700 + idx * 250), idx * 140);
});

// --- 5. Spotlight & 3D Perspective Tilt ---
document.querySelectorAll("[data-spotlight]").forEach((panel) => {
  panel.addEventListener("pointermove", (e) => {
    const r = panel.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    panel.style.setProperty("--mx", `${x}px`);
    panel.style.setProperty("--my", `${y}px`);

    if (panel.hasAttribute("data-tilt") && !REDUCED_MOTION && window.innerWidth > 960) {
      const rx = ((y / r.height) - 0.5) * -5;
      const ry = ((x / r.width) - 0.5) * 5;
      panel.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    }
  });
  panel.addEventListener("pointerleave", () => {
    if (panel.hasAttribute("data-tilt")) {
      panel.style.transform = "";
    }
  });
});

// --- 6. Card 3-Mode Switcher + Auto-Typing CLI ---
const CLI_STREAMS = {
  campus: [
    "$ curl -X POST /api/rag/query -d '{\"query\":\"DBMS B-Tree indexing\",\"mode\":\"hybrid\"}'",
    "[hybrid_rag] BM25(top=5) + Dense(nomic-embed) -> RRF k=60",
    "[ollama] synthesized via qwen3.5:9b-mlx (grounded=true)",
    "-> citation: [CS301_DBMS_Unit3.pdf p.14] rrf_score=0.0328",
    "-> latency_ms: 18.4ms | status: 200 OK",
  ],
  sentinel: [
    "$ sentinel-agent review --repo ./target --sandbox docker",
    "[guardrails] redacted 1 PII email, 0 prompt-injections",
    "[langgraph] planner -> coder (qwen2.5-coder) -> verifier",
    "[docker] image=sentinel-sandbox:py311 network_disabled=True mem=512m",
    "-> 1 passed in 0.00s (duration=175.4ms) | status: VERIFIED",
  ],
  edge: [
    "$ python -m scripts.generate_benchmarks --quant int8",
    "[onnxruntime] FP32 p50=38.6ms | INT8 p50=14.2ms (-63.2% latency)",
    "[streamguard] ADWIN window=64 | PSI=0.41 (> 0.25 DRIFT ALERT)",
    "[retrain] triggered PEFT LoRA fine-tune -> exported model_int8.onnx",
    "-> PROMETHEUS /metrics updated | FPS: 70.4",
  ],
};

const activeTypers = new Map();
function startTypingStream(key) {
  const pre = document.querySelector(`.mini-cli[data-stream="${key}"]`);
  if (!pre) return;
  const full = CLI_STREAMS[key].join("\n");
  if (REDUCED_MOTION) {
    pre.textContent = full;
    return;
  }
  clearInterval(activeTypers.get(key));
  pre.textContent = "";
  let i = 0;
  const id = setInterval(() => {
    i += 3;
    pre.textContent = full.slice(0, i);
    if (i >= full.length) clearInterval(id);
  }, 14);
  activeTypers.set(key, id);
}

document.querySelectorAll(".mode-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const card = tab.dataset.card;
    const mode = tab.dataset.mode;
    const group = tab.closest(".holo-card");
    if (!group || !card || !mode) return;

    group.querySelectorAll(".mode-tab").forEach((t) => {
      const active = t === tab;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
    });
    group.querySelectorAll(".mode-panel").forEach((p) => {
      p.classList.toggle("is-active", p.dataset.panel === `${card}-${mode}`);
    });
    if (mode === "term") startTypingStream(card);
    playBlip(680, 0.04);
  });
});

// --- 7. Native <dialog> Light-Dismiss Fallback (Safari) + ReturnValue Reset ---
if (!("closedBy" in HTMLDialogElement.prototype)) {
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (e) => {
      pressedOutside = outside(e, dialog);
    });
    dialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && outside(e, dialog)) dialog.close();
    });
  }
}

document.querySelectorAll("dialog").forEach((d) => {
  d.addEventListener("close", () => {
    d.returnValue = "";
  });
});

// --- 8. Command Palette (⌘K / Ctrl+K) ---
const paletteDialog = document.getElementById("command-palette");
const paletteSearch = document.getElementById("palette-search");
const paletteList = document.getElementById("palette-list");

const PALETTE_COMMANDS = [
  { label: "Jump -> Flagship Systems Matrix", tag: "#systems", run: () => document.getElementById("systems")?.scrollIntoView() },
  { label: "Jump -> Local AI Lab & Engineering Matrix", tag: "#lab", run: () => document.getElementById("lab")?.scrollIntoView() },
  { label: "Launch -> Mini AI Terminal", tag: "SHELL", run: () => openTerminal() },
  { label: "Action -> Copy Email (Satyamjha8424@gmail.com)", tag: "CLIPBOARD", run: () => copyEmail() },
  { label: "Repo -> CampusOS (GitHub)", tag: "SYS_01", run: () => window.open("https://github.com/Satyamjha108/campus-os", "_blank", "noopener") },
  { label: "Repo -> Sentinel DevOps Agent (GitHub)", tag: "SYS_02", run: () => window.open("https://github.com/Satyamjha108/sentinel-devops-agent", "_blank", "noopener") },
  { label: "Repo -> Edge Vision MLOps (GitHub)", tag: "SYS_03", run: () => window.open("https://github.com/Satyamjha108/edge-vision-mlops", "_blank", "noopener") },
  { label: "Social -> LinkedIn (/in/satyamkumarjhha)", tag: "LINK", run: () => window.open("https://linkedin.com/in/satyamkumarjhha", "_blank", "noopener") },
  { label: "Social -> Instagram (@satyam_jhha_)", tag: "LINK", run: () => window.open("https://instagram.com/satyam_jhha_", "_blank", "noopener") },
];

function renderPalette(query = "") {
  if (!paletteList) return;
  const q = query.trim().toLowerCase();
  const filtered = PALETTE_COMMANDS.filter(
    (c) => c.label.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q),
  );
  paletteList.innerHTML = "";
  filtered.forEach((cmd) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "palette-btn";
    btn.innerHTML = `<span>${cmd.label}</span><span class="text-cyan">${cmd.tag}</span>`;
    btn.addEventListener("click", () => {
      paletteDialog?.close();
      cmd.run();
    });
    li.appendChild(btn);
    paletteList.appendChild(li);
  });
}

function openPalette() {
  if (!paletteDialog) return;
  renderPalette("");
  if (paletteSearch) paletteSearch.value = "";
  paletteDialog.showModal();
  playBlip(720, 0.05, "triangle");
}

paletteSearch?.addEventListener("input", (e) => renderPalette(e.target.value));
document.getElementById("open-palette-top")?.addEventListener("click", openPalette);
document.getElementById("dock-palette")?.addEventListener("click", openPalette);

window.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (paletteDialog?.open) paletteDialog.close();
    else openPalette();
  }
});

// --- 9. Mini AI Terminal Modal ---
const terminalDialog = document.getElementById("ai-terminal-dialog");
const terminalOut = document.getElementById("terminal-output");
const terminalForm = document.getElementById("terminal-form");
const terminalInput = document.getElementById("terminal-input");

const TERMINAL_RESPONSES = {
  help: "Commands: help | projects | stack | hardware | benchmarks | contact | clear",
  projects:
    "1. CampusOS -> github.com/Satyamjha108/campus-os\n2. Sentinel DevOps Agent -> github.com/Satyamjha108/sentinel-devops-agent\n3. Edge Vision MLOps -> github.com/Satyamjha108/edge-vision-mlops",
  stack: "Python 3.11+ · FastAPI · LangGraph · ONNX INT8 · PyTorch PEFT · Ollama · React 19 · TypeScript · Docker",
  hardware: "NODE: NASHIK-IN // Apple Silicon (16GB Unified Memory) // Q4_K_M + INT8 + Colima Docker",
  benchmarks: "INT8 Inference: 14.2ms | Hybrid RRF Precision: 94.8% | Docker Sandbox Boot: 175ms | ADWIN PSI Drift: 0.41",
  contact: `Email: ${EMAIL} | GitHub: @Satyamjha108 | LinkedIn: /in/satyamkumarjhha | IG: @satyam_jhha_`,
};

function appendTerminal(text) {
  if (!terminalOut) return;
  terminalOut.textContent += (terminalOut.textContent ? "\n" : "") + text;
  terminalOut.scrollTop = terminalOut.scrollHeight;
}

function openTerminal() {
  if (!terminalDialog) return;
  if (terminalOut && !terminalOut.textContent) {
    appendTerminal("SATYAM_AI_SHELL initialized. Type 'help' for available commands.");
  }
  terminalDialog.showModal();
  playBlip(780, 0.05, "triangle");
}

document.getElementById("open-terminal-top")?.addEventListener("click", openTerminal);
document.getElementById("hero-terminal-btn")?.addEventListener("click", openTerminal);
document.getElementById("dock-terminal")?.addEventListener("click", openTerminal);

terminalForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const cmd = (terminalInput?.value || "").trim().toLowerCase();
  if (!cmd) return;
  if (terminalInput) terminalInput.value = "";
  if (cmd === "clear") {
    if (terminalOut) terminalOut.textContent = "";
    return;
  }
  appendTerminal(`$ ${cmd}`);
  appendTerminal(TERMINAL_RESPONSES[cmd] || `Unknown command '${cmd}'. Try 'help'.`);
  playBlip(640, 0.04);
});

// --- 10. Three.js 3D Neural Core + Canvas 2D Fallback ---
async function initNeuralCore() {
  const canvas = document.getElementById("neural-core-canvas");
  if (!canvas) return;

  const pointer = { x: 0, y: 0 };
  window.addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  });

  try {
    const THREE = await import("https://esm.sh/three@0.170.0");
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    camera.position.z = 5.4;

    const coreGeo = new THREE.IcosahedronGeometry(1.75, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      wireframe: true,
      transparent: true,
      opacity: 0.34,
    });
    const coreMesh = new THREE.Mesh(coreGeo, wireMat);
    scene.add(coreMesh);

    const innerGeo = new THREE.IcosahedronGeometry(1.05, 0);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    scene.add(innerMesh);

    const count = 180;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const r = 2.4 + Math.random() * 2.2;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({ color: 0x10b981, size: 0.04, transparent: true, opacity: 0.75 });
    const stars = new THREE.Points(pGeo, pMat);
    scene.add(stars);

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / Math.max(1, rect.height);
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);

    const paletteColors = [new THREE.Color(0x06b6d4), new THREE.Color(0x8b5cf6), new THREE.Color(0x10b981)];
    function animate() {
      if (!REDUCED_MOTION) {
        const scrollRatio = Math.min(1, window.scrollY / Math.max(1, document.body.scrollHeight - window.innerHeight));
        const speedBoost = 1 + scrollRatio * 2.2;
        coreMesh.rotation.y += 0.0032 * speedBoost;
        coreMesh.rotation.x += 0.0018 * speedBoost;
        innerMesh.rotation.y -= 0.0045 * speedBoost;
        stars.rotation.y += 0.0012;

        coreMesh.position.x += (pointer.x * 0.35 - coreMesh.position.x) * 0.05;
        coreMesh.position.y += (pointer.y * 0.25 - coreMesh.position.y) * 0.05;

        const hueMix = scrollRatio < 0.5 ? scrollRatio * 2 : (scrollRatio - 0.5) * 2;
        const c1 = scrollRatio < 0.5 ? paletteColors[0] : paletteColors[1];
        const c2 = scrollRatio < 0.5 ? paletteColors[1] : paletteColors[2];
        wireMat.color.copy(c1).lerp(c2, hueMix);
      }
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }
    animate();
  } catch {
    // Graceful 2D Canvas fallback if Three.js CDN/WebGL unavailable
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const pts = Array.from({ length: 42 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0015,
      vy: (Math.random() - 0.5) * 0.0015,
    }));
    const draw = () => {
      const r = canvas.parentElement.getBoundingClientRect();
      canvas.width = r.width;
      canvas.height = r.height;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "rgba(6, 182, 212, 0.55)";
      pts.forEach((p) => {
        if (!REDUCED_MOTION) {
          p.x = (p.x + p.vx + 1) % 1;
          p.y = (p.y + p.vy + 1) % 1;
        }
        ctx.beginPath();
        ctx.arc(p.x * canvas.width, p.y * canvas.height, 2, 0, Math.PI * 2);
        ctx.fill();
      });
      requestAnimationFrame(draw);
    };
    draw();
  }
}

initNeuralCore();
