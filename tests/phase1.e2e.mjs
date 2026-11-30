// Phase 1 acceptance checks (Playwright). Usage: node tests/phase1.e2e.mjs <baseUrl> <screenshotDir>
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";

// CommonJS resolution so a project-local OR globally installed Playwright (NODE_PATH) works.
const load = createRequire(import.meta.url);
const { chromium, devices } = load("playwright");
const base = process.argv[2] || "http://localhost:3100";
const out = process.argv[3] || ".";
mkdirSync(out, { recursive: true });
const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok: !!ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function newPage(browser, opts = {}) {
  const ctx = await browser.newContext(opts);
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  return { ctx, page, errors };
}

async function waitPreloaderGone(page) {
  await page.waitForFunction(() => !document.querySelector(".preloader"), null, { timeout: 8000 });
}

async function scrollToY(page, y) {
  await page.evaluate((y) => window.scrollTo(0, y), y);
  await wait(900);
}

(async () => {
  const browser = await chromium.launch();

  // ---------------- Desktop ----------------
  {
    const { ctx, page, errors } = await newPage(browser, { viewport: { width: 1440, height: 900 } });
    const t0 = Date.now();
    await page.goto(`${base}/?webgl=force`, { waitUntil: "load" });
    await waitPreloaderGone(page);
    check("desktop: preloader exits", true, `${Date.now() - t0}ms after navigation start`);
    await wait(1800);
    await page.screenshot({ path: `${out}/desktop-01-arrival.png` });

    const info = await page.evaluate(() => ({
      lenisClass: document.documentElement.classList.contains("lenis"),
      lenisVersion: window.lenisVersion,
      pinSpacers: document.querySelectorAll(".pin-spacer").length,
      trackMode: document.querySelector(".h-track")?.dataset.mode,
      chapters: [...document.querySelectorAll("[data-chapter]")].map((s) => s.id),
      h1: document.querySelectorAll("h1").length,
      h2: document.querySelectorAll("h2").length,
      canvas: !!document.querySelector("canvas"),
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
      sceneMode: document.querySelector("[data-scene-mode]")?.dataset.sceneMode,
    }));
    check("desktop: Lenis active (single instance)", info.lenisClass, `version ${info.lenisVersion}`);
    check("desktop: 8 chapters in order", info.chapters.length === 8, info.chapters.join(","));
    check("desktop: one h1, a h2 per chapter (+)", info.h1 === 1 && info.h2 >= 7, `h1=${info.h1} h2=${info.h2}`);
    check("desktop: 3 pinned scenes (arrival + identity + work)", info.pinSpacers === 3, `pin-spacers=${info.pinSpacers}`);
    check("desktop: horizontal track active", info.trackMode === "horizontal");
    check("desktop: WebGL scene mounted", info.canvas, `mode=${info.sceneMode}`);
    check("desktop: no horizontal page overflow", info.overflowX <= 0, `overflow=${info.overflowX}`);

    // Identity pinned sequence
    const idTop = await page.evaluate(() => document.getElementById("identity").getBoundingClientRect().top + scrollY);
    await scrollToY(page, idTop + 900);
    const idState = await page.evaluate(() => {
      const stage = document.querySelector('[data-identity="stage"]');
      const r = stage.getBoundingClientRect();
      const fills = [...document.querySelectorAll('[data-identity="fill"]')].map((f) => getComputedStyle(f).clipPath);
      return { top: Math.round(r.top), fills, nav: document.querySelector("header p.label")?.textContent };
    });
    await page.screenshot({ path: `${out}/desktop-02-identity-pinned.png` });
    check("desktop: identity stage pinned at top mid-sequence", Math.abs(idState.top) <= 2, `top=${idState.top}`);
    check("desktop: identity fills scrubbing", idState.fills.some((c) => c.includes("inset")), idState.fills.join(" | "));
    check("desktop: nav indicator shows Identity", /Identity/.test(idState.nav || ""), idState.nav);

    // Horizontal sequence
    const work = await page.evaluate(() => {
      const spacer = document.getElementById("work").querySelector(".pin-spacer");
      return { top: spacer.getBoundingClientRect().top + scrollY, height: spacer.offsetHeight };
    });
    await scrollToY(page, work.top + (work.height - 900) * 0.5);
    await wait(600);
    const mid = await page.evaluate(() => {
      const track = document.querySelector(".h-track");
      return { x: new DOMMatrix(getComputedStyle(track).transform).m41, nav: document.querySelector("header p.label")?.textContent };
    });
    await page.screenshot({ path: `${out}/desktop-03-work-horizontal.png` });
    check("desktop: track translates while scrolling", mid.x < -200, `x=${Math.round(mid.x)}`);
    await scrollToY(page, work.top + work.height - 900 - 5);
    await wait(600);
    const end = await page.evaluate(() => {
      const items = [...document.querySelectorAll("[data-track-item]")];
      const last = items[items.length - 1].getBoundingClientRect();
      return { lastRight: Math.round(last.right), vw: innerWidth };
    });
    check("desktop: last panel fully visible at end of sequence", end.lastRight <= end.vw && end.lastRight > end.vw - 200, `right=${end.lastRight} vw=${end.vw}`);

    // Other chapters
    for (const id of ["journey", "arsenal", "vision", "beyond", "connection"]) {
      const y = await page.evaluate((id) => document.getElementById(id).getBoundingClientRect().top + scrollY, id);
      await scrollToY(page, y + 200);
      await wait(900);
      await page.screenshot({ path: `${out}/desktop-chapter-${id}.png` });
    }

    // Progress at bottom
    await scrollToY(page, 1e7);
    await wait(800);
    const prog = await page.evaluate(() => {
      const bar = document.querySelector(".origin-left.bg-accent.h-full");
      return new DOMMatrix(getComputedStyle(bar).transform).a;
    });
    check("desktop: progress bar reaches 100% at bottom", prog > 0.99, `scaleX=${prog.toFixed(3)}`);
    await scrollToY(page, 0);
    await wait(500);
    const prog0 = await page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector(".origin-left.bg-accent.h-full")).transform).a);
    check("desktop: progress bar back to 0 at top", prog0 < 0.01, `scaleX=${prog0.toFixed(3)}`);

    // Anchor targets exist
    const anchors = await page.evaluate(() =>
      [...document.querySelectorAll("a[href^='#']")].map((a) => a.getAttribute("href")).filter((h) => !document.getElementById(h.slice(1))),
    );
    check("desktop: every in-page link has a target", anchors.length === 0, anchors.join(","));

    // Menu via keyboard
    await page.keyboard.press("Tab"); // skip link
    await page.keyboard.press("Tab"); // brand
    await page.keyboard.press("Tab"); // menu toggle
    const focused = await page.evaluate(() => document.activeElement?.getAttribute("aria-controls"));
    await page.keyboard.press("Enter");
    await wait(1400);
    const menuOpen = await page.evaluate(() => ({
      expanded: document.querySelector("[aria-controls='site-menu']").getAttribute("aria-expanded"),
      focusInMenu: document.getElementById("site-menu").contains(document.activeElement),
      pageInert: document.getElementById("page").hasAttribute("inert"),
      visible: getComputedStyle(document.getElementById("site-menu")).visibility,
    }));
    await page.screenshot({ path: `${out}/desktop-04-menu.png` });
    check("menu: toggle reachable by keyboard", focused === "site-menu");
    check(
      "menu: opens, focus moves in, page inert",
      menuOpen.expanded === "true" && menuOpen.focusInMenu && menuOpen.pageInert && menuOpen.visible === "visible",
      JSON.stringify(menuOpen),
    );
    // Focus trap: tab many times, focus must stay in menu or toggle
    let escaped = false;
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      escaped ||= await page.evaluate(
        () => !document.getElementById("site-menu").contains(document.activeElement) && document.activeElement?.getAttribute("aria-controls") !== "site-menu",
      );
    }
    check("menu: focus trapped", !escaped);
    await page.keyboard.press("Escape");
    await wait(1600);
    const menuClosed = await page.evaluate(() => ({
      expanded: document.querySelector("[aria-controls='site-menu']").getAttribute("aria-expanded"),
      focusOnToggle: document.activeElement?.getAttribute("aria-controls") === "site-menu",
      pageInert: document.getElementById("page").hasAttribute("inert"),
      visible: getComputedStyle(document.getElementById("site-menu")).visibility,
    }));
    check(
      "menu: Escape closes and returns focus",
      menuClosed.expanded === "false" && menuClosed.focusOnToggle && !menuClosed.pageInert && menuClosed.visible === "hidden",
      JSON.stringify(menuClosed),
    );

    // Menu link navigation to each chapter
    const navResults = [];
    for (const id of ["vision", "work", "journey", "connection", "arrival"]) {
      await page.mouse.move(700, 450);
      await page.mouse.wheel(0, -150); // the nav returns on upward scroll, as a visitor would do
      await wait(900);
      await page.click("[aria-controls='site-menu']");
      await wait(1300);
      await page.click(`#site-menu a[href='#${id}']`);
      await wait(3200);
      navResults.push(
        await page.evaluate((id) => ({
          id,
          top: Math.round(document.getElementById(id).getBoundingClientRect().top),
          hash: location.hash,
          focus: document.activeElement?.id,
        }), id),
      );
    }
    const navOk = navResults.every((r) => Math.abs(r.top) <= 2 && r.hash === `#${r.id}` && r.focus === r.id);
    check("menu: links scroll to chapter top, update hash, move focus", navOk, JSON.stringify(navResults));

    // Deep link
    await page.goto(`${base}/#arsenal`, { waitUntil: "load" });
    await waitPreloaderGone(page);
    await wait(800);
    const deep = await page.evaluate(() => Math.round(document.getElementById("arsenal").getBoundingClientRect().top));
    check("desktop: deep link #arsenal lands on chapter", Math.abs(deep) <= 2, `top=${deep}`);

    check("desktop: no console errors", errors.length === 0, errors.join(" | "));
    await ctx.close();
  }

  // ---------------- Mobile ----------------
  {
    const { ctx, page, errors } = await newPage(browser, { ...devices["iPhone 13"] });
    await page.goto(base, { waitUntil: "load" });
    await waitPreloaderGone(page);
    await wait(1800);
    await page.screenshot({ path: `${out}/mobile-01-arrival.png` });
    const info = await page.evaluate(() => ({
      pinSpacers: document.querySelectorAll(".pin-spacer").length,
      trackMode: document.querySelector(".h-track")?.dataset.mode ?? "vertical",
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
    }));
    check("mobile: no pinning (natural scroll)", info.pinSpacers === 0, `pin-spacers=${info.pinSpacers}`);
    check("mobile: work uses vertical stack", info.trackMode === "vertical");
    check("mobile: no horizontal overflow", info.overflowX <= 0, `overflow=${info.overflowX}`);
    for (const id of ["identity", "work", "arsenal", "connection"]) {
      const y = await page.evaluate((id) => document.getElementById(id).getBoundingClientRect().top + scrollY, id);
      await scrollToY(page, y + 40);
      await wait(1200);
      await page.screenshot({ path: `${out}/mobile-${id}.png` });
    }
    await page.evaluate(() => window.scrollBy(0, -200)); // upward scroll brings the nav back
    await wait(900);
    await page.click("[aria-controls='site-menu']");
    await wait(1400);
    await page.screenshot({ path: `${out}/mobile-menu.png` });
    await page.click("#site-menu a[href='#work']");
    await wait(2500);
    const top = await page.evaluate(() => Math.round(document.getElementById("work").getBoundingClientRect().top));
    check("mobile: menu navigation works", Math.abs(top) <= 2, `top=${top}`);
    check("mobile: no console errors", errors.length === 0, errors.join(" | "));
    await ctx.close();
  }

  // ---------------- Tablet ----------------
  {
    const { ctx, page, errors } = await newPage(browser, { viewport: { width: 834, height: 1112 } });
    await page.goto(base, { waitUntil: "load" });
    await waitPreloaderGone(page);
    const info = await page.evaluate(() => ({
      pinSpacers: document.querySelectorAll(".pin-spacer").length,
      trackMode: document.querySelector(".h-track")?.dataset.mode ?? "vertical",
      overflowX: document.documentElement.scrollWidth - window.innerWidth,
    }));
    check("tablet: only the hero pins, work vertical", info.pinSpacers === 1 && info.trackMode === "vertical", JSON.stringify(info));
    check("tablet: no horizontal overflow", info.overflowX <= 0);
    const y = await page.evaluate(() => document.getElementById("work").getBoundingClientRect().top + scrollY);
    await scrollToY(page, y + 40);
    await wait(1000);
    await page.screenshot({ path: `${out}/tablet-work.png` });
    check("tablet: no console errors", errors.length === 0, errors.join(" | "));
    await ctx.close();
  }

  // ---------------- Reduced motion ----------------
  {
    const { ctx, page, errors } = await newPage(browser, { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    const t0 = Date.now();
    await page.goto(base, { waitUntil: "load" });
    await waitPreloaderGone(page);
    const elapsed = Date.now() - t0;
    const info = await page.evaluate(() => ({
      lenis: document.documentElement.classList.contains("lenis"),
      pinSpacers: document.querySelectorAll(".pin-spacer").length,
      trackMode: document.querySelector(".h-track")?.dataset.mode ?? "vertical",
      charOpacity: getComputedStyle(document.querySelector('[data-hero="line"]')).opacity,
      charTransform: getComputedStyle(document.querySelector('[data-hero="line"]')).transform,
      fillClip: getComputedStyle(document.querySelector('[data-identity="fill"]')).clipPath,
      hidden: [...document.querySelectorAll("main *")].filter((el) => {
        const cs = getComputedStyle(el);
        return (cs.visibility === "hidden" || cs.opacity === "0") && el.textContent.trim();
      }).length,
    }));
    check("reduced: preloader is brief", elapsed < 2500, `${elapsed}ms`);
    check("reduced: native scroll (no Lenis)", !info.lenis);
    check("reduced: no pinning, no horizontal hijack", info.pinSpacers === 0 && info.trackMode === "vertical");
    check("reduced: all text content visible", info.hidden === 0 && info.charOpacity === "1" && info.fillClip === "none", JSON.stringify(info));
    await page.screenshot({ path: `${out}/reduced-arrival.png` });
    const y = await page.evaluate(() => document.getElementById("identity").getBoundingClientRect().top + scrollY);
    await scrollToY(page, y);
    await page.screenshot({ path: `${out}/reduced-identity.png` });
    check("reduced: no console errors", errors.length === 0, errors.join(" | "));
    await ctx.close();
  }

  await browser.close();

  // ---------------- No WebGL ----------------
  {
    const noGl = await chromium.launch({ args: ["--disable-webgl", "--disable-webgl2", "--disable-3d-apis"] });
    const { page, errors } = await newPage(noGl, { viewport: { width: 1440, height: 900 } });
    await page.goto(base, { waitUntil: "load" });
    await waitPreloaderGone(page);
    await wait(2500);
    const info = await page.evaluate(() => ({
      canvas: !!document.querySelector("canvas"),
      mode: document.querySelector("[data-scene-mode]")?.dataset.sceneMode,
    }));
    await page.screenshot({ path: `${out}/nowebgl-arrival.png` });
    check("no-WebGL: static fallback, no canvas", !info.canvas && info.mode === "fallback", JSON.stringify(info));
    check("no-WebGL: no console errors", errors.length === 0, errors.join(" | "));
    await noGl.close();
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
})();
