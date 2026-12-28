/**
 * Main interactive controller for satyamkumar.me
 * Uses vendored GSAP + ScrollTrigger and Three.js (zero external script CDNs).
 * Zero innerHTML assignments on dynamic data (safe DOM creation only).
 */
import { ROLES, DOORS, TIMELINE, PROJECTS, OPEN_SOURCE_PRS } from "./data.js";
import { logEvent, fetchJsonWithTimeout } from "./logger.js";
import { initHeroScene } from "./scene3d.js";

const BOOKMARKS_KEY = "satyam-saved-projects-v1";
const THEME_KEY = "satyam-theme-v1";
const SUBMIT_COOLDOWN_KEY = "satyam-brief-last-submit";
const COOLDOWN_MS = 30000;
const PAGE_SIZE = 4;

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
if (gsap && ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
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
  const update = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, window.scrollY / max));
    fill.style.transform = `scaleX(${ratio.toFixed(4)})`;
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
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
    const prev = items[activeIdx];
    const next = items[nextIdx];
    activeIdx = nextIdx;
    updateUI();

    if (gsap && !reducedMotion) {
      gsap.to(prev, {
        y: "-105%",
        opacity: 0,
        duration: 0.45,
        ease: "power3.in",
        onComplete: () => prev.classList.remove("is-active"),
      });
      next.classList.add("is-active");
      gsap.fromTo(
        next,
        { y: "105%", opacity: 0 },
        { y: "0%", opacity: 1, duration: 0.52, ease: "power3.out" }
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

  function setActiveYear(year) {
    if (activeDisplay) activeDisplay.textContent = year;
    buttons.forEach((b) => b.classList.toggle("is-active", b.dataset.year === year));
  }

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

function initGsapReveals() {
  if (!gsap || reducedMotion) return;

  const staggerTargets = document.querySelectorAll(".hero-stagger");
  if (staggerTargets.length > 0) {
    gsap.from(staggerTargets, {
      y: 22,
      opacity: 0,
      duration: 0.72,
      stagger: 0.08,
      ease: "power3.out",
      clearProps: "transform,opacity",
    });
  }

  if (ScrollTrigger) {
    document.querySelectorAll(".reveal-band").forEach((band) => {
      gsap.from(band, {
        y: 28,
        opacity: 0,
        duration: 0.65,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: band,
          start: "top 86%",
          once: true,
        },
      });
    });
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
  initPlateTilt();
  initGsapReveals();

  const heroCanvas = document.getElementById("hero-canvas");
  const sceneToggle = document.getElementById("scene-toggle");
  if (heroCanvas) {
    initHeroScene(heroCanvas, sceneToggle);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
