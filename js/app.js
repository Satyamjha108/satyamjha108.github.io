/**
 * Main interactive controller for satyamkumar.me
 * Uses vendored GSAP + ScrollTrigger and Three.js (zero external script CDNs).
 * Zero innerHTML assignments on dynamic data (safe DOM creation only).
 */
import { ROLES, DOORS, TIMELINE, PROJECTS, OPEN_SOURCE_PRS } from "./data.js";
import { logEvent, fetchJsonWithTimeout } from "./logger.js";

const BOOKMARKS_KEY = "satyam-saved-projects-v1";
const THEME_KEY = "satyam-theme-v1";
const SUBMIT_COOLDOWN_KEY = "satyam-brief-last-submit";
const COOLDOWN_MS = 30000;
const PAGE_SIZE = 4;

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
if (gsap && ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
}

// Frame-rate-independent exponential damping (matching smooothy's Core physics)
function damp(current, target, lambda, dt) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (typeof text === "string") node.textContent = text;
  return node;
}

function debounce(fn, waitMs = 200) {
  let timer = 0;
  return (...args) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => fn(...args), waitMs);
  };
}

function loadBookmarks() {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : []);
  } catch {
    return new Set();
  }
}

function saveBookmarks(set) {
  try {
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // Storage quota or privacy mode fallback
  }
}

function initTheme() {
  const btn = document.getElementById("theme-toggle");
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") {
      document.documentElement.dataset.theme = saved;
    }
  } catch {
    // Ignore storage errors
  }

  function currentTheme() {
    if (document.documentElement.dataset.theme) {
      return document.documentElement.dataset.theme;
    }
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }

  function syncLabel() {
    if (!btn) return;
    const mode = currentTheme();
    btn.textContent = mode === "dark" ? "Paper" : "Dark";
    btn.setAttribute("aria-label", mode === "dark" ? "Switch to warm paper theme" : "Switch to dark theme");
  }

  syncLabel();
  if (btn) {
    btn.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      try {
        window.localStorage.setItem(THEME_KEY, next);
      } catch {
        // Ignore storage errors
      }
      syncLabel();
      logEvent("info", "theme.change", { mode: next });
    });
  }
}

function initScrollRail() {
  const fill = document.getElementById("scroll-rail-fill");
  if (!fill) return;
  let pending = false;
  const update = () => {
    pending = false;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, window.scrollY / max));
    fill.style.transform = `scaleX(${ratio.toFixed(4)})`;
  };
  update();
  window.addEventListener(
    "scroll",
    () => {
      if (!pending) {
        pending = true;
        window.requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
}

function initRoleCycle() {
  const viewport = document.getElementById("role-viewport");
  const indexEl = document.getElementById("role-index");
  const pauseBtn = document.getElementById("role-pause");
  if (!viewport) return;

  const items = Array.from(viewport.querySelectorAll(".role-item"));
  if (items.length === 0) return;

  let activeIdx = 0;
  let paused = reducedMotion;
  let timer = 0;

  function updateUI() {
    if (indexEl) {
      indexEl.textContent = `0${activeIdx + 1} / 0${ROLES.length}`;
    }
    if (pauseBtn) {
      pauseBtn.textContent = paused ? "Play" : "Pause";
      pauseBtn.setAttribute("aria-label", paused ? "Play role cycling" : "Pause role cycling");
    }
  }

  function showRole(nextIdx) {
    if (nextIdx === activeIdx) return;
    const prev = items[activeIdx];
    const next = items[nextIdx];
    activeIdx = nextIdx;
    updateUI();

    if (gsap && !reducedMotion) {
      gsap.killTweensOf([prev, next]);
      const tl = gsap.timeline();
      tl.to(prev, {
        y: "-110%",
        opacity: 0,
        duration: 0.28,
        ease: "power2.in",
        onComplete: () => prev.classList.remove("is-active"),
      }).fromTo(
        next,
        { y: "110%", opacity: 0 },
        {
          y: "0%",
          opacity: 1,
          duration: 0.36,
          ease: "power3.out",
          onStart: () => next.classList.add("is-active"),
        },
        "-=0.06"
      );
    } else {
      prev.classList.remove("is-active");
      prev.style.opacity = "0";
      prev.style.transform = "translateY(105%)";
      next.classList.add("is-active");
      next.style.opacity = "1";
      next.style.transform = "translateY(0%)";
    }
  }

  function scheduleNext() {
    window.clearInterval(timer);
    if (!paused) {
      timer = window.setInterval(() => {
        showRole((activeIdx + 1) % items.length);
      }, 2600);
    }
  }

  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      paused = !paused;
      updateUI();
      scheduleNext();
      logEvent("info", "roles.toggle", { paused });
    });
  }

  updateUI();
  scheduleNext();
}

function initDoors() {
  const container = document.getElementById("doors-corridor");
  const openAllBtn = document.getElementById("doors-open-all");
  const closeAllBtn = document.getElementById("doors-close-all");
  if (!container) return;

  const bayRefs = [];

  DOORS.forEach((door) => {
    const bay = el("article", "door-bay");
    bay.dataset.doorId = door.id;

    // Interior revealed behind the swinging door
    const interior = el("div", "door-interior");
    const interiorTop = el("div");
    const closeBtn = el("button", "door-close-btn", "Close Door");
    closeBtn.type = "button";
    closeBtn.setAttribute("aria-label", `Close ${door.label} door`);

    const img = el("img", "door-interior-media");
    img.src = door.image;
    img.alt = door.imageAlt;
    img.width = 480;
    img.height = 300;
    img.loading = "lazy";

    const roomHeading = el("h3", "door-interior-title", door.roomTitle);
    const roomDesc = el("p", "door-interior-desc", door.summary);

    const linksWrap = el("div", "door-links");
    door.links.forEach((lk) => {
      const a = el("a");
      a.href = lk.href;
      a.appendChild(el("span", "", lk.title));
      a.appendChild(el("span", "", "Open"));
      linksWrap.appendChild(a);
    });

    interiorTop.appendChild(closeBtn);
    interior.appendChild(interiorTop);
    interior.appendChild(img);
    const textWrap = el("div");
    textWrap.appendChild(roomHeading);
    textWrap.appendChild(roomDesc);
    interior.appendChild(textWrap);
    interior.appendChild(linksWrap);

    // Interactive exterior door leaf
    const leaf = el("button", "door-leaf");
    leaf.type = "button";
    leaf.setAttribute("aria-expanded", "false");
    leaf.setAttribute("aria-label", `Open ${door.label} door`);

    const topRow = el("div", "door-top");
    topRow.appendChild(el("span", "", `Door ${door.index}`));
    topRow.appendChild(el("span", "", "Enter"));

    const frame = el("div", "door-leaf-frame");
    const handle = el("span", "door-handle");
    handle.setAttribute("aria-hidden", "true");
    frame.appendChild(handle);

    const foot = el("div");
    foot.appendChild(el("p", "door-label", door.label));
    const sub = el("div", "door-sub");
    sub.appendChild(el("span", "", `${door.links.length} plates`));
    sub.appendChild(el("span", "", "Click to swing"));
    foot.appendChild(sub);

    leaf.appendChild(topRow);
    leaf.appendChild(frame);
    leaf.appendChild(foot);

    function setOpen(open) {
      bay.classList.toggle("is-open", open);
      leaf.setAttribute("aria-expanded", open ? "true" : "false");
      if (gsap && !reducedMotion) {
        gsap.to(leaf, {
          rotateY: open ? -108 : 0,
          duration: 0.72,
          ease: open ? "power3.out" : "power2.inOut",
        });
      } else {
        leaf.style.transform = open ? "rotateY(-108deg)" : "rotateY(0deg)";
      }
      logEvent("info", "door.state", { door: door.id, open });
    }

    leaf.addEventListener("click", () => setOpen(true));
    closeBtn.addEventListener("click", () => {
      setOpen(false);
      leaf.focus();
    });

    bay.appendChild(interior);
    bay.appendChild(leaf);
    container.appendChild(bay);
    bayRefs.push({ bay, setOpen });
  });

  if (openAllBtn) {
    openAllBtn.addEventListener("click", () => bayRefs.forEach((b) => b.setOpen(true)));
  }
  if (closeAllBtn) {
    closeAllBtn.addEventListener("click", () => bayRefs.forEach((b) => b.setOpen(false)));
  }
}

