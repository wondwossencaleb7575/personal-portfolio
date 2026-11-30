// Phase 4 (interactions & polish) checks. Usage: node tests/phase4.e2e.mjs <baseUrl> <screenshotDir>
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
const relevant = (text) => !/GL Driver Message|GPU stall|KHR_parallel_shader_compile/.test(text);

async function open(browser, options = {}, path = "/") {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const errors = [];
  page.on("console", (m) => m.type() === "error" && relevant(m.text()) && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(base + path, { waitUntil: "load" });
  await page.waitForFunction(() => !document.querySelector(".preloader"), null, { timeout: 15000 });
  await wait(1200);
  return { context, page, errors };
}
const topOf = (page, selector) => page.evaluate((s) => document.querySelector(s).getBoundingClientRect().top + scrollY, selector);
const scrollTo = async (page, y, settle = 1400) => {
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(y));
  await wait(settle);
};
const cursorState = (page) =>
  page.evaluate(() => {
    const c = document.querySelector(".cursor");
    return { state: c.dataset.state, label: c.textContent, opacity: Number(getComputedStyle(c).opacity), pe: getComputedStyle(c).pointerEvents };
  });

(async () => {
  const browser = await chromium.launch();

  // ---------------- Desktop (mouse) ----------------
  {
    const { context, page, errors } = await open(browser, { viewport: { width: 1440, height: 900 } }, "/?debug3d&webgl=force");
    await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: base });
    const vh = 900;

    // Cursor
    await page.mouse.move(700, 450);
    await page.mouse.move(720, 460, { steps: 4 });
    await wait(500);
    const c0 = await cursorState(page);
    const systemCursor = await page.evaluate(() => getComputedStyle(document.body).cursor);
    check("cursor: companion ring active, never intercepts input", c0.opacity > 0.9 && c0.pe === "none", JSON.stringify(c0));
    check("cursor: system cursor is never hidden", systemCursor !== "none", systemCursor);
    const pointer = await page.evaluate(() => ({ ...window.__heroPointer }));
    check("hero: fine pointer feeds the 3D rig (lean + light sweep)", pointer.active, JSON.stringify(pointer));

    const brand = await page.locator("header a[href='#arrival']").boundingBox();
    await page.mouse.move(brand.x + 10, brand.y + brand.height / 2, { steps: 4 });
    await wait(400);
    check("cursor: grows over links", (await cursorState(page)).state === "link");

    // Menu: summaries, preview index, cinematic cut
    const toggle = await page.locator("[aria-controls='site-menu']").boundingBox();
    await page.mouse.click(toggle.x + toggle.width / 2, toggle.y + toggle.height / 2);
    await wait(1400);
    const menu = await page.evaluate(() => ({
      summaries: [...document.querySelectorAll("#site-menu [data-menu='item']")].map((a) => a.textContent).filter((t) => /—|Selected|Grade 9/.test(t)).length,
      here: document.querySelector("#site-menu [aria-current='location']")?.textContent,
    }));
    check("menu: chapters carry summaries and a 'you are here' marker", menu.summaries >= 3 && /You are here/.test(menu.here || ""), JSON.stringify(menu));
    await page.hover("#site-menu a[href='#vision']");
    await wait(300);
    const preview = await page.evaluate(() => document.querySelector("#site-menu span.text-outline")?.textContent);
    check("menu: index preview follows the hovered chapter", preview === "06", `preview=${preview}`);
    await page.click("#site-menu a[href='#work']");
    await wait(120);
    const midCut = await page.evaluate(() => ({ y: scrollY, target: document.getElementById("work").getBoundingClientRect().top + scrollY }));
    await wait(1500);
    const afterCut = await page.evaluate(() => ({
      top: Math.round(document.getElementById("work").getBoundingClientRect().top),
      hash: location.hash,
      focus: document.activeElement?.id,
      menu: getComputedStyle(document.getElementById("site-menu")).visibility,
    }));
    check("menu: cuts straight to the chapter behind the curtain (no long scroll)", Math.abs(midCut.y - midCut.target) < 4, JSON.stringify(midCut));
    check("menu: lands on chapter top, hash + focus updated, curtain gone", Math.abs(afterCut.top) <= 2 && afterCut.hash === "#work" && afterCut.focus === "work" && afterCut.menu === "hidden", JSON.stringify(afterCut));

    // Chapter rail
    await scrollTo(page, (await topOf(page, "#journey")) + vh * 0.6);
    const rail = await page.evaluate(() => {
      const links = [...document.querySelectorAll("nav[aria-label='Chapter progress'] a")];
      const fill = (i) => new DOMMatrix(getComputedStyle(links[i].querySelector("span[aria-hidden] span")).transform).d;
      return { count: links.length, current: links.find((a) => a.getAttribute("aria-current"))?.getAttribute("href"), arrival: fill(0), journey: fill(2), work: fill(3) };
    });
    check("rail: 8 chapter links, current marked", rail.count === 8 && rail.current === "#journey", JSON.stringify(rail));
    check("rail: per-chapter progress (done / partial / not started)", rail.arrival > 0.99 && rail.journey > 0.05 && rail.journey < 0.95 && rail.work < 0.01, JSON.stringify(rail));
    await page.click("nav[aria-label='Chapter progress'] a[href='#arsenal']");
    await wait(3000);
    const railNav = await page.evaluate(() => Math.round(document.getElementById("arsenal").getBoundingClientRect().top));
    check("rail: segments navigate", Math.abs(railNav) <= 2, `top=${railNav}`);
    const ambient = await page.evaluate(() => document.querySelector(".ambient").dataset.ambient);
    check("ambient light follows the active chapter", ambient === "arsenal", ambient);

    // Project interactions
    const work = await page.evaluate(() => {
      const s = document.querySelector("#work .pin-spacer");
      return { top: s.getBoundingClientRect().top + scrollY, height: s.offsetHeight };
    });
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(work.top + (work.height - vh) * 0.45));
    await wait(2200);
    const cover = page.locator("#project-hums-website button[data-cursor='View']");
    const box = await cover.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 5 });
    await wait(400);
    const overCover = await cursorState(page);
    check("cursor: 'View' label over project covers", overCover.state === "label" && overCover.label === "View", JSON.stringify(overCover));
    await wait(1900);
    const cycled = await page.evaluate(() => [...document.querySelectorAll("#project-hums-website [aria-pressed]")].findIndex((b) => b.getAttribute("aria-pressed") === "true"));
    check("project: hovering previews the real screenshots", cycled > 0, `active image index=${cycled}`);
    await page.screenshot({ path: `${out}/p4-work-hover.png` });
    await page.click("#project-hums-website [aria-label='Show image 4 of 4']");
    await wait(300);
    const picked = await page.evaluate(() => document.querySelector("#project-hums-website [aria-label='Show image 4 of 4']").getAttribute("aria-pressed"));
    check("project: dots pick an image (touch/keyboard equivalent)", picked === "true");
    const yBefore = await page.evaluate(() => scrollY);
    await cover.click();
    await wait(900);
    const opened = await page.evaluate(() => ({ open: document.querySelector("#project-hums-website dialog").open, cursorHidden: Number(getComputedStyle(document.querySelector(".cursor")).opacity) < 0.1 }));
    check("project: the cover opens the details", opened.open, JSON.stringify(opened));
    await page.mouse.move(700, 300);
    await wait(500);
    check("cursor: hidden over the open dialog", Number((await cursorState(page)).opacity) < 0.1);
    await page.keyboard.press("Escape");
    await wait(700);
    const closed = await page.evaluate(() => ({ focus: document.activeElement?.dataset.cursor, y: scrollY }));
    check("project: Escape returns focus to the cover and keeps the position", closed.focus === "View" && Math.abs(closed.y - yBefore) < 4, JSON.stringify({ ...closed, yBefore }));

    // Keyboard: cover is reachable and opens with Enter
    await page.locator("#project-exam-portal button[data-cursor='View']").focus();
    await page.keyboard.press("Enter");
    await wait(800);
    const keyOpen = await page.evaluate(() => document.querySelector("#project-exam-portal dialog").open);
    await page.keyboard.press("Escape");
    await wait(500);
    check("project: keyboard Enter on the cover opens details", keyOpen);

    // Typography
    await scrollTo(page, (await topOf(page, "#vision")) - 200, 2200);
    const split = await page.evaluate(() => {
      const h = document.getElementById("vision-heading");
      return { label: h.getAttribute("aria-label"), chars: h.querySelectorAll("div, span").length };
    });
    check("type: Eagle Labs wordmark split into masked characters, label kept", /Eagle\s*Labs/i.test(split.label || "") && split.chars > 8, JSON.stringify(split));
    const quoteTop = await page.evaluate(() => document.querySelector("#identity blockquote").getBoundingClientRect().top + scrollY);
    await scrollTo(page, quoteTop - vh * 0.9, 900);
    const early = await page.evaluate(() => Number(getComputedStyle(document.querySelector("#identity blockquote p div:last-of-type")).opacity));
    await scrollTo(page, quoteTop - vh * 0.2, 900);
    const later = await page.evaluate(() => Number(getComputedStyle(document.querySelector("#identity blockquote p div:last-of-type")).opacity));
    check("type: intro reads in as it scrolls (word highlight, AA-safe minimum)", early >= 0.55 && early < 0.8 && later > early, `${early.toFixed(2)} → ${later.toFixed(2)}`);

    // Contact
    await scrollTo(page, 1e7, 1500);
    const ring = await page.evaluate(() => Number(document.querySelector("#connection a[href='#arrival'] circle:last-child").getAttribute("stroke-dashoffset")));
    check("contact: return ring shows story progress", ring < 1, `dashoffset=${ring.toFixed(2)}`);
    await page.click("#connection button:has-text('Copy email')");
    await wait(300);
    const copy = await page.evaluate(async () => ({
      label: document.querySelector("#connection button[data-cursor]")?.textContent,
      status: document.querySelector("#connection [role='status']")?.textContent,
      clip: await navigator.clipboard.readText(),
    }));
    check("contact: copy email with visible + announced feedback", copy.clip === "eaglelabs7575@gmail.com" && /Copied/.test(copy.label) && /copied/i.test(copy.status), JSON.stringify(copy));
    const links = await page.evaluate(() => ["github.com/wondwossencaleb7575", "linkedin.com/in/caleb-wondwossen-a41515443"].every((h) => document.querySelector(`#connection a[href*='${h}']`)));
    check("contact: GitHub and LinkedIn present", links);

    // Scroll restoration on reload
    await scrollTo(page, (await topOf(page, "#beyond")) + 300, 1200);
    const savedY = await page.evaluate(() => scrollY);
    await page.reload({ waitUntil: "load" });
    await page.waitForFunction(() => !document.querySelector(".preloader"), null, { timeout: 15000 });
    await wait(1200);
    const restored = await page.evaluate(() => ({ y: scrollY, chapter: document.querySelector(".ambient").dataset.ambient }));
    check("scroll: reload restores the position (with pins laid out)", Math.abs(restored.y - savedY) < 6 && restored.chapter === "beyond", JSON.stringify({ savedY, ...restored }));
    check("desktop: no console errors", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  // ---------------- Phone (touch) ----------------
  {
    const { context, page, errors } = await open(browser, { ...devices["iPhone 13"] });
    const info = await page.evaluate(() => ({
      cursor: document.documentElement.dataset.cursorEnabled ?? "off",
      cursorVisible: Number(getComputedStyle(document.querySelector(".cursor")).opacity),
      rail: getComputedStyle(document.querySelector("nav[aria-label='Chapter progress']")).display,
      marker: document.querySelector("header p.label")?.textContent,
      overflow: document.documentElement.scrollWidth - innerWidth,
    }));
    check("phone: no custom cursor, no rail, compact chapter marker, no overflow", info.cursor === "off" && info.cursorVisible === 0 && info.rail === "none" && /01/.test(info.marker) && info.overflow <= 0, JSON.stringify(info));
    const dot = page.locator("#project-bethel-bot [aria-label='Show image 3 of 3']");
    await dot.scrollIntoViewIfNeeded();
    await wait(800);
    await dot.tap();
    await wait(400);
    check("phone: gallery dots work by touch", (await dot.getAttribute("aria-pressed")) === "true");
    await page.locator("#project-bethel-bot button[data-cursor='View']").tap();
    await wait(900);
    const opened = await page.evaluate(() => document.querySelector("#project-bethel-bot dialog").open);
    await page.locator("#project-bethel-bot dialog button", { hasText: "Close" }).tap();
    await wait(500);
    check("phone: tapping a cover opens its details", opened);
    await page.locator("[aria-controls='site-menu']").tap();
    await wait(1300);
    await page.locator("#site-menu a[href='#vision']").tap();
    await wait(1500);
    const top = await page.evaluate(() => Math.round(document.getElementById("vision").getBoundingClientRect().top));
    check("phone: menu cut-navigation works", Math.abs(top) <= 2, `top=${top}`);
    await page.screenshot({ path: `${out}/p4-phone.png` });
    check("phone: no console errors", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  // ---------------- Tablet (touch) ----------------
  {
    const { context, page, errors } = await open(browser, { ...devices["iPad (gen 7)"] });
    const info = await page.evaluate(() => ({
      cursor: document.documentElement.dataset.cursorEnabled ?? "off",
      rail: getComputedStyle(document.querySelector("nav[aria-label='Chapter progress']")).display,
      pins: document.querySelectorAll(".pin-spacer").length,
      overflow: document.documentElement.scrollWidth - innerWidth,
    }));
    check("tablet: touch → no cursor; reduced complexity (1 pin, no rail); no overflow", info.cursor === "off" && info.rail === "none" && info.pins === 1 && info.overflow <= 0, JSON.stringify(info));
    check("tablet: no console errors", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  // ---------------- Reduced motion ----------------
  {
    const { context, page, errors } = await open(browser, { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    await page.mouse.move(700, 450, { steps: 3 });
    await wait(400);
    const info = await page.evaluate(() => ({
      cursor: document.documentElement.dataset.cursorEnabled ?? "off",
      split: document.getElementById("vision-heading").getAttribute("aria-label"),
    }));
    check("reduced: no custom cursor, no text splitting", info.cursor === "off" && info.split === null, JSON.stringify(info));
    const work = await topOf(page, "#work");
    await scrollTo(page, work + 400, 600);
    const cover = page.locator("#project-hums-website button[data-cursor='View']");
    await cover.hover();
    await wait(2200);
    const auto = await page.evaluate(() => document.querySelector("#project-hums-website [aria-pressed='true']")?.getAttribute("aria-label"));
    check("reduced: no auto-cycling previews on hover", auto === "Show image 1 of 4", auto);
    check("reduced: no console errors", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
})();
