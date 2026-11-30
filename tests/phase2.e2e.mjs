// Phase 2 (cinematic 3D hero) checks. Usage: node tests/phase2.e2e.mjs <baseUrl> <screenshotDir>
// Uses `?debug3d`, which exposes the renderer and heroState on window for inspection.
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";

// CommonJS resolution so a project-local OR globally installed Playwright (NODE_PATH) works.
const load = createRequire(import.meta.url);
const { chromium, devices } = load("playwright");

const base = process.argv[2] || "http://localhost:3000";
const out = process.argv[3] || ".e2e-screenshots";
mkdirSync(out, { recursive: true });

const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok: !!ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Ignore GPU-driver chatter from software WebGL; everything else counts.
const relevant = (text) => !/GL Driver Message|GPU stall|KHR_parallel_shader_compile/.test(text);

async function open(browser, url, options = {}) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && relevant(m.text()) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: "load" });
  await page.waitForFunction(() => !document.querySelector(".preloader"), null, { timeout: 15000 });
  return { context, page, errors };
}

const state = (page) =>
  page.evaluate(() => {
    const s = window.__heroState;
    return s ? Object.fromEntries(Object.entries(s).map(([k, v]) => [k, Math.round(v * 100) / 100])) : null;
  });
const visible = (page, stage) =>
  page.evaluate((stage) => Number(getComputedStyle(document.querySelector(`[data-hero-stage="${stage}"]`)).opacity), stage);