function initTimeline() {
  const nav = document.getElementById("year-nav");
  const chapters = document.getElementById("timeline-chapters");
  const activeDisplay = document.getElementById("timeline-active-year");
  if (!nav || !chapters) return;

  const buttons = [];
  const entries = [];

  TIMELINE.forEach((item, idx) => {
    const li = el("li");
    const btn = el("button");
    btn.type = "button";
    btn.dataset.year = item.year;
    if (idx === 0) btn.classList.add("is-active");
    btn.appendChild(el("span", "", item.year));
    btn.appendChild(el("span", "year-tag", `0${idx + 1}`));
    li.appendChild(btn);
    nav.appendChild(li);
    buttons.push(btn);

    const entry = el("article", "timeline-entry");
    entry.id = `year-${item.year}`;
    entry.dataset.year = item.year;

    const nodeDot = el("span", "timeline-entry-node");
    nodeDot.setAttribute("aria-hidden", "true");
    entry.appendChild(nodeDot);

    const yearCol = el("div");
    yearCol.appendChild(el("div", "timeline-year-num", item.year));
    yearCol.appendChild(el("span", "timeline-year-phase", item.phase));

    const body = el("div", "timeline-body");
    body.appendChild(el("h3", "", item.title));
    body.appendChild(el("p", "", item.summary));

    const specList = el("ul", "timeline-specs");
    item.items.forEach((spec) => {
      const row = el("li");
      row.appendChild(el("span", "", spec.key));
      row.appendChild(document.createTextNode(spec.text));
      specList.appendChild(row);
    });
    body.appendChild(specList);

    entry.appendChild(yearCol);
    entry.appendChild(body);
    chapters.appendChild(entry);
    entries.push(entry);

    btn.addEventListener("click", () => {
      entry.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
      setActiveYear(item.year);
    });
  });

  // Add scrubbed vertical copper spine along chronology chapters
  const spine = el("span", "timeline-spine");
  spine.setAttribute("aria-hidden", "true");
  const spineFill = el("span", "timeline-spine-fill");
  spine.appendChild(spineFill);
  chapters.appendChild(spine);

  if (!reducedMotion) {
    if (ScrollTrigger) {
      gsap.to(spineFill, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: chapters,
          start: "top 72%",
          end: "bottom 58%",
          scrub: 0.4,
        },
      });
    } else {
      spineFill.style.transform = "scaleY(1)";
    }
  } else {
    spineFill.style.transform = "scaleY(1)";
  }

  let currentYear = "";
  function setActiveYear(year) {
    if (year === currentYear) return;
    currentYear = year;
    if (activeDisplay) {
      activeDisplay.textContent = year;
      if (!reducedMotion) {
        activeDisplay.classList.add("is-morph");
        window.setTimeout(() => activeDisplay.classList.remove("is-morph"), 220);
      }
    }
    buttons.forEach((b) => b.classList.toggle("is-active", b.dataset.year === year));
    const activeIdx = entries.findIndex((e) => e.dataset.year === year);
    entries.forEach((entry, idx) => {
      entry.classList.toggle("is-lit", activeIdx >= 0 && idx <= activeIdx);
    });
  }

  setActiveYear(TIMELINE[0].year);

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (obsEntries) => {
        const visible = obsEntries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveYear(visible[0].target.dataset.year);
        }
      },
      { threshold: [0.25, 0.55], rootMargin: "-20% 0px -35% 0px" }
    );
    entries.forEach((entry) => io.observe(entry));
  }
}

