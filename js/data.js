/**
 * Grounded portfolio dataset for Satyam Kumar (satyamkumar.me).
 * Zero fabricated testimonials, zero invented metrics, zero em dashes.
 */

export const ROLES = [
  "UI/UX Designer",
  "App Developer",
  "Graphic Designer",
  "Photographer",
];

export const DOORS = [
  {
    id: "ui-ux",
    index: "01",
    label: "UI/UX Design",
    roomTitle: "Interface & Spatial Systems",
    summary:
      "Clear hierarchy, calm darkroom contrast, and fast decision flows for desktop and mobile utilities.",
    image: "./assets/mockup-macos-dashboard.webp",
    imageAlt: "Tare macOS dashboard with radial Space Lens",
    links: [
      { title: "Tare Suite Case Study", href: "./work/tare-suite.html" },
      { title: "Phone Link Dashboard", href: "./work/phone-link-mac.html" },
    ],
  },
  {
    id: "web-dev",
    index: "02",
    label: "Web Development",
    roomTitle: "Full-Stack & Interactive Web",
    summary:
      "Hybrid RAG portals, campus ERP tools, and responsive WebGL sites built with strict performance budgets.",
    image: "./assets/hero-tare-suite.webp",
    imageAlt: "Cross-platform product showcase rendered for web",
    links: [
      { title: "CampusOS Case Study", href: "./work/campus-os.html" },
      { title: "Sentinel DevOps Agent", href: "./work/sentinel-devops-agent.html" },
    ],
  },
  {
    id: "app-dev",
    index: "03",
    label: "App Development",
    roomTitle: "Native macOS, iOS & Android",
    summary:
      "Local-first SwiftUI and Kotlin tools engineered without cloud telemetry or heavy dependencies.",
    image: "./assets/screenshot-macos.webp",
    imageAlt: "Real screenshot of Phone Link for Mac on macOS",
    links: [
      { title: "Phone Link for Mac", href: "./work/phone-link-mac.html" },
      { title: "MacLink Hotspot (AWDL)", href: "./work/maclink-hotspot.html" },
    ],
  },
  {
    id: "graphic-design",
    index: "04",
    label: "Graphic Design",
    roomTitle: "Visual Identity & Photography",
    summary:
      "Editorial typography, custom app icons, hardware staging compositions, and quiet architectural framing.",
    image: "./assets/mockup-mobile-duo.webp",
    imageAlt: "Dual mobile visual composition for Tare Pocket and Tare Droid",
    links: [
      { title: "Edge Vision MLOps", href: "./work/edge-vision-mlops.html" },
      { title: "Tare Mobile Visuals", href: "./work/tare-suite.html" },
    ],
  },
];

