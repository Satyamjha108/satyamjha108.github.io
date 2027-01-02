/**
 * Grounded portfolio dataset for Satyam Kumar (satyamkumar.me).
 * Zero fabricated testimonials, zero invented metrics, zero em dashes.
 */

export const ROLES = [
  "AI-First Developer",
  "UI/UX Designer",
  "App Developer",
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
    id: "ai-first",
    index: "04",
    label: "AI-First Dev",
    roomTitle: "AI for Everyday Betterment",
    summary:
      "Using local LLMs, RAG pipelines, and edge vision to build practical tools that help students, developers, and communities.",
    image: "./assets/mockup-mobile-duo.webp",
    imageAlt: "Dual mobile visual composition for Tare Pocket and Tare Droid",
    links: [
      { title: "Edge Vision MLOps", href: "./work/edge-vision-mlops.html" },
      { title: "Sentinel DevOps Agent", href: "./work/sentinel-devops-agent.html" },
    ],
  },
];

export const TIMELINE = [
  {
    year: "2026",
    phase: "Sandip University, Nashik / B.Tech AI & ML",
    title: "Joined B.Tech AI & ML (expected 2030) and started shipping publicly",
    summary:
      "Started undergraduate studies in AI & ML at Sandip University, Nashik. Guided by a simple goal: use AI and technology to better myself and the people around me. Open to internships and hackathons.",
    items: [
      { key: "01", text: "Phone Link for Mac v2.0.0: #1 on Google for 'phone link mac satyam kumar' & 'satyam'" },
      { key: "02", text: "Tare Suite v1.1.0 (MIT): ~70 GiB reclaimed on Apple Silicon" },
      { key: "03", text: "MacLink Hotspot v1.3.0: 5 GHz AWDL bridge (awdl0 to owl0)" },
      { key: "04", text: "CampusOS, Sentinel DevOps Agent, Edge Vision MLOps & Bharat Civic RAG" },
      { key: "05", text: "8 open upstream PRs across BerriAI/litellm, traceloop/openllmetry, and awesome-mac lists" },
    ],
  },
  {
    year: "2025",
    phase: "Patna, Bihar / IIT-JEE & Class 12 (PCM)",
    title: "PW Vidyapeeth, Patna (near ISKCON Temple)",
    summary:
      "Dedicated the year in Patna to IIT-JEE preparation at Physics Wallah Vidyapeeth alongside Class 12 PCM (Physics, Chemistry, Mathematics). Never-quitting persistence shaped how I tackle hard engineering problems.",
    items: [
      { key: "01", text: "Full-time JEE preparation at PW Vidyapeeth, ISKCON Temple branch, Patna" },
      { key: "02", text: "Class 12 subjects: Physics, Chemistry, and Mathematics (PCM)" },
      { key: "03", text: "Kept curious balance through photography, music, games, and cinema" },
    ],
  },
  {
    year: "2024",
    phase: "Madhubani to Patna / Class 10 (95%)",
    title: "Scored 95% in Class 10 and moved to Patna for JEE",
    summary:
      "Scored 95% in Class 10 CBSE and wrapped up five residential years at Jawahar Navodaya Vidyalaya (JNV), Madhubani (2019 to 2024) before moving to Patna to chase bigger challenges.",
    items: [
      { key: "01", text: "Class 10 board result: 95% (CBSE, JNV Madhubani)" },
      { key: "02", text: "Transitioned from Madhubani to Patna (PW Vidyapeeth) for IIT-JEE" },
    ],
  },
  {
    year: "2023",
    phase: "JNV Madhubani / Central Govt. Residential School",
    title: "Boarding school life, curiosity, and wanting to learn everything",
    summary:
      "Studied at Jawahar Navodaya Vidyalaya (JNV), Madhubani (Ranti, Rampatti, Bihar), a fully residential CBSE school under Navodaya Vidyalaya Samiti (Ministry of Education, est. 1986).",
    items: [
      { key: "01", text: "Residential campus life under Navodaya Vidyalaya Samiti (NVS)" },
      { key: "02", text: "Developed love for photography, music, movies, games, and tech" },
    ],
  },
  {
    year: "2022",
    phase: "JNV Madhubani / Class 8 (Enrolled 2019 to 2024)",
    title: "Class 8 foundations after cracking JNV & Sainik School at age 9",
    summary:
      "In 2022 I was in 8th standard at JNV Madhubani. Back at age 9, I cracked both the JNVST (Jawahar Navodaya Vidyalaya) and Sainik School entrance exams at the same time, setting an early habit of aiming high and never quitting.",
    items: [
      { key: "01", text: "Cracked both JNVST and Sainik School entrance exams at age 9" },
      { key: "02", text: "Class 8 student at Jawahar Navodaya Vidyalaya, Madhubani, Bihar" },
    ],
  },
];