function initArchive() {
  const listEl = document.getElementById("archive-list");
  const statusEl = document.getElementById("archive-status");
  const emptyEl = document.getElementById("archive-empty");
  const searchEl = document.getElementById("archive-search");
  const filterBtns = Array.from(document.querySelectorAll("[data-archive-filter]"));
  const pageInfo = document.getElementById("page-info");
  const prevBtn = document.getElementById("page-prev");
  const nextBtn = document.getElementById("page-next");
  const resetBtn = document.getElementById("archive-reset");
  if (!listEl) return;

  let query = "";
  let filter = "all";
  let page = 1;
  let lastStatus = "";
  const bookmarks = loadBookmarks();

  function announce(msg) {
    if (!statusEl) return;
    const text = msg === lastStatus ? `${msg}\u00A0` : msg;
    lastStatus = msg;
    statusEl.textContent = text;
  }

  function filteredProjects() {
    const q = query.trim().toLowerCase();
    return PROJECTS.filter((proj) => {
      const catOk =
        filter === "all" ||
        (filter === "saved" ? bookmarks.has(proj.id) : proj.category === filter);
      if (!catOk) return false;
      if (!q) return true;
      return `${proj.title} ${proj.discipline} ${proj.stack} ${proj.summary} ${proj.year}`
        .toLowerCase()
        .includes(q);
    });
  }

  function renderRows(items) {
    listEl.replaceChildren();
    items.forEach((proj) => {
      const row = el("article", "archive-row");
      row.dataset.projectId = proj.id;
      row.dataset.projectTitle = proj.title;
      row.dataset.projectDisc = proj.discipline;
      row.appendChild(el("span", "archive-year", proj.year));

      const main = el("div");
      const title = el("h3", "archive-title");
      const link = el("a", "", proj.title);
      link.href = proj.href;
      if (proj.external) {
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
      title.appendChild(link);
      main.appendChild(title);
      main.appendChild(el("p", "archive-desc", proj.summary));
      row.appendChild(main);

      row.appendChild(el("span", "archive-stack", proj.stack));
      row.appendChild(el("span", "archive-disc", proj.discipline));

      const actions = el("div", "archive-actions");
      const saved = bookmarks.has(proj.id);
      const bmBtn = el("button", "bookmark-btn", saved ? "Saved" : "Save");
      bmBtn.type = "button";
      bmBtn.setAttribute("aria-pressed", saved ? "true" : "false");
      bmBtn.setAttribute("aria-label", `${saved ? "Remove" : "Save"} ${proj.title}`);
      bmBtn.addEventListener("click", () => {
        // Optimistic UI toggle persisted immediately
        const nextSaved = !bookmarks.has(proj.id);
        if (nextSaved) bookmarks.add(proj.id);
        else bookmarks.delete(proj.id);
        saveBookmarks(bookmarks);
        bmBtn.setAttribute("aria-pressed", nextSaved ? "true" : "false");
        bmBtn.textContent = nextSaved ? "Saved" : "Save";
        announce(nextSaved ? `${proj.title} saved locally.` : `${proj.title} removed from saved list.`);
        if (filter === "saved") renderWithSkeleton(false);
      });
      actions.appendChild(bmBtn);
      row.appendChild(actions);

      listEl.appendChild(row);
    });
  }

  function renderImmediate() {
    listEl.removeAttribute("aria-busy");
    listEl.removeAttribute("aria-hidden");
    listEl.inert = false;
    const matches = filteredProjects();
    const totalPages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
    if (page > totalPages) page = totalPages;

    const start = (page - 1) * PAGE_SIZE;
    const slice = matches.slice(start, start + PAGE_SIZE);

    if (matches.length === 0) {
      listEl.replaceChildren();
      listEl.hidden = true;
      if (emptyEl) emptyEl.hidden = false;
      if (pageInfo) pageInfo.textContent = "0 entries";
      if (prevBtn) prevBtn.disabled = true;
      if (nextBtn) nextBtn.disabled = true;
      announce("No matching projects found.");
      return;
    }

    listEl.hidden = false;
    if (emptyEl) emptyEl.hidden = true;
    renderRows(slice);
    if (pageInfo) {
      pageInfo.textContent = `Page ${page} of ${totalPages} (${matches.length} entries)`;
    }
    if (prevBtn) prevBtn.disabled = page <= 1;
    if (nextBtn) nextBtn.disabled = page >= totalPages;
  }

  function renderWithSkeleton(withDelay = true) {
    if (!withDelay || reducedMotion) {
      renderImmediate();
      return;
    }
    listEl.setAttribute("aria-busy", "true");
    listEl.setAttribute("aria-hidden", "true");
    listEl.inert = true;
    announce("Updating project archive.");

    window.setTimeout(() => {
      renderImmediate();
      listEl.removeAttribute("aria-busy");
      listEl.removeAttribute("aria-hidden");
      listEl.inert = false;
      announce("");
    }, 180);
  }

  const onSearch = debounce((value) => {
    query = value;
    page = 1;
    renderWithSkeleton(true);
    logEvent("info", "archive.search", { length: value.length });
  }, 200);

  if (searchEl) {
    searchEl.addEventListener("input", (ev) => onSearch(ev.target.value));
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filter = btn.dataset.archiveFilter || "all";
      page = 1;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      renderWithSkeleton(true);
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      if (page > 1) {
        page -= 1;
        renderImmediate();
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      const totalPages = Math.max(1, Math.ceil(filteredProjects().length / PAGE_SIZE));
      if (page < totalPages) {
        page += 1;
        renderImmediate();
      }
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      query = "";
      filter = "all";
      page = 1;
      if (searchEl) searchEl.value = "";
      filterBtns.forEach((b) => {
        const active = b.dataset.archiveFilter === "all";
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      renderImmediate();
    });
  }

  renderImmediate();
}

async function initTelemetry() {
  const grid = document.getElementById("heatmap-grid");
  const totalEl = document.getElementById("stat-total");
  const streakEl = document.getElementById("stat-streak");
  const longestEl = document.getElementById("stat-longest");
  const bestEl = document.getElementById("stat-best");
  const statusEl = document.getElementById("telemetry-status");
  if (!grid) return;

  try {
    const { data } = await fetchJsonWithTimeout("./assets/contributions.json", 5000);
    if (totalEl) totalEl.textContent = String(data.total ?? "212");
    if (streakEl) streakEl.textContent = `${data.current_streak?.length ?? 0}d`;
    if (longestEl) longestEl.textContent = `${data.longest_streak?.length ?? 0}d`;
    if (bestEl) bestEl.textContent = String(data.best_day?.count ?? 0);
    window.dispatchEvent(new CustomEvent("satyam:telemetry-ready"));

    const days = Array.isArray(data.days) ? data.days.slice(-364) : [];
    grid.replaceChildren();
    days.forEach((day) => {
      const count = Number(day.count || 0);
      const level = count === 0 ? 0 : count < 3 ? 1 : count < 8 ? 2 : count < 20 ? 3 : 4;
      const cell = el("span", "hm-cell");
      cell.dataset.level = String(level);
      cell.title = `${day.date}: ${count} contributions`;
      grid.appendChild(cell);
    });

    renderMonthlyVelocity(Array.isArray(data.monthly) ? data.monthly : []);

    if (statusEl) {
      statusEl.textContent = `Updated ${String(data.updated_at || "").slice(0, 10)}`;
    }
  } catch {
    if (statusEl) {
      statusEl.textContent = "Live telemetry snapshot unavailable.";
    }
  } finally {
    grid.removeAttribute("aria-busy");
  }
}

function initOpenSource() {
  const list = document.getElementById("oss-list");
  if (!list) return;
  OPEN_SOURCE_PRS.forEach((pr) => {
    const row = el("a", "oss-row");
    row.href = pr.href;
    row.target = "_blank";
    row.rel = "noopener noreferrer";
    row.appendChild(el("span", "oss-repo", pr.repo));
    row.appendChild(el("span", "oss-summary", pr.summary));
    const badge = el("span", pr.approved ? "oss-status is-approved" : "oss-status", pr.status);
    row.appendChild(badge);
    list.appendChild(row);
  });
}

function initProjectDialog() {
  const dialog = document.getElementById("project-dialog");
  const openBtns = Array.from(document.querySelectorAll("[data-open-project]"));
  const closeBtn = document.getElementById("dialog-close");
  const form = document.getElementById("project-form");
  const errorEl = document.getElementById("form-error");
  const feedbackEl = document.getElementById("form-feedback");
  const mailLink = document.getElementById("form-mail-link");
  const copyBtn = document.getElementById("form-copy-brief");
  if (!dialog || !form) return;

  const allowedScopes = new Set([
    "UI/UX Design",
    "Web Development",
    "App Development",
    "AI-First Development",
    "AI / RAG System",
  ]);
  let lastBriefText = "";

  openBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      errorEl.textContent = "";
      feedbackEl.hidden = true;
      dialog.showModal();
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", () => dialog.close());
  }

  dialog.addEventListener("click", (ev) => {
    if (ev.target === dialog) dialog.close();
  });

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    errorEl.textContent = "";

    const data = new FormData(form);
    const honeypot = String(data.get("company_website") || "").trim();
    if (honeypot) {
      logEvent("warn", "brief.honeypot_triggered");
      dialog.close();
      return;
    }

    // Client-side rate limit (30s cooldown)
    const lastSubmit = Number(window.localStorage.getItem(SUBMIT_COOLDOWN_KEY) || 0);
    if (Date.now() - lastSubmit < COOLDOWN_MS) {
      const waitSec = Math.ceil((COOLDOWN_MS - (Date.now() - lastSubmit)) / 1000);
      errorEl.textContent = `Please wait ${waitSec}s before preparing another inquiry.`;
      return;
    }

    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const scope = String(data.get("scope") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (name.length < 2 || name.length > 80) {
      errorEl.textContent = "Enter your name (2 to 80 characters).";
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
      errorEl.textContent = "Enter a valid email address.";
      return;
    }
    if (!allowedScopes.has(scope)) {
      errorEl.textContent = "Choose a valid project discipline.";
      return;
    }
    if (message.length < 12 || message.length > 1200) {
      errorEl.textContent = "Share a short project brief (12 to 1200 characters).";
      return;
    }

    try {
      window.localStorage.setItem(SUBMIT_COOLDOWN_KEY, String(Date.now()));
    } catch {
      // Ignore storage failure
    }

    lastBriefText = `Name: ${name}\nEmail: ${email}\nDiscipline: ${scope}\n\nBrief:\n${message}`;
    const subject = encodeURIComponent(`Project Inquiry: ${scope} (${name})`);
    const body = encodeURIComponent(lastBriefText);
    if (mailLink) {
      mailLink.href = `mailto:Satyamjha8424@gmail.com?subject=${subject}&body=${body}`;
    }
    feedbackEl.hidden = false;
    logEvent("info", "brief.prepared", { scope });
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      if (!lastBriefText) return;
      try {
        await navigator.clipboard.writeText(lastBriefText);
        copyBtn.textContent = "Copied";
        window.setTimeout(() => {
          copyBtn.textContent = "Copy Brief";
        }, 1800);
      } catch {
        copyBtn.textContent = "Select email link";
      }
    });
  }
}