export const TIMELINE = [
  {
    year: "2026",
    phase: "Present / Flagship Shipping",
    title: "Native continuity suites and open-source infrastructure",
    summary:
      "Shipped local-first macOS, iOS, and Android software with reproducible CI releases, checksums, and Homebrew distribution. Ranked #1 on Google for 'phone link mac github'.",
    items: [
      { key: "01", text: "Tare Suite v1.1.0 (MIT): ~70 GiB reclaimed on Apple Silicon" },
      { key: "02", text: "Phone Link for Mac v2.0.0: LAN + BT continuity with PeerGuard" },
      { key: "03", text: "MacLink Hotspot v1.3.0: 5 GHz AWDL bridge (awdl0 to owl0)" },
      { key: "04", text: "6 open upstream PRs across BerriAI/litellm and traceloop/openllmetry" },
    ],
  },
  {
    year: "2025",
    phase: "AI Systems & Product Engineering",
    title: "Deterministic RAG, agent sandboxes, and edge computer vision",
    summary:
      "Focused on measurable, testable AI applications rather than static demos: hybrid retrieval pipelines, isolated LangGraph review runners, and quantized ONNX vision telemetry.",
    items: [
      { key: "01", text: "CampusOS: Hybrid BM25 + Dense RRF syllabus and scholarship engine" },
      { key: "02", text: "Sentinel DevOps Agent: secret redaction and network-disabled Docker" },
      { key: "03", text: "Edge Vision MLOps: INT8 ONNX (-75% tensor RAM) and ADWIN/PSI drift watch" },
      { key: "04", text: "Sandip University ERP: React 19 attendance and CGPA simulation portal" },
    ],
  },
  {
    year: "2024",
    phase: "Web & 3D Interaction Craft",
    title: "Interactive TypeScript, Three.js, and Android Capacitor builds",
    summary:
      "Expanded from backend Python systems into interactive visual work: custom WebGL environments, responsive mobile web apps, and interface prototyping.",
    items: [
      { key: "01", text: "Built 3D browser builds including Bharat Sniper and Gully Surfers" },
      { key: "02", text: "Packaged mobile experiences through Capacitor Android pipelines" },
      { key: "03", text: "Refined visual rhythm, typographic pairing, and motion restraint" },
    ],
  },
  {
    year: "2023",
    phase: "Core Foundations",
    title: "Computer science, visual design, and photography practice",
    summary:
      "Strengthened fundamentals in algorithms, relational data modeling, Python tooling, and composition through personal photography and layout studies at Sandip University, Nashik.",
    items: [
      { key: "01", text: "B.Tech AI & ML coursework at Sandip University, Nashik" },
      { key: "02", text: "Practiced natural-light framing and minimal color grading" },
      { key: "03", text: "Adopted Git-based workflows, Linux CLI tooling, and clean documentation" },
    ],
  },
  {
    year: "2022",
    phase: "Origin",
    title: "First builds in code and visual storytelling",
    summary:
      "Started combining programming curiosity with an eye for calm, structured interfaces. Learned how layout, contrast, and engineering reliability reinforce each other.",
    items: [
      { key: "01", text: "First HTML, CSS, JavaScript, and Python experiments" },
      { key: "02", text: "Explored minimal editorial layouts and poster typography" },
    ],
  },
];