export const PROJECTS = [
  {
    id: "portage",
    year: "2027",
    title: "Portage",
    discipline: "App Development",
    category: "app",
    stack: "Swift 6 / C11 / libusb",
    summary: "Browse Android storage over USB from macOS, stream large files and resume interrupted downloads on supported devices.",
    href: "./work/portage.html",
    repo: "https://github.com/Satyamjha108/portage",
  },
  {
    id: "phone-link-mac",
    year: "2026",
    title: "Phone Link for Mac",
    discipline: "App Development",
    category: "app",
    stack: "SwiftUI / Kotlin / TCP",
    summary:
      "Local Wi-Fi and Bluetooth Android-to-macOS continuity with 22 FPS screen mirroring, SMS, call audio, and PeerGuard auth (4 GitHub stars).",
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
    repo: "https://github.com/Satyamjha108/maclink-hotspot",
  },
  {
    id: "campus-os",
    year: "2026",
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
    year: "2026",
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
    year: "2026",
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
    year: "2026",
    title: "Bharat Civic Scheme RAG",
    discipline: "Web Development",
    category: "web",
    stack: "Python / Pydantic / RAG",
    summary:
      "Grounded scholarship and welfare eligibility assistant reaching 1.000 Recall@1 at 0.567 ms average query latency.",
    href: "https://satyamkumar.me/bharat-civic-scheme-rag/",
    repo: "https://github.com/Satyamjha108/bharat-civic-scheme-rag",
    external: true,
  },
  {
    id: "sandip-university-erp",
    year: "2026",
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
    year: "2026",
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
    year: "2026",
    title: "Gully Surfers (3D Web)",
    discipline: "Graphic & 3D",
    category: "design",
    stack: "TypeScript / Three.js",
    summary:
      "Fast-paced Three.js street runner built with procedural geometry and automated unit tests.",
    href: "https://satyamkumar.me/gully-surfers/",
    repo: "https://github.com/Satyamjha108/gully-surfers",
    external: true,
  },
  {
    id: "mac-digital-wellbeing",
    year: "2026",
    title: "Mac Digital Wellbeing",
    discipline: "App Development",
    category: "app",
    stack: "Swift 6.4 / Blood / WASM",
    summary:
      "Zero-sudo Screen Time and calibrated nanojoule battery attribution for Apple Silicon with a 2.0 KB WASM32 widget.",
    href: "./work/mac-digital-wellbeing.html",
    repo: "https://github.com/Satyamjha108/mac-digital-wellbeing",
  },
  {
    id: "zwinkit",
    year: "2026",
    title: "Zwinkit",
    discipline: "Web Development",
    category: "web",
    stack: "JavaScript / Vite / PWA",
    summary:
      "Campus quick-commerce, dining, and print-on-demand platform tailored for Sandip University, Nashik.",
    href: "https://satyamkumar.me/zwinkit/",
    repo: "https://github.com/Satyamjha108/zwinkit",
    external: true,
  },
  {
    id: "ludo-royal",
    year: "2026",
    title: "Ludo Royal v2.0",
    discipline: "UI/UX & Web Game",
    category: "design",
    stack: "JavaScript / CSS3 / APK",
    summary:
      "Liquid Glass 2-4 player Ludo with 3D tumbling die, 3-tier AI, auto-save, ambient audio, and Android APK.",
    href: "https://satyamkumar.me/ludo-royal/",
    repo: "https://github.com/Satyamjha108/ludo-royal",
    external: true,
  },
  {
    id: "serpent-and-summit",
    year: "2026",
    title: "Serpent & Summit v2.0",
    discipline: "UI/UX & Web Game",
    category: "design",
    stack: "HTML / SVG / APK",
    summary:
      "Liquid Glass Snakes & Ladders featuring 4 maps, curved SVG physics, Grace Charm tactic, and Android APK.",
    href: "https://satyamkumar.me/serpent-and-summit/",
    repo: "https://github.com/Satyamjha108/serpent-and-summit",
    external: true,
  },
  {
    id: "stone-paper-scissors",
    year: "2026",
    title: "RPS Royale",
    discipline: "Web Game & AI",
    category: "design",
    stack: "JavaScript / Markov AI",
    summary:
      "Stone Paper Scissors with Markov prediction AI, Elemental 5-Move mode, Power Cards, and 2P Pass & Play.",
    href: "https://satyamkumar.me/stone-paper-scissors/",
    repo: "https://github.com/Satyamjha108/stone-paper-scissors",
    external: true,
  },
  {
    id: "ai-systems-lab",
    year: "2026",
    title: "AI Systems Lab",
    discipline: "AI & ML Systems",
    category: "web",
    stack: "Python / RAG / MLOps",
    summary:
      "Consolidated lab of 11 focused AI/ML, GraphRAG, MLOps, LLM guardrails, and edge vision experiments.",
    href: "https://github.com/Satyamjha108/ai-systems-lab",
    repo: "https://github.com/Satyamjha108/ai-systems-lab",
    external: true,
  },
  {
    id: "nexus-graph-rag",
    year: "2026",
    title: "Nexus Graph RAG",
    discipline: "AI & ML Systems",
    category: "web",
    stack: "Python / NetworkX / FastAPI",
    summary:
      "Entity-aware Knowledge Graph + Hybrid Vector RAG engine with Neo4j Cypher export.",
    href: "https://github.com/Satyamjha108/nexus-graph-rag",
    repo: "https://github.com/Satyamjha108/nexus-graph-rag",
    external: true,
  },
  {
    id: "llm-guardrails-gateway",
    year: "2026",
    title: "LLM Guardrails Gateway",
    discipline: "AI & Security",
    category: "web",
    stack: "Python / Prometheus / Cache",
    summary:
      "Production AI API gateway with PII redaction, prompt-injection defense, semantic caching, and metrics.",
    href: "https://github.com/Satyamjha108/llm-guardrails-gateway",
    repo: "https://github.com/Satyamjha108/llm-guardrails-gateway",
    external: true,
  },
  {
    id: "streamguard-ml",
    year: "2026",
    title: "StreamGuard ML",
    discipline: "AI & ML Systems",
    category: "web",
    stack: "Python / ADWIN / PSI",
    summary:
      "Real-time streaming anomaly detection and concept-drift engine with automated retraining hooks.",
    href: "https://github.com/Satyamjha108/streamguard-ml",
    repo: "https://github.com/Satyamjha108/streamguard-ml",
    external: true,
  },
  {
    id: "distributed-ml-inference-worker",
    year: "2026",
    title: "Distributed ML Worker",
    discipline: "Backend & ML",
    category: "app",
    stack: "Python / Async / Batching",
    summary:
      "High-throughput async ML inference worker with dynamic micro-batching, backoff, and DLQ recovery.",
    href: "https://github.com/Satyamjha108/distributed-ml-inference-worker",
    repo: "https://github.com/Satyamjha108/distributed-ml-inference-worker",
    external: true,
  },
  {
    id: "multi-agent-code-sandbox",
    year: "2026",
    title: "Multi-Agent Code Sandbox",
    discipline: "AI & Security",
    category: "web",
    stack: "LangGraph / Docker / SSE",
    summary:
      "Autonomous LangGraph coding and verification sandbox with Docker isolation and React 19 trace UI.",
    href: "https://github.com/Satyamjha108/multi-agent-code-sandbox",
    repo: "https://github.com/Satyamjha108/multi-agent-code-sandbox",
    external: true,
  },
  {
    id: "homebrew-tap",
    year: "2026",
    title: "Homebrew Tap",
    discipline: "Developer Tooling",
    category: "app",
    stack: "Ruby / Homebrew",
    summary:
      "Official Homebrew tap distributing Tare Suite CLI/App and Phone Link for Mac via brew install.",
    href: "https://github.com/Satyamjha108/homebrew-tap",
    repo: "https://github.com/Satyamjha108/homebrew-tap",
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
    repo: "jaywcjlove/awesome-mac #6476",
    summary: "Submit Tare Suite to the curated awesome-mac directory.",
    status: "Open",
    approved: false,
    href: "https://github.com/jaywcjlove/awesome-mac/pull/6476",
  },
  {
    repo: "open-source-mac-os-apps #3194",
    summary: "Submit Tare Suite to Open-Source macOS Apps catalog.",
    status: "Open",
    approved: false,
    href: "https://github.com/serhii-londar/open-source-mac-os-apps/pull/3194",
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