function renderMonthlyVelocity(monthly) {
  const chart = document.getElementById("monthly-velocity");
  const readout = document.getElementById("velocity-readout");
  if (!chart || monthly.length === 0) return;

  const maxCount = Math.max(1, ...monthly.map((m) => Number(m.count || 0)));
  chart.replaceChildren();

  let peak = monthly[0];
  monthly.forEach((m) => {
    if (Number(m.count || 0) > Number(peak.count || 0)) peak = m;
  });
  if (readout && peak) {
    readout.textContent = `Peak: ${peak.label} (${Number(peak.count || 0)})`;
  }

  monthly.forEach((m) => {
    const count = Number(m.count || 0);
    const pct = count === 0 ? 4 : Math.max(10, Math.round((count / maxCount) * 100));
    const col = el("button", count === Number(peak.count || 0) && count > 0 ? "vel-col is-peak" : "vel-col");
    col.type = "button";
    col.setAttribute("aria-label", `${m.label}: ${count} contributions`);

    const track = el("span", "vel-track");
    const bar = el("span", count > 0 ? "vel-bar is-active" : "vel-bar");
    bar.style.height = `${pct}%`;
    track.appendChild(bar);
    col.appendChild(track);
    col.appendChild(el("span", "vel-month", String(m.label || m.month || "")));

    const show = () => {
      if (readout) readout.textContent = `${m.month || m.label}: ${count} contributions`;
    };
    col.addEventListener("mouseenter", show);
    col.addEventListener("focus", show);
    chart.appendChild(col);
  });
}

function initPlateTilt() {
  if (reducedMotion || window.matchMedia("(pointer: coarse)").matches) return;
  const plates = document.querySelectorAll(".plate-media");
  plates.forEach((plate) => {
    plate.addEventListener("pointermove", (ev) => {
      const rect = plate.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (ev.clientX - rect.left) / rect.width - 0.5;
      const ny = (ev.clientY - rect.top) / rect.height - 0.5;
      const rx = (-ny * 4).toFixed(2);
      const ry = (nx * 4).toFixed(2);
      plate.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      plate.classList.add("is-tilting");
    });
    const reset = () => {
      plate.style.transform = "";
      plate.classList.remove("is-tilting");
    };
    plate.addEventListener("pointerleave", reset);
    plate.addEventListener("pointercancel", reset);
  });
}

function wrapEditorialLines(heading) {
  if (!heading || heading.dataset.editorialWrapped === "true") return [];
  heading.dataset.editorialWrapped = "true";

  // Group child nodes into explicit lines separated by <br> (preserves <em> and text safely, zero innerHTML)
  const lines = [[]];
  Array.from(heading.childNodes).forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "BR") {
      lines.push([]);
    } else if (
      node.nodeType === Node.TEXT_NODE &&
      !node.textContent.trim() &&
      lines[lines.length - 1].length === 0
    ) {
      return;
    } else {
      lines[lines.length - 1].push(node);
    }
  });

  const validLines = lines.filter((group) =>
    group.some((n) => n.nodeType !== Node.TEXT_NODE || n.textContent.trim().length > 0)
  );
  if (validLines.length === 0) return [];

  const inners = [];
  const fragment = document.createDocumentFragment();
  validLines.forEach((group) => {
    const mask = el("span", "editorial-mask");
    const inner = el("span", "editorial-mask-inner");
    group.forEach((node) => inner.appendChild(node));
    mask.appendChild(inner);
    fragment.appendChild(mask);
    inners.push(inner);
  });

  heading.replaceChildren(fragment);
  return inners;
}

function attachPlateCurtain(container, fromLeft) {
  const curtain = el("span", fromLeft ? "plate-curtain is-from-left" : "plate-curtain");
  curtain.setAttribute("aria-hidden", "true");
  const edge = el("span", "plate-curtain-edge");
  curtain.appendChild(edge);
  container.appendChild(curtain);
  return curtain;
}

