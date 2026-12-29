/**
 * 3D architectural backdrop inspired by threeui.com KAGE monolith portals
 * and RASTER RUN displaced wire-horizon geometry.
 *
 * Uses vendored local Three.js (zero external CDN scripts).
 * Honors prefers-reduced-motion, manual pause toggle, and pauses off-screen.
 */
import * as THREE from "../vendor/three.module.min.js";
import { logEvent } from "./logger.js";

function paletteForTheme() {
  const isLight =
    document.documentElement.dataset.theme === "light" ||
    (!document.documentElement.dataset.theme &&
      window.matchMedia("(prefers-color-scheme: light)").matches);
  return isLight
    ? { bg: 0xece7dc, fog: 0xece7dc, wire: 0x9c9281, monolith: 0xd3cbb9, accent: 0xa85024 }
    : { bg: 0x11110e, fog: 0x11110e, wire: 0x3b382e, monolith: 0x1e1d18, accent: 0xc86d3b };
}

export function initHeroScene(canvas, toggleBtn) {
  if (!canvas) return null;

  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let paused = reducedQuery.matches;
  let visible = true;
  let rafId = 0;

  const isTouchOrSmall = window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isTouchOrSmall,
      alpha: true,
      powerPreference: "low-power",
    });
  } catch (err) {
    logEvent("warn", "webgl.unavailable", {
      message: err instanceof Error ? err.message : "WebGL unavailable",
    });
    if (toggleBtn) toggleBtn.hidden = true;
    return null;
  }

  renderer.setPixelRatio(isTouchOrSmall ? 1 : Math.min(window.devicePixelRatio || 1, 1.5));

  const scene = new THREE.Scene();
  const colors = paletteForTheme();
  scene.fog = new THREE.Fog(colors.fog, 8, 28);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
  camera.position.set(0, 1.85, 10.5);

  const group = new THREE.Group();
  scene.add(group);

  // RASTER RUN inspired sculpted horizontal ridge plane (lighter mesh on mobile GPUs)
  const segX = isTouchOrSmall ? 20 : 40;
  const segZ = isTouchOrSmall ? 12 : 24;
  const terrainGeo = new THREE.PlaneGeometry(34, 24, segX, segZ);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  const baseY = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i += 1) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const valley = Math.min(1, Math.abs(x) / 6.5);
    const ridge = (Math.sin(x * 0.45) * 0.55 + Math.cos(z * 0.4) * 0.35) * valley;
    posAttr.setY(i, ridge - 1.35);
    baseY[i] = posAttr.getY(i);
  }
  const terrainMat = new THREE.MeshBasicMaterial({
    color: colors.wire,
    wireframe: true,
    transparent: true,
    opacity: 0.42,
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.position.z = -3.5;
  group.add(terrain);

  // KAGE inspired receding architectural portal frames (sharp monoliths, zero rounded blobs)
  const portalGroup = new THREE.Group();
  const edgeMat = new THREE.LineBasicMaterial({
    color: colors.accent,
    transparent: true,
    opacity: 0.46,
  });
  const frameMat = new THREE.MeshBasicMaterial({
    color: colors.monolith,
    transparent: true,
    opacity: 0.58,
  });

  const portalCount = 5;
  const portalMeshes = [];
  for (let i = 0; i < portalCount; i += 1) {
    const portal = new THREE.Group();
    const w = 5.4 - i * 0.36;
    const h = 4.6 - i * 0.28;
    const depth = 0.16;

    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, h, depth), frameMat);
    leftPillar.position.set(-w / 2, h / 2 - 1.35, 0);
    const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.24, h, depth), frameMat);
    rightPillar.position.set(w / 2, h / 2 - 1.35, 0);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.22, depth + 0.04), frameMat);
    lintel.position.set(0, h - 1.35, 0);

    const outlinePts = [
      new THREE.Vector3(-w / 2, -1.35, 0.12),
      new THREE.Vector3(-w / 2, h - 1.35, 0.12),
      new THREE.Vector3(w / 2, h - 1.35, 0.12),
      new THREE.Vector3(w / 2, -1.35, 0.12),
    ];
    const outlineGeo = new THREE.BufferGeometry().setFromPoints(outlinePts);
    const outline = new THREE.Line(outlineGeo, edgeMat);

    portal.add(leftPillar, rightPillar, lintel, outline);
    portal.position.z = 2.0 - i * 3.4;
    portal.position.x = 1.65;
    portalGroup.add(portal);
    portalMeshes.push(portal);
  }
  group.add(portalGroup);

  // Subtle suspended vertical architectural slit marker
  const slitGeo = new THREE.BoxGeometry(0.05, 3.2, 0.05);
  const slitMat = new THREE.MeshBasicMaterial({ color: colors.accent });
  const slit = new THREE.Mesh(slitGeo, slitMat);
  slit.position.set(1.65, 0.9, -11.8);
  group.add(slit);

  let pointerX = 0;
  let pointerY = 0;
  let targetScroll = 0;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const width = Math.max(1, Math.floor(rect.width));
    const height = Math.max(1, Math.floor(rect.height));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderFrame(0);
  }

  function applyThemeColors() {
    const next = paletteForTheme();
    scene.fog.color.setHex(next.fog);
    terrainMat.color.setHex(next.wire);
    frameMat.color.setHex(next.monolith);
    edgeMat.color.setHex(next.accent);
    slitMat.color.setHex(next.accent);
    renderFrame(0);
  }

  let clockTime = 0;
  let lastTimestamp = 0;
  let lastWaveUpdate = 0;

  function renderFrame(elapsed) {
    // Displace raster horizon slightly over time (throttled on mobile to ~20fps)
    if (!paused && (!isTouchOrSmall || elapsed - lastWaveUpdate > 0.05)) {
      lastWaveUpdate = elapsed;
      const attrs = terrainGeo.attributes.position;
      for (let i = 0; i < attrs.count; i += 1) {
        const x = attrs.getX(i);
        const z = attrs.getZ(i);
        const wave = Math.sin(z * 0.42 + elapsed * 0.75) * 0.14 * Math.min(1, Math.abs(x) / 5.5);
        attrs.setY(i, baseY[i] + wave);
      }
      attrs.needsUpdate = true;
    }

    camera.position.x += (pointerX * 0.65 - camera.position.x) * 0.06;
    camera.position.y += (1.85 - pointerY * 0.28 + targetScroll * 0.9 - camera.position.y) * 0.06;
    camera.position.z += (10.5 - targetScroll * 3.1 - camera.position.z) * 0.06;
    camera.lookAt(0.85, 0.35 - targetScroll * 0.4, -7.5);

    portalMeshes.forEach((portal, idx) => {
      portal.rotation.y = Math.sin(elapsed * 0.22 + idx * 0.45) * 0.025 + pointerX * 0.02;
    });

    renderer.render(scene, camera);
  }

  function tick(ts) {
    if (paused || !visible || document.hidden) {
      rafId = 0;
      return;
    }
    if (!lastTimestamp) lastTimestamp = ts;
    const dt = Math.min(0.05, (ts - lastTimestamp) / 1000);
    lastTimestamp = ts;
    clockTime += dt;
    renderFrame(clockTime);
    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!rafId && !paused && visible && !document.hidden) {
      lastTimestamp = 0;
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function updateToggleLabel() {
    if (!toggleBtn) return;
    toggleBtn.textContent = paused ? "Resume 3D" : "Pause 3D";
    toggleBtn.setAttribute("aria-label", paused ? "Resume 3D background motion" : "Pause 3D background motion");
  }

  if (toggleBtn) {
    updateToggleLabel();
    toggleBtn.addEventListener("click", () => {
      paused = !paused;
      updateToggleLabel();
      if (paused) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        startLoop();
      }
      logEvent("info", "scene3d.toggle", { paused });
    });
  }

  window.addEventListener(
    "pointermove",
    (ev) => {
      if (paused) return;
      pointerX = (ev.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerY = (ev.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    },
    { passive: true }
  );

  window.addEventListener(
    "scroll",
    () => {
      const heroHeight = Math.max(1, canvas.parentElement.offsetHeight);
      targetScroll = Math.max(0, Math.min(1, window.scrollY / heroHeight));
      if (paused) renderFrame(clockTime);
    },
    { passive: true }
  );

  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    } else {
      startLoop();
    }
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        if (!visible && rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        } else {
          startLoop();
        }
      },
      { rootMargin: "120px" }
    );
    io.observe(canvas.parentElement);
  }

  const themeObserver = new MutationObserver(applyThemeColors);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  resize();
  startLoop();
  logEvent("info", "scene3d.ready", { paused });

  return { applyThemeColors };
}