export const PROJECTS = [
  {
    id: "phone-link-mac",
    year: "2026",
    title: "Phone Link for Mac",
    discipline: "App Development",
    category: "app",
    stack: "SwiftUI / Kotlin / TCP",
    summary:
      "Local Wi-Fi and Bluetooth Android-to-macOS continuity with 22 FPS screen mirroring, SMS, call audio, and PeerGuard auth.",
    href: "./work/phone-link-mac.html",
    repo: "https://github.com/Satyamjha108/phone-link-mac",
  },
  {
    id: "tare-suite",
    year: "2026",
    title: "Tare Suite",
    discipline: "UI/UX & App",
    category: "ui",
    stack: "SwiftUI / CLI / Kotlin",
    summary:
      "Offline, Trash-first storage cleaner for macOS, iPhone, and Android with Ollama duplicate blob auditing.",
    href: "./work/tare-suite.html",
    repo: "https://github.com/Satyamjha108/tare-mac",
  },
  {
    id: "maclink-hotspot",
    year: "2026",
    title: "MacLink Hotspot",
    discipline: "App Development",
    category: "app",
    stack: "C / Kotlin / AWDL",
    summary:
      "5 GHz peer-to-peer AWDL internet bridge between Apple Silicon macOS and rooted Android with RAM-only kernel loading.",
    href: "./work/maclink-hotspot.html",
    repo: "https://github.com/Satyamjha108/awdl-breeze-bridge",
  },
  {
    id: "campus-os",
    year: "2025",
    title: "CampusOS",
    discipline: "Web Development",
    category: "web",
    stack: "React 19 / FastAPI / RAG",
    summary:
      "Unified student portal combining attendance forecasting, CGPA simulation, and Hybrid BM25 + Dense RRF search.",
    href: "./work/campus-os.html",
    repo: "https://github.com/Satyamjha108/campus-os",
  },
  {
    id: "sentinel-devops-agent",
    year: "2025",
    title: "Sentinel DevOps Agent",
    discipline: "Web & AI Systems",
    category: "web",
    stack: "LangGraph / Docker / OTel",
    summary:
      "Self-hosted PR reviewer with secret redaction, prompt-injection defense, and isolated Docker verification runs.",
    href: "./work/sentinel-devops-agent.html",
    repo: "https://github.com/Satyamjha108/sentinel-devops-agent",
  },
  {
    id: "edge-vision-mlops",
    year: "2025",
    title: "Edge Vision MLOps",
    discipline: "Graphic & Vision",
    category: "design",
    stack: "ONNX INT8 / OpenCV / WS",
    summary:
      "Quantized edge vision pipeline reducing tensor RAM by 75% with ADWIN/PSI concept drift monitoring.",
    href: "./work/edge-vision-mlops.html",
    repo: "https://github.com/Satyamjha108/edge-vision-mlops",
  },
  {
    id: "bharat-civic-scheme-rag",
    year: "2025",
    title: "Bharat Civic Scheme RAG",
    discipline: "Web Development",
    category: "web",
    stack: "Python / Pydantic / RAG",
    summary:
      "Grounded scholarship and welfare eligibility assistant reaching 1.000 Recall@1 at 0.567 ms average query latency.",
    href: "https://satyamjha108.github.io/bharat-civic-scheme-rag/",
    repo: "https://github.com/Satyamjha108/bharat-civic-scheme-rag",
    external: true,
  },
  {
    id: "sandip-university-erp",
    year: "2025",
    title: "Sandip University ERP",
    discipline: "UI/UX Design",
    category: "ui",
    stack: "React / Express / Vite",
    summary:
      "Student dashboard redesign focused on clear academic planning, responsive layouts, and hardened Express 5 routes.",
    href: "https://github.com/Satyamjha108/sandip-university-erp",
    repo: "https://github.com/Satyamjha108/sandip-university-erp",
    external: true,
  },
  {
    id: "bharat-sniper",
    year: "2024",
    title: "Bharat Sniper (3D Web)",
    discipline: "Graphic & 3D",
    category: "design",
    stack: "TypeScript / Three.js",
    summary:
      "Browser-based 3D interactive build packaged with Web Audio synthesis and Capacitor Android export.",
    href: "https://github.com/Satyamjha108/bharat-sniper",
    repo: "https://github.com/Satyamjha108/bharat-sniper",
    external: true,
  },
  {
    id: "gully-surfers",
    year: "2024",
    title: "Gully Surfers (3D Web)",
    discipline: "Graphic & 3D",
    category: "design",
    stack: "TypeScript / Three.js",
    summary:
      "Fast-paced Three.js street runner built with procedural geometry and automated unit tests.",
    href: "https://github.com/Satyamjha108/gully-surfers",
    repo: "https://github.com/Satyamjha108/gully-surfers",
    external: true,
  },
];

export const OPEN_SOURCE_PRS = [
  {
    repo: "BerriAI/litellm #58464",
    summary: "Propagate top-level require_approval in MCP chat completions handler.",
    status: "Approved",
    approved: true,
    href: "https://github.com/BerriAI/litellm/pull/58464",
  },
  {
    repo: "traceloop/openllmetry #4957",
    summary: "Propagate trace context for MCP client requests with params=None.",
    status: "Open",
    approved: false,
    href: "https://github.com/traceloop/openllmetry/pull/4957",
  },
  {
    repo: "traceloop/openllmetry #4855",
    summary: "Record token usage and duration metrics from OpenAI Agents span-end hooks.",
    status: "Open",
    approved: false,
    href: "https://github.com/traceloop/openllmetry/pull/4855",
  },
  {
    repo: "traceloop/openllmetry #4856",
    summary: "Handle tool-only chunks with missing or null content in Ollama streams.",
    status: "Open",
    approved: false,
    href: "https://github.com/traceloop/openllmetry/pull/4856",
  },
  {
    repo: "jaywcjlove/awesome-mac #6095",
    summary: "Submit Phone Link for Mac to the curated awesome-mac directory.",
    status: "Open",
    approved: false,
    href: "https://github.com/jaywcjlove/awesome-mac/pull/6095",
  },
  {
    repo: "open-source-mac-os-apps #3046",
    summary: "Submit Phone Link for Mac to Open-Source macOS Apps catalog.",
    status: "Open",
    approved: false,
    href: "https://github.com/serhii-londar/open-source-mac-os-apps/pull/3046",
  },
];