function initGsapReveals() {
  if (!gsap || reducedMotion) return;

  const isMobile = window.matchMedia("(max-width: 768px)").matches;
  const lineStartY = isMobile ? 72 : 108;
  const triggerStart = isMobile ? "top 94%" : "top 88%";

  // 1. Hero kinetic split scrub (Satyam <- | -> Kumar) + portrait zoom parallax
  const heroTitle = document.getElementById("hero-title");
  if (heroTitle) {
    const heroLines = wrapEditorialLines(heroTitle);
    if (heroLines.length > 0) {
      gsap.from(heroLines, {
        yPercent: lineStartY,
        duration: isMobile ? 0.68 : 0.88,
        stagger: 0.08,
        ease: "expo.out",
        clearProps: "transform",
      });

      if (ScrollTrigger) {
        const heroStage = document.querySelector(".hero-stage");
        const heroMasks = heroTitle.querySelectorAll(".editorial-mask");
        if (heroStage && heroMasks.length >= 2) {
          gsap.to(heroMasks[0], {
            xPercent: isMobile ? -8 : -18,
            ease: "none",
            scrollTrigger: {
              trigger: heroStage,
              start: "top top",
              end: "bottom top",
              scrub: 0.45,
            },
          });
          gsap.to(heroMasks[1], {
            xPercent: isMobile ? 8 : 18,
            ease: "none",
            scrollTrigger: {
              trigger: heroStage,
              start: "top top",
              end: "bottom top",
              scrub: 0.45,
            },
          });
        }
      }
    }
  }

  const heroStagger = Array.from(document.querySelectorAll(".hero-stagger")).filter(
    (node) => node.id !== "hero-title"
  );
  if (heroStagger.length > 0) {
    gsap.from(heroStagger, {
      y: isMobile ? 12 : 18,
      opacity: 0,
      duration: 0.66,
      stagger: 0.06,
      delay: 0.06,
      ease: "power3.out",
      clearProps: "transform,opacity",
    });
  }

  const portraitPicture = document.querySelector(".portrait-plate picture");
  if (portraitPicture) {
    const portraitImg = portraitPicture.querySelector("img");
    const curtain = attachPlateCurtain(portraitPicture, false);
    const tl = gsap.timeline({
      delay: 0.14,
      onComplete: () => {
        curtain.remove();
        if (ScrollTrigger && portraitImg) {
          gsap.fromTo(
            portraitImg,
            { scale: 1, yPercent: 0 },
            {
              scale: 1.14,
              yPercent: -6,
              ease: "none",
              scrollTrigger: {
                trigger: ".hero-stage",
                start: "top top",
                end: "bottom top",
                scrub: 0.6,
              },
            }
          );
        }
      },
    });
    tl.to(curtain, {
      scaleX: isMobile ? 1 : 0,
      scaleY: isMobile ? 0 : 1,
      duration: isMobile ? 0.72 : 0.92,
      ease: "expo.out",
    });
    if (portraitImg) {
      tl.fromTo(
        portraitImg,
        { scale: 1.08 },
        { scale: 1, duration: 1.05, ease: "expo.out" },
        "<"
      );
    }
  }

  if (!ScrollTrigger) return;

  // 2. Section headers: masked headlines + drifting outlined watermark number + copper hairline rule
  document.querySelectorAll(".section-header").forEach((header) => {
    const indexEl = header.querySelector(".section-index");
    const titleEl = header.querySelector(".section-title");
    const leadEl = header.querySelector(".section-lead");
    const lines = titleEl ? wrapEditorialLines(titleEl) : [];

    // Add giant hollow outlined watermark number from section-index (e.g. "01", "02", "03")
    if (indexEl) {
      const match = indexEl.textContent.match(/\d+(?:\.\d+)?/);
      if (match) {
        const mark = el("span", "section-watermark", match[0]);
        mark.setAttribute("aria-hidden", "true");
        header.appendChild(mark);
        gsap.fromTo(
          mark,
          { xPercent: 18 },
          {
            xPercent: -14,
            ease: "none",
            scrollTrigger: {
              trigger: header,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.8,
            },
          }
        );
      }
    }

    const rule = el("span", "editorial-rule");
    rule.setAttribute("aria-hidden", "true");
    header.appendChild(rule);

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: header,
        start: triggerStart,
        once: true,
      },
    });

    if (indexEl) {
      tl.from(
        indexEl,
        { x: -10, opacity: 0, duration: 0.48, ease: "power3.out", clearProps: "transform,opacity" },
        0
      );
    }
    if (lines.length > 0) {
      tl.from(
        lines,
        {
          yPercent: lineStartY,
          duration: isMobile ? 0.64 : 0.84,
          stagger: 0.06,
          ease: "expo.out",
          clearProps: "transform",
        },
        0.04
      );
    }
    if (leadEl) {
      tl.from(
        leadEl,
        { y: 14, opacity: 0, duration: 0.6, ease: "power2.out", clearProps: "transform,opacity" },
        0.12
      );
    }
    tl.fromTo(
      rule,
      { scaleX: 0, opacity: 0.95 },
      { scaleX: 1, opacity: 0.45, duration: 0.95, ease: "expo.out" },
      0.06
    );
  });

  // 3. Closing CTA masked display title + Footer mega-wordmark scroll drift
  const closingTitle = document.querySelector(".closing-cta h2");
  if (closingTitle) {
    const closingLines = wrapEditorialLines(closingTitle);
    if (closingLines.length > 0) {
      gsap.from(closingLines, {
        yPercent: lineStartY,
        duration: 0.84,
        stagger: 0.06,
        ease: "expo.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: closingTitle,
          start: triggerStart,
          once: true,
        },
      });
    }
  }

  const footerWordmark = document.querySelector(".footer-mega-wordmark");
  if (footerWordmark) {
    // Pure GPU transform (never animate letter-spacing on scroll - causes full layout reflow!)
    gsap.fromTo(
      footerWordmark,
      { yPercent: 32, scale: 0.94 },
      {
        yPercent: 0,
        scale: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".site-footer",
          start: "top bottom",
          end: "bottom bottom",
          scrub: 0.5,
        },
      }
    );
  }

  // 4. Case-study showcase (#work): CLEAN ZERO-OVERLAP Sticky Media Rail + Normal-Flow Chapters
  const stackWrap = document.querySelector(".plates-stack");
  const stackRows = stackWrap ? Array.from(stackWrap.querySelectorAll(".plate-row")) : [];
  if (stackWrap && stackRows.length > 0 && !stackWrap.classList.contains("work-showcase")) {
    const rail = el("aside", "work-rail");
    rail.setAttribute("aria-label", "Active case study preview");
    const stage = el("div", "work-rail-stage");
    const foot = el("div", "work-rail-foot");
    const idxOut = el("span", "work-rail-idx", `01 / ${String(stackRows.length).padStart(2, "0")}`);
    const titleOut = el("span", "work-rail-title", "");
    foot.appendChild(idxOut);
    foot.appendChild(titleOut);

    const bar = el("div", "work-rail-bar");
    bar.setAttribute("aria-hidden", "true");
    const barFill = el("span", "work-rail-bar-fill");
    bar.appendChild(barFill);

    const dotsWrap = el("div", "work-rail-dots");
    const stageImgs = [];
    const dots = [];
    const chapters = el("div", "work-chapters");

    stackRows.forEach((row, i) => {
      const srcImg = row.querySelector(".plate-media img");
      const title = row.querySelector("h3")?.textContent?.trim() || `Case ${i + 1}`;
      const href = row.querySelector(".plate-media")?.getAttribute("href") || "#work";

      const img = el("img", i === 0 ? "work-rail-img is-active" : "work-rail-img");
      img.src = srcImg?.getAttribute("src") || "";
      img.alt = srcImg?.getAttribute("alt") || title;
      img.loading = i === 0 ? "eager" : "lazy";
      img.decoding = "async";
      stage.appendChild(img);
      stageImgs.push(img);

      const dot = el("button", i === 0 ? "work-rail-dot is-active" : "work-rail-dot", String(i + 1).padStart(2, "0"));
      dot.type = "button";
      dot.setAttribute("aria-label", `Jump to ${title}`);
      dot.addEventListener("click", () => {
        row.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
        setActive(i);
      });
      dotsWrap.appendChild(dot);
      dots.push(dot);

      row.dataset.workHref = href;
      if (i === 0) row.classList.add("is-current");
      chapters.appendChild(row);
    });

    stage.style.cursor = "pointer";
    let activeWorkIdx = 0;
    stage.addEventListener("click", () => {
      const href = stackRows[activeWorkIdx]?.dataset.workHref;
      if (href && href !== "#work") window.location.href = href;
    });

    function setActive(nextIdx) {
      activeWorkIdx = Math.max(0, Math.min(stackRows.length - 1, nextIdx));
      idxOut.textContent = `${String(activeWorkIdx + 1).padStart(2, "0")} / ${String(stackRows.length).padStart(2, "0")}`;
      titleOut.textContent = stackRows[activeWorkIdx].querySelector("h3")?.textContent?.trim() || "";
      barFill.style.transform = `scaleX(${((activeWorkIdx + 1) / stackRows.length).toFixed(4)})`;
      stageImgs.forEach((im, j) => im.classList.toggle("is-active", j === activeWorkIdx));
      dots.forEach((dt, j) => dt.classList.toggle("is-active", j === activeWorkIdx));
      stackRows.forEach((r, j) => r.classList.toggle("is-current", j === activeWorkIdx));
    }

    rail.appendChild(stage);
    rail.appendChild(foot);
    rail.appendChild(bar);
    rail.appendChild(dotsWrap);

    stackWrap.replaceChildren(rail, chapters);
    stackWrap.classList.add("work-showcase");
    setActive(0);

    // Swap cleanly via IntersectionObserver (zero overlapping cards, zero ghost text!)
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          const hit = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          if (hit) {
            const idx = stackRows.indexOf(hit.target);
            if (idx >= 0) setActive(idx);
          }
        },
        { threshold: [0.35, 0.6], rootMargin: "-18% 0px -30% 0px" }
      );
      stackRows.forEach((row) => io.observe(row));
    }
  }

  // 5. Refresh trigger positions once web fonts settle
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
}