(async () => {
  const browser = await chromium.launch();

  // ---------------- Desktop: cinematic sequence ----------------
  {
    const { context, page, errors } = await open(browser, `${base}/?debug3d&webgl=force`, { viewport: { width: 1440, height: 900 } });
    // Wait for the scene to compile and the Stage 01 reveal to complete.
    await page.waitForFunction(() => window.__heroState && window.__heroState.reveal > 0.99, null, { timeout: 20000 });
    const setup = await page.evaluate(() => ({
      mode: document.querySelector('[data-scene="arrival"]').dataset.mode,
      canvas: !!document.querySelector("#arrival canvas"),
      quality: document.querySelector("[data-quality]")?.dataset.quality,
      lenisRoots: document.querySelectorAll("html.lenis").length,
      h1: document.querySelector("h1")?.textContent,
      calls: window.__heroGL.info.render.calls,
      dpr: window.__heroGL.getPixelRatio(),
      eagle: window.__heroEagle?.source,
      videoTime: window.__heroEagle?.video?.currentTime ?? 0,
      videoSrc: window.__heroEagle?.video?.currentSrc.split("/").pop(),
    }));
    await wait(800);
    const videoTime2 = await page.evaluate(() => window.__heroEagle?.video?.currentTime ?? 0);
    check("desktop: hero in cinematic (pinned) mode", setup.mode === "cinematic");
    check(
      "eagle: the flight footage loads and plays (large encoding)",
      setup.eagle === "video" && /flight-large\.(webm|mp4)$/.test(setup.videoSrc || "") && videoTime2 !== setup.videoTime,
      JSON.stringify({ eagle: setup.eagle, src: setup.videoSrc, t0: setup.videoTime, t1: videoTime2 }),
    );
    check("desktop: WebGL canvas mounted and revealed", setup.canvas, `quality=${setup.quality} dpr=${setup.dpr}`);
    check("desktop: draw calls within budget (< 60)", setup.calls > 0 && setup.calls < 60, `calls=${setup.calls}`);
    check("desktop: still one Lenis instance", setup.lenisRoots === 1);
    check("desktop: h1 carries the full name", /Caleb Wondwossen/.test(setup.h1 || ""), setup.h1);
    check("stage 01: headline visible, identity hidden", (await visible(page, "headline")) > 0.95 && (await visible(page, "identity")) < 0.05);

    const total = await page.evaluate(() => document.querySelector("#arrival .pin-spacer").offsetHeight - innerHeight);
    const go = async (fraction, settle = 1800) => {
      await page.evaluate((y) => window.scrollTo(0, y), Math.round(total * fraction));
      await wait(settle);
    };

    // Timeline units: 0–10 across the pin. Identity 0.6–3.2, Immersion 2–4.2,
    // Transformation 4.2–7.2 (bank settled 6.6), Transition 7.2–10.
    await go(0.18);
    const s2 = await state(page);
    check("stage 02: name + roles shown, headline gone", (await visible(page, "identity")) > 0.95 && (await visible(page, "headline")) < 0.05);
    check("stage 02: camera eases in", s2.radius < 8.6 && s2.radius > 7, `radius=${s2.radius}`);

    await go(0.4);
    const s3 = await state(page);
    check("stage 03: camera closes in and travels with the eagle", s3.radius < 6.5 && s3.travel > 0.8, `radius=${s3.radius} travel=${s3.travel}`);

    await go(0.68);
    const s4 = await state(page);
    check("stage 04: eagle banks right, wing beat calms", s4.bank > 0.12 && s4.beat < 0.85 && s4.shiftX > 0.18, JSON.stringify({ bank: s4.bank, beat: s4.beat, shiftX: s4.shiftX }));
    check("stage 04: Build/Solve/Launch visible", (await visible(page, "transform")) > 0.95);
    await page.screenshot({ path: `${out}/p2-desktop-stage4.png` });

    await go(0.99);
    const s5 = await state(page);
    check("stage 05: eagle flies on past the camera", s5.approach > 0.95 && s5.radius > 8, JSON.stringify({ approach: s5.approach, radius: s5.radius }));
    check("stage 05: outro visible", (await visible(page, "outro")) > 0.95);

    // Pin releases into the next chapter.
    const identityTop = await page.evaluate(() => document.getElementById("identity").getBoundingClientRect().top + scrollY);
    await page.evaluate((y) => window.scrollTo(0, y), identityTop);
    await wait(1200);
    const after = await page.evaluate(() => ({
      top: Math.round(document.getElementById("identity").getBoundingClientRect().top),
      nav: document.querySelector("header p.label")?.textContent,
    }));
    check("transition: Identity chapter follows the hero", Math.abs(after.top) <= 2 && /Identity/.test(after.nav || ""), JSON.stringify(after));

    // Scroll back and forth: no new GPU resources, no new shader programs (no duplication, no leaks).
    // Baseline after the full pass above, so first-use uploads (e.g. the lattice) are already counted.
    await go(0, 1200);
    const memory0 = await page.evaluate(() => ({ ...window.__heroGL.info.memory, programs: window.__heroGL.info.programs.length }));
    for (const f of [0.5, 0.1, 0.8, 0.2, 0.68, 0.99, 0]) await go(f, 700);
    await wait(1500);
    const memory1 = await page.evaluate(() => ({ ...window.__heroGL.info.memory, programs: window.__heroGL.info.programs.length }));
    check(
      "memory: geometries/textures/programs stable after scrubbing",
      memory1.geometries === memory0.geometries && memory1.textures === memory0.textures && memory1.programs === memory0.programs,
      `${JSON.stringify(memory0)} → ${JSON.stringify(memory1)}`,
    );
    const back = await state(page);
    check("rewind: back at the top restores Stage 01", (await visible(page, "headline")) > 0.95 && back.radius > 8.4, `radius=${back.radius}`);

    // Pointer: a fine pointer feeds the camera rig (passive listener, never blocks scroll).
    await page.mouse.move(1100, 450);
    await wait(600);
    const pointer = await page.evaluate(() => ({ ...window.__heroPointer }));
    check("pointer: fine-pointer input reaches the camera rig", pointer.active && pointer.x > 0.4, JSON.stringify(pointer));

    // Context loss → static poster, no errors.
    await page.evaluate(() => window.__heroGL.getContext().getExtension("WEBGL_lose_context")?.loseContext());
    await wait(1500);
    const lost = await page.evaluate(() => ({
      mode: document.querySelector("[data-scene-mode]").dataset.sceneMode,
      canvas: !!document.querySelector("#arrival canvas"),
      poster: !!document.querySelector("#arrival picture img"),
    }));
    check("context loss: falls back to the poster cleanly", lost.mode === "fallback" && !lost.canvas && lost.poster, JSON.stringify(lost));
    check("desktop: no console errors", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  // ---------------- Mobile ----------------
  {
    const { context, page, errors } = await open(browser, `${base}/?debug3d&webgl=force`, { ...devices["iPhone 13"] });
    await page.waitForFunction(() => window.__heroState && window.__heroState.reveal > 0.99, null, { timeout: 20000 });
    const info = await page.evaluate(() => ({
      mode: document.querySelector('[data-scene="arrival"]').dataset.mode ?? "static",
      quality: document.querySelector("[data-quality]")?.dataset.quality,
      pins: document.querySelectorAll(".pin-spacer").length,
      overflow: document.documentElement.scrollWidth - innerWidth,
      dpr: window.__heroGL.getPixelRatio(),
      calls: window.__heroGL.info.render.calls,
      pointer: window.matchMedia("(pointer: fine)").matches,
    }));
    check("mobile: natural scroll (no pin), static stacked layout", info.mode === "static" && info.pins === 0, JSON.stringify(info));
    check("mobile: low quality tier, capped pixel ratio", info.quality === "low" && info.dpr <= 1.25, `dpr=${info.dpr} calls=${info.calls}`);
    check("mobile: no horizontal overflow", info.overflow <= 0);
    const heroHeight = await page.evaluate(() => document.getElementById("arrival").offsetHeight - innerHeight);
    await page.evaluate((y) => window.scrollTo(0, y), heroHeight);
    await wait(2500);
    const s = await state(page);
    const mobileEagle = await page.evaluate(() => window.__heroEagle?.video?.currentSrc.split("/").pop());
    check("mobile: eagle flies on with scroll, standard encoding", s.approach > 0.3 && /flight-standard\./.test(mobileEagle || ""), `approach=${s.approach} src=${mobileEagle}`);
    check("mobile: all hero text reachable", (await visible(page, "outro")) > 0.95 && (await visible(page, "transform")) > 0.95);
    await page.screenshot({ path: `${out}/p2-mobile-end.png` });
    check("mobile: no console errors", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  // ---------------- Reduced motion ----------------
  {
    const { context, page, errors } = await open(browser, `${base}/?debug3d&webgl=force`, { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    await wait(3000);
    const info = await page.evaluate(() => ({
      mode: document.querySelector('[data-scene="arrival"]').dataset.mode ?? "static",
      pins: document.querySelectorAll(".pin-spacer").length,
      stagesVisible: [...document.querySelectorAll("[data-hero-stage]")].every((el) => getComputedStyle(el).opacity === "1"),
      canvas: !!document.querySelector("#arrival canvas"),
    }));
    const s = await state(page);
    check("reduced: static layout, no pin, every stage readable", info.mode === "static" && info.pins === 0 && info.stagesVisible, JSON.stringify(info));
    const eagle = await page.evaluate(() => ({ source: window.__heroEagle?.source, videos: performance.getEntriesByType("resource").filter((r) => /flight-/.test(r.name)).length }));
    check("reduced: composed still, no timeline", s && s.reveal === 1 && s.bank === 0.06 && s.travel === 0, JSON.stringify({ reveal: s?.reveal, bank: s?.bank }));
    check("reduced: a still frame of the eagle, footage never downloaded", eagle.source === "still" && eagle.videos === 0, JSON.stringify(eagle));
    await page.screenshot({ path: `${out}/p2-reduced.png` });
    check("reduced: no console errors", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  await browser.close();

  // ---------------- No WebGL ----------------
  {
    const noGl = await chromium.launch({ args: ["--disable-webgl", "--disable-webgl2", "--disable-3d-apis"] });
    const { page, errors } = await open(noGl, base, { viewport: { width: 1440, height: 900 } });
    await page.waitForFunction(() => document.querySelector("#arrival picture img")?.complete, null, { timeout: 15000 });
    const info = await page.evaluate(() => {
      const img = document.querySelector("#arrival picture img");
      return { canvas: !!document.querySelector("canvas"), loaded: img.naturalWidth > 0, src: img.currentSrc.split("?")[1]?.slice(0, 60) };
    });
    await page.screenshot({ path: `${out}/p2-nowebgl.png` });
    check("no-WebGL: poster of the eagle shown, no canvas", !info.canvas && info.loaded && /eagle/.test(info.src || ""), JSON.stringify(info));
    check("no-WebGL: no console errors", errors.length === 0, errors.join(" | "));
    await noGl.close();
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
})();
