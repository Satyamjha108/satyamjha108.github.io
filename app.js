(() => {
  const email = "Satyamjha8424@gmail.com";
  const toast = document.getElementById("toast");

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2200);
  }

  function copyText(text, label) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(`Copied ${label}: ${text}`));
    } else {
      showToast(`${label}: ${text}`);
    }
  }

  document.getElementById("copy-email-btn")?.addEventListener("click", () => copyText(email, "Email"));

  // Neural Particle Constellation Canvas
  const canvas = document.getElementById("neural-canvas");
  const ctx = canvas?.getContext("2d");
  let reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = { x: -999, y: -999 };
  let scrollBoost = 0;
  let lastScrollY = window.scrollY;

  window.addEventListener("mousemove", (e) => {
    const rect = canvas?.getBoundingClientRect();
    if (!rect) return;
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  window.addEventListener("scroll", () => {
    const dy = Math.abs(window.scrollY - lastScrollY);
    scrollBoost = Math.min(2.5, dy * 0.04);
    lastScrollY = window.scrollY;
    const fill = document.getElementById("scroll-fill");
    if (fill) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      fill.style.width = `${Math.min(100, (window.scrollY / maxScroll) * 100)}%`;
    }
  });

  const nodes = Array.from({ length: 58 }, () => ({
    x: Math.random(),
    y: Math.random(),
    vx: (Math.random() - 0.5) * 0.00055,
    vy: (Math.random() - 0.5) * 0.00055,
    r: 1.4 + Math.random() * 1.6,
  }));

  function resizeCanvas() {
    if (!canvas) return;
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function drawNeural() {
    if (!canvas || !ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const speedMul = reducedMotion ? 0 : 1 + scrollBoost;
    scrollBoost *= 0.92;

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      n.x += n.vx * speedMul;
      n.y += n.vy * speedMul;
      if (n.x < 0 || n.x > 1) n.vx *= -1;
      if (n.y < 0 || n.y > 1) n.vy *= -1;

      const px = n.x * w;
      const py = n.y * h;
      const dxm = px - mouse.x;
      const dym = py - mouse.y;
      const dm = Math.hypot(dxm, dym);
      if (!reducedMotion && dm < 140 && dm > 1) {
        n.x += (dxm / dm) * 0.0009;
        n.y += (dym / dm) * 0.0009;
      }

      ctx.beginPath();
      ctx.arc(px, py, n.r, 0, Math.PI * 2);
      ctx.fillStyle = dm < 140 ? "rgba(16, 185, 129, 0.95)" : "rgba(165, 180, 252, 0.7)";
      ctx.fill();

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dist = Math.hypot(px - m.x * w, py - m.y * h);
        if (dist < 135) {
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(m.x * w, m.y * h);
          ctx.strokeStyle = `rgba(99, 102, 241, ${(1 - dist / 135) * 0.32})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    if (!reducedMotion) requestAnimationFrame(drawNeural);
  }
  drawNeural();

  // 3D Tilt + Spotlight Hover
  document.querySelectorAll(".glass-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);
      if (!reducedMotion && card.classList.contains("tilt-card")) {
        const rx = ((y / rect.height) - 0.5) * -5;
        const ry = ((x / rect.width) - 0.5) * 5;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
      }
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });

  // Tabbed Previews inside Flagship Cards
  document.querySelectorAll(".card-tabs").forEach((tabBar) => {
    const card = tabBar.closest(".glass-card");
    tabBar.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        tabBar.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        card?.querySelectorAll(".tab-panel").forEach((p) => {
          p.classList.toggle("active", p.getAttribute("data-panel") === target);
        });
      });
    });
  });

  // Tech Stack Filtering
  document.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      const cat = pill.getAttribute("data-filter");
      document.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      document.querySelectorAll(".tech-item").forEach((item) => {
        const itemCat = item.getAttribute("data-cat");
        item.style.display = cat === "all" || itemCat === cat ? "" : "none";
      });
    });
  });

  // Command Palette (Cmd+K / Ctrl+K)
  const backdrop = document.getElementById("cmd-backdrop");
  const cmdInput = document.getElementById("cmd-input");
  const cmdItems = Array.from(document.querySelectorAll(".cmd-item"));

  function togglePalette(force) {
    if (!backdrop) return;
    const open = force !== undefined ? force : !backdrop.classList.contains("open");
    backdrop.classList.toggle("open", open);
    if (open && cmdInput) {
      cmdInput.value = "";
      cmdItems.forEach((i) => (i.style.display = "flex"));
      setTimeout(() => cmdInput.focus(), 20);
    }
  }

  document.getElementById("cmd-open-btn")?.addEventListener("click", () => togglePalette(true));
  document.getElementById("dock-cmd-btn")?.addEventListener("click", () => togglePalette(true));
  backdrop?.addEventListener("click", (e) => {
    if (e.target === backdrop) togglePalette(false);
  });

  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      togglePalette();
    } else if (e.key === "Escape") {
      togglePalette(false);
    }
  });

  cmdInput?.addEventListener("input", () => {
    const q = cmdInput.value.toLowerCase();
    cmdItems.forEach((item) => {
      item.style.display = item.textContent?.toLowerCase().includes(q) ? "flex" : "none";
    });
  });

  cmdItems.forEach((item) => {
    item.addEventListener("click", () => {
      const action = item.getAttribute("data-action");
      const href = item.getAttribute("data-href");
      if (action === "copy-email") copyText(email, "Email");
      else if (action === "toggle-motion") {
        reducedMotion = !reducedMotion;
        document.documentElement.classList.toggle("reduced-motion", reducedMotion);
        if (!reducedMotion) drawNeural();
        showToast(`Reduced motion: ${reducedMotion ? "ON" : "OFF"}`);
      } else if (href) {
        if (href.startsWith("#")) document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
        else window.open(href, "_blank", "noopener");
      }
      togglePalette(false);
    });
  });
})();