function initKineticMarquee() {
  const track = document.querySelector("[data-marquee-track]");
  const host = track ? track.parentElement : null;
  if (!track || !host || reducedMotion) return;

  const isCoarse = !finePointer;
  let offset = 0;
  let baseSpeed = 0.7;
  let direction = -1;
  let velocityBoost = 0;
  let lastScrollY = window.scrollY;
  let lastTime = performance.now();
  let skew = 0;
  let visible = true;
  let rafId = 0;

  window.addEventListener(
    "scroll",
    () => {
      if (!visible) return;
      const now = performance.now();
      const dt = Math.max(8, now - lastTime);
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      lastTime = now;

      if (Math.abs(dy) > 0.5) {
        direction = dy > 0 ? -1 : 1;
      }
      if (!isCoarse) {
        const inst = (dy / dt) * 14;
        velocityBoost = Math.max(-14, Math.min(14, velocityBoost + inst * 0.45));
      }
    },
    { passive: true }
  );

  function frame() {
    if (!visible || document.hidden) {
      rafId = 0;
      return;
    }
    const halfWidth = track.scrollWidth / 2;
    if (halfWidth > 0) {
      velocityBoost *= 0.92;
      const move = direction * baseSpeed + velocityBoost * -0.9;
      offset += move;
      if (offset <= -halfWidth) offset += halfWidth;
      if (offset > 0) offset -= halfWidth;

      if (isCoarse) {
        track.style.transform = `translate3d(${offset.toFixed(1)}px, 0, 0)`;
      } else {
        const targetSkew = Math.max(-8, Math.min(8, velocityBoost * -0.55));
        skew += (targetSkew - skew) * 0.14;
        track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0) skewX(${skew.toFixed(2)}deg)`;
      }
    }
    rafId = window.requestAnimationFrame(frame);
  }

  function start() {
    if (!rafId && visible && !document.hidden) {
      rafId = window.requestAnimationFrame(frame);
    }
  }

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible) start();
        else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { rootMargin: "120px" }
    );
    io.observe(host);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (visible) {
      start();
    }
  });

  start();
}

function initManifestoScrub() {
  const container = document.getElementById("manifesto");
  const textEl = document.getElementById("manifesto-text");
  const fillEl = document.getElementById("manifesto-fill");
  const pctEl = document.getElementById("manifesto-pct");
  if (!container || !textEl) return;

  // Safely split text & <em> into individual word spans (zero innerHTML)
  const words = [];
  const fragment = document.createDocumentFragment();
  Array.from(textEl.childNodes).forEach((node) => {
    const isAccent = node.nodeType === Node.ELEMENT_NODE && node.tagName === "EM";
    const raw = node.textContent || "";
    raw.split(/(\s+)/).forEach((token) => {
      if (!token) return;
      if (/^\s+$/.test(token)) {
        fragment.appendChild(document.createTextNode(token));
      } else {
        const span = el("span", isAccent ? "m-word is-accent" : "m-word", token);
        words.push(span);
        fragment.appendChild(span);
      }
    });
  });
  textEl.replaceChildren(fragment);

  if (reducedMotion) {
    words.forEach((w) => {
      w.style.opacity = "1";
    });
    if (fillEl) fillEl.style.transform = "scaleX(1)";
    if (pctEl) pctEl.textContent = "100%";
    return;
  }

  function update(progress) {
    const clamped = Math.max(0, Math.min(1, progress));
    const litFloat = clamped * words.length;
    words.forEach((word, idx) => {
      const diff = litFloat - idx;
      const op = diff >= 1 ? 1 : diff <= 0 ? 0.16 : 0.16 + diff * 0.84;
      word.style.opacity = op.toFixed(3);
    });
    if (fillEl) fillEl.style.transform = `scaleX(${clamped.toFixed(4)})`;
    if (pctEl) pctEl.textContent = `${String(Math.round(clamped * 100)).padStart(2, "0")}%`;
  }

  update(0);

  if (ScrollTrigger) {
    ScrollTrigger.create({
      trigger: container,
      start: "top 78%",
      end: "bottom 42%",
      scrub: true,
      onUpdate: (self) => update(self.progress),
    });
  } else {
    const onScroll = () => {
      const rect = container.getBoundingClientRect();
      const startY = window.innerHeight * 0.78;
      const endY = window.innerHeight * 0.42 - rect.height;
      const p = (startY - rect.top) / Math.max(1, startY - endY);
      update(p);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
}

function initDragReel() {
  const viewport = document.getElementById("reel-viewport");
  const track = document.getElementById("reel-track");
  const prevBtn = document.getElementById("reel-prev");
  const nextBtn = document.getElementById("reel-next");
  const counterEl = document.getElementById("reel-counter");
  const progressFill = document.getElementById("reel-progress-fill");
  if (!viewport || !track || reducedMotion) return;

  const slides = Array.from(track.querySelectorAll(".reel-slide"));
  const imgs = slides.map((s) => s.querySelector("img"));
  if (slides.length === 0) return;

  let targetX = 0;
  let currentX = 0;
  let isDragging = false;
  let startPointerX = 0;
  let startTargetX = 0;
  let lastPointerX = 0;
  let lastPointerTime = 0;
  let dragVelocity = 0;
  let maxScroll = 0;
  let lspeed = 0;
  let lastFrameTime = performance.now();
  let vpCenter = 0;
  let slideCenters = [];

  function measure() {
    const style = window.getComputedStyle(viewport);
    const padLeft = parseFloat(style.paddingLeft) || 0;
    const padRight = parseFloat(style.paddingRight) || 0;
    const visibleW = Math.max(1, viewport.clientWidth - padLeft - padRight);
    maxScroll = Math.max(0, track.scrollWidth - visibleW);
    targetX = Math.max(-maxScroll, Math.min(0, targetX));
    vpCenter = viewport.clientWidth * 0.5;
    slideCenters = slides.map((slide) => slide.offsetLeft + slide.offsetWidth * 0.5);
  }

  function stepSize() {
    if (slides.length < 2) return slides[0].offsetWidth;
    return slides[1].offsetLeft - slides[0].offsetLeft;
  }

  function clampTarget(val) {
    return Math.max(-maxScroll, Math.min(0, val));
  }

  function updateUI() {
    const progress = maxScroll > 0 ? Math.max(0, Math.min(1, -currentX / maxScroll)) : 0;
    const idx = Math.min(slides.length, Math.max(1, Math.round(progress * (slides.length - 1)) + 1));
    if (counterEl) {
      counterEl.textContent = `${String(idx).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    }
    if (progressFill) {
      const minScale = 1 / slides.length;
      const scale = minScale + progress * (1 - minScale);
      progressFill.style.transform = `scaleX(${scale.toFixed(4)})`;
    }
  }

  const isCoarse = !finePointer;
  let rafId = 0;

  function wake() {
    if (!rafId) {
      lastFrameTime = performance.now();
      rafId = window.requestAnimationFrame(render);
    }
  }

  function render(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    const prev = currentX;
    currentX = damp(currentX, targetX, 9.5, dt);
    const instSpeed = (currentX - prev) / dt;
    lspeed = damp(lspeed, instSpeed, 10, dt);

    const skew = isCoarse ? 0 : Math.max(-7.5, Math.min(7.5, lspeed * -0.0052));
    track.style.transform = `translate3d(${currentX.toFixed(1)}px, 0, 0)`;

    const parallaxBoost = isCoarse ? 14 : 24 + Math.min(28, Math.abs(lspeed) * 0.016);
    const vpWidth = Math.max(1, vpCenter * 2);
    slides.forEach((slide, i) => {
      slide.style.transform = isCoarse || Math.abs(skew) < 0.05 ? "" : `skewX(${skew.toFixed(2)}deg)`;
      const img = imgs[i];
      if (img && slideCenters[i] !== undefined) {
        const slideCenter = slideCenters[i] + currentX;
        const rel = Math.max(-1.2, Math.min(1.2, (slideCenter - vpCenter) / vpWidth));
        img.style.transform = `translate3d(${(rel * -parallaxBoost).toFixed(1)}px, 0, 0)`;
      }
    });

    updateUI();

    // Sleep automatically when settled (zero background CPU/GPU drain!)
    const settled = !isDragging && Math.abs(currentX - targetX) < 0.15 && Math.abs(lspeed) < 2;
    if (settled) {
      currentX = targetX;
      track.style.transform = `translate3d(${currentX.toFixed(1)}px, 0, 0)`;
      slides.forEach((slide) => {
        slide.style.transform = "";
      });
      rafId = 0;
    } else {
      rafId = window.requestAnimationFrame(render);
    }
  }

  viewport.addEventListener("pointerdown", (ev) => {
    if (ev.button !== 0 && ev.pointerType === "mouse") return;
    if (ev.pointerType === "mouse") ev.preventDefault();
    try {
      window.getSelection()?.removeAllRanges();
    } catch (_) {}
    isDragging = true;
    startPointerX = ev.clientX;
    lastPointerX = ev.clientX;
    lastPointerTime = performance.now();
    dragVelocity = 0;
    startTargetX = targetX;
    viewport.classList.add("is-dragging");
    viewport.setPointerCapture(ev.pointerId);
    wake();
  });

  viewport.addEventListener("pointermove", (ev) => {
    if (!isDragging) return;
    const now = performance.now();
    const dt = Math.max(4, now - lastPointerTime);
    dragVelocity = ((ev.clientX - lastPointerX) / dt) * 16;
    lastPointerX = ev.clientX;
    lastPointerTime = now;
    const dx = ev.clientX - startPointerX;
    targetX = clampTarget(startTargetX + dx * 1.35);
    wake();
  });

  const endDrag = () => {
    if (!isDragging) return;
    isDragging = false;
    viewport.classList.remove("is-dragging");
    const step = stepSize();
    // Apply momentum fling carry before snapping to nearest slide
    const projected = targetX + dragVelocity * 18;
    if (step > 0) {
      targetX = clampTarget(Math.round(projected / step) * step);
    } else {
      targetX = clampTarget(projected);
    }
    wake();
  };

  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);

  viewport.addEventListener(
    "wheel",
    (ev) => {
      if (Math.abs(ev.deltaX) > Math.abs(ev.deltaY)) {
        ev.preventDefault();
        targetX = clampTarget(targetX - ev.deltaX * 1.3);
        wake();
      }
    },
    { passive: false }
  );

  viewport.addEventListener("keydown", (ev) => {
    const step = stepSize();
    if (ev.key === "ArrowRight") {
      ev.preventDefault();
      targetX = clampTarget(targetX - step);
      wake();
    } else if (ev.key === "ArrowLeft") {
      ev.preventDefault();
      targetX = clampTarget(targetX + step);
      wake();
    }
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      targetX = clampTarget(targetX + stepSize());
      wake();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      targetX = clampTarget(targetX - stepSize());
      wake();
    });
  }

  window.addEventListener("resize", () => {
    measure();
    wake();
  });
  measure();
  wake();
}

function initOdometerStats() {
  const ids = ["stat-total", "stat-streak", "stat-longest", "stat-best"];
  const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
  if (els.length === 0) return;

  function buildDrums(node, rawText, spinNow) {
    const text = String(rawText || "").trim();
    if (!text) return;
    if (reducedMotion) {
      node.textContent = text;
      return;
    }

    const wrap = el("span", "odo-wrap");
    wrap.setAttribute("aria-label", text);
    const strips = [];

    Array.from(text).forEach((ch, idx) => {
      if (/\d/.test(ch)) {
        const targetDigit = Number(ch);
        const col = el("span", "odo-col");
        col.setAttribute("aria-hidden", "true");
        const strip = el("span", "odo-strip");
        for (let d = 0; d <= 9; d += 1) {
          strip.appendChild(el("span", "odo-digit", String(d)));
        }
        strip.style.transitionDelay = `${idx * 75}ms`;
        col.appendChild(strip);
        wrap.appendChild(col);
        strips.push({ strip, targetDigit });
      } else {
        const suf = el("span", "odo-suffix", ch);
        suf.setAttribute("aria-hidden", "true");
        wrap.appendChild(suf);
      }
    });

    node.replaceChildren(wrap);
    if (spinNow) {
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          strips.forEach(({ strip, targetDigit }) => {
            strip.style.transform = `translateY(-${targetDigit * 10}%)`;
          });
        });
      });
    }
    return strips;
  }

  let hasEntered = false;
  function spinAll() {
    els.forEach((node) => {
      const current = (node.querySelector(".odo-wrap")?.getAttribute("aria-label") || node.textContent || "").trim();
      buildDrums(node, current, true);
    });
  }

  const telemetry = document.getElementById("telemetry");
  if (telemetry && "IntersectionObserver" in window && !reducedMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting) && !hasEntered) {
          hasEntered = true;
          spinAll();
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(telemetry);
  } else {
    hasEntered = true;
    spinAll();
  }

  window.addEventListener("satyam:telemetry-ready", () => {
    if (hasEntered) spinAll();
  });
}

function initCursorAndPreviews() {
  if (!finePointer || reducedMotion) return;

  const PREVIEW_MAP = {
    "phone-link-mac": "./assets/hero-phonelink-mac.webp",
    portage: "./assets/hero-portage.svg",
    "tare-suite": "./assets/mockup-macos-dashboard.webp",
    "maclink-hotspot": "./assets/hero-maclink-hotspot.webp",
    "campus-os": "./assets/hero-tare-suite.webp",
    "sentinel-devops-agent": "./assets/screenshot-macos.webp",
    "edge-vision-mlops": "./assets/mockup-mobile-duo.webp",
    "bharat-civic-scheme-rag": "./assets/hero-tare-suite.webp",
    "sandip-university-erp": "./assets/mockup-macos-dashboard.webp",
    "bharat-sniper": "./assets/hero-maclink-hotspot.webp",
  };

  // Single unified architectural cursor reticle (hides automatically during archive row preview!)
  const reticle = el("div", "cursor-reticle");
  reticle.setAttribute("aria-hidden", "true");
  const reticleLabel = el("span", "cursor-reticle-label", "");
  reticle.appendChild(reticleLabel);
  document.body.appendChild(reticle);

  // Floating 0px copper-framed screenshot preview card for #archive rows
  const preview = el("div", "archive-preview");
  preview.setAttribute("aria-hidden", "true");
  const previewImg = el("img", "archive-preview-img");
  previewImg.alt = "";
  const previewMeta = el("div", "archive-preview-meta");
  const previewTitle = el("span", "", "");
  const previewTag = el("span", "archive-preview-tag", "VIEW");
  previewMeta.appendChild(previewTitle);
  previewMeta.appendChild(previewTag);
  preview.appendChild(previewImg);
  preview.appendChild(previewMeta);
  document.body.appendChild(preview);

  let targetX = -200;
  let targetY = -200;
  let retX = -200;
  let retY = -200;
  let prevX = -200;
  let prevY = -200;
  let pointerActive = false;
  let previewOpen = false;
  let lastTs = performance.now();

  function setReticleLabel(label) {
    if (label) {
      reticleLabel.textContent = label;
      reticle.classList.add("is-labeled");
    } else {
      reticle.classList.remove("is-labeled");
    }
  }

  function applyRowSweepOrigin(row, ev) {
    const rect = row.getBoundingClientRect();
    const fromTop = ev.clientY < rect.top + rect.height * 0.5;
    row.style.setProperty("--sweep-origin", fromTop ? "top center" : "bottom center");
  }

  window.addEventListener(
    "pointermove",
    (ev) => {
      if (ev.pointerType !== "mouse") return;
      targetX = ev.clientX;
      targetY = ev.clientY;
      if (!pointerActive) {
        pointerActive = true;
        retX = targetX;
        retY = targetY;
        prevX = targetX;
        prevY = targetY;
        reticle.classList.add("is-active");
      }
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", () => {
    pointerActive = false;
    reticle.classList.remove("is-active");
    setReticleLabel("");
    previewOpen = false;
    preview.classList.remove("is-visible");
  });

  window.addEventListener("blur", () => {
    pointerActive = false;
    reticle.classList.remove("is-active");
    setReticleLabel("");
  });

  window.addEventListener(
    "scroll",
    () => {
      if (reticle.classList.contains("is-labeled")) setReticleLabel("");
    },
    { passive: true }
  );

  // Event delegation for contextual reticle labels + directional row sweep + archive preview
  document.addEventListener("pointerover", (ev) => {
    if (!(ev.target instanceof Element)) return;

    // Never show cursor reticle on top of header nav links, open dialogs, dock, HUD, or archive preview rows!
    if (
      ev.target.closest(
        "header, nav, dialog, .k-drawer, .k-nav-preview, .k-ask-fab, .k-ask-panel, .k-admin-tab, .k-admin-card, .k-scroll-hud, .pg-dock, .pg-mode, .pg-toy, .pg-shell"
      )
    ) {
      reticle.classList.add("is-hidden");
      setReticleLabel("");
      return;
    }

    const archiveRow = ev.target.closest(".archive-row");
    if (archiveRow) {
      applyRowSweepOrigin(archiveRow, ev);
      const id = archiveRow.dataset.projectId || "";
      const title = archiveRow.dataset.projectTitle || "";
      const disc = archiveRow.dataset.projectDisc || "CASE";
      const src = PREVIEW_MAP[id] || "./assets/hero-phonelink-mac.webp";
      if (previewImg.getAttribute("src") !== src) previewImg.src = src;
      previewTitle.textContent = title;
      previewTag.textContent = disc.split(" ")[0];
      previewOpen = true;
      preview.classList.add("is-visible");
      reticle.classList.add("is-hidden");
      setReticleLabel("");
      return;
    }

    reticle.classList.remove("is-hidden");

    const ossRow = ev.target.closest(".oss-row");
    if (ossRow) {
      applyRowSweepOrigin(ossRow, ev);
      setReticleLabel("PR");
      return;
    }

    if (ev.target.closest("#reel-viewport")) {
      setReticleLabel("DRAG");
    } else if (ev.target.closest(".door-leaf")) {
      setReticleLabel("SWING");
    } else if (ev.target.closest(".work-rail-stage")) {
      setReticleLabel("OPEN");
    } else if (ev.target.closest(".plate-media")) {
      setReticleLabel("OPEN");
    } else if (ev.target.closest("a[href*='work/']")) {
      setReticleLabel("READ");
    } else {
      setReticleLabel("");
    }
  });

  document.addEventListener("pointerout", (ev) => {
    if (!(ev.target instanceof Element)) return;
    const archiveRow = ev.target.closest(".archive-row");
    if (archiveRow && !archiveRow.contains(ev.relatedTarget)) {
      previewOpen = false;
      preview.classList.remove("is-visible");
      if (!ev.relatedTarget || !(ev.relatedTarget instanceof Element) || !ev.relatedTarget.closest("header, nav, dialog")) {
        reticle.classList.remove("is-hidden");
      }
    }
    const header = ev.target.closest("header, nav, dialog");
    if (header && !header.contains(ev.relatedTarget)) {
      reticle.classList.remove("is-hidden");
    }
    const ossRow = ev.target.closest(".oss-row");
    if (ossRow && !ossRow.contains(ev.relatedTarget)) {
      setReticleLabel("");
    }
  });

  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;

    retX = damp(retX, targetX, 18, dt);
    retY = damp(retY, targetY, 18, dt);
    const rw = reticle.offsetWidth || 10;
    const rh = reticle.offsetHeight || 10;
    reticle.style.transform = `translate3d(${(retX - rw * 0.5).toFixed(1)}px, ${(retY - rh * 0.5).toFixed(1)}px, 0)`;

    const lastPX = prevX;
    const targetPX = Math.min(window.innerWidth - 300, Math.max(16, targetX + 24));
    const targetPY = Math.min(window.innerHeight - 230, Math.max(80, targetY - 96));
    prevX = damp(prevX, targetPX, 11, dt);
    prevY = damp(prevY, targetPY, 11, dt);
    const velX = (prevX - lastPX) / dt;
    const tilt = Math.max(-6, Math.min(6, velX * 0.0045));
    const scale = previewOpen ? 1 : 0.92;
    preview.style.transform = `translate3d(${prevX.toFixed(1)}px, ${prevY.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg) scale(${scale})`;

    window.requestAnimationFrame(loop);
  }

  window.requestAnimationFrame(loop);
}

function initButtonRoll() {
  if (reducedMotion || !finePointer) return;
  document.querySelectorAll(".btn").forEach((btn) => {
    if (btn.dataset.rollInit === "true" || btn.children.length > 0) return;
    const label = btn.textContent.trim();
    if (!label) return;
    btn.dataset.rollInit = "true";
    const mask = el("span", "btn-roll-mask");
    const inner = el("span", "btn-roll-inner");
    inner.appendChild(el("span", "", label));
    const dup = el("span", "", label);
    dup.setAttribute("aria-hidden", "true");
    inner.appendChild(dup);
    mask.appendChild(inner);
    btn.replaceChildren(mask);
  });
}

function shouldLoad3D() {
  if (reducedMotion || !finePointer) return false;
  if (window.matchMedia("(max-width: 900px)").matches) return false;
  if (navigator.connection && navigator.connection.saveData) return false;
  if (typeof navigator.deviceMemory === "number" && navigator.deviceMemory <= 4) return false;
  return true;
}

function scheduleIdle(fn) {
  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(fn, { timeout: 1400 });
  } else {
    window.setTimeout(fn, 180);
  }
}

function boot() {
  initTheme();
  initScrollRail();
  initRoleCycle();
  initDoors();
  initTimeline();
  initArchive();
  initTelemetry();
  initOpenSource();
  initProjectDialog();
  initButtonRoll();
  initGsapReveals();
  initManifestoScrub();

  const heroCanvas = document.getElementById("hero-canvas");
  const sceneToggle = document.getElementById("scene-toggle");
  if (heroCanvas) {
    if (shouldLoad3D()) {
      scheduleIdle(() => {
        import("./scene3d.js")
          .then((mod) => mod.initHeroScene(heroCanvas, sceneToggle))
          .catch(() => {
            if (sceneToggle) sceneToggle.hidden = true;
            heroCanvas.parentElement?.classList.add("is-lite-hero");
          });
      });
    } else {
      heroCanvas.hidden = true;
      if (sceneToggle) sceneToggle.hidden = true;
      heroCanvas.parentElement?.classList.add("is-lite-hero");
    }
  }

  scheduleIdle(() => {
    initKineticMarquee();
    initDragReel();
    initOdometerStats();
    if (finePointer) {
      initPlateTilt();
      initCursorAndPreviews();
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
