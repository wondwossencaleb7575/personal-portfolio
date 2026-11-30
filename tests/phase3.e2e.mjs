// Phase 3 (story & experience) checks. Usage: node tests/phase3.e2e.mjs <baseUrl> <screenshotDir>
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
const scrollTo = async (page, y, settle = 1500) => {
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(y));
  await wait(settle);
};
const common = async (page) =>
  page.evaluate(() => ({
    pins: document.querySelectorAll(".pin-spacer").length,
    overflow: document.documentElement.scrollWidth - innerWidth,
    headings: ["arrival", "identity", "journey", "work", "arsenal", "vision", "beyond", "connection"].every((id) =>
      document.getElementById(`${id}-heading`),
    ),
    placeholders: document.querySelectorAll("[data-placeholder]").length,
    lenisRoots: document.querySelectorAll("html.lenis").length,
  }));

(async () => {
  const browser = await chromium.launch();

  // ---------------- Desktop ----------------
  {
    const { context, page, errors } = await open(browser, { viewport: { width: 1440, height: 900 } });
    const vh = 900;
    const info = await common(page);
    check("desktop: all 8 chapters have their heading", info.headings);
    check("desktop: 3 pins (hero, identity, work), one Lenis", info.pins === 3 && info.lenisRoots === 1, JSON.stringify(info));
    // Public launch: SHOW_PLACEHOLDERS is false — no internal "+ Add" chips; pending items read honestly.
    const pending = await page.evaluate(() => ({
      chips: document.querySelectorAll("[data-placeholder]").length,
      academyShot: !!document.querySelector("#project-academy img[src*='academy']"),
      client: document.querySelector("#project-language-school-learning-system")?.textContent.includes("Screenshots coming soon"),
      clientGeneric: /for a language school,/.test(document.querySelector("#project-language-school-learning-system")?.textContent ?? ""),
      emptyWords: [...document.querySelectorAll("#beyond .label")].some((l) => l.textContent === "In his words"),
    }));
    check(
      "content: no '+ Add' chips publicly; Academy shows its real screenshot; client project says 'Screenshots coming soon' and names the client generically until approved; no empty sections",
      pending.chips === 0 && pending.academyShot && pending.client && pending.clientGeneric && !pending.emptyWords,
      JSON.stringify(pending),
    );
    // Regression: milestone titles must end visible after their entrance (a CSS opacity transition once froze them at 0).
    const titles = await page.evaluate(async () => {
      const list = document.querySelector('[data-journey="list"]');
      const top = list.getBoundingClientRect().top + scrollY - 600;
      for (let y = top; y < top + list.offsetHeight + 900; y += 150) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      await new Promise((r) => setTimeout(r, 2500));
      return [...document.querySelectorAll('[data-journey="step"] h3')].map((h) => Number(getComputedStyle(h).opacity));
    });
    check("journey: every milestone title visible after its entrance (incl. the planned step)", titles.length === 5 && titles.every((o) => o >= 0.5), JSON.stringify(titles));
    const portrait = await page.evaluate(() => {
      const img = document.querySelector('[data-identity="portrait"] img');
      return img ? { alt: img.alt, src: img.currentSrc.includes("caleb-wondwossen") } : null;
    });
    check("identity: Caleb's supplied portrait is used", portrait && portrait.src && /Caleb Wondwossen/.test(portrait.alt), JSON.stringify(portrait));
    check("desktop: no horizontal overflow", info.overflow <= 0);

    // Hero → Identity hand-off: the 3D backdrop recedes as Identity rises.
    const identityTop = await topOf(page, "#identity");
    await scrollTo(page, identityTop - vh * 0.3);
    const sceneOpacity = await page.evaluate(() => Number(getComputedStyle(document.querySelector('[data-hero="scene"]')).opacity));
    check("hand-off: hero scene fades as Identity arrives", sceneOpacity < 0.6, `opacity=${sceneOpacity.toFixed(2)}`);

    // Identity: pinned stage, headline fills.
    await scrollTo(page, identityTop + vh * 0.8);
    const id = await page.evaluate(() => ({
      top: Math.round(document.querySelector('[data-identity="stage"]').getBoundingClientRect().top),
      clips: [...document.querySelectorAll('[data-identity="fill"]')].map((f) => getComputedStyle(f).clipPath),
    }));
    check("identity: stage pinned while headline fills", Math.abs(id.top) <= 2 && id.clips.some((c) => c.includes("inset")), JSON.stringify(id));

    // Journey: sticky counter mirrors the milestone being read.
    const steps = await page.evaluate(() => [...document.querySelectorAll('[data-journey="step"]')].map((s) => s.getBoundingClientRect().top + scrollY));
    await scrollTo(page, steps[3] - vh * 0.4);
    const journey = await page.evaluate(() => ({
      count: document.querySelector('[data-journey="count"]').textContent,
      title: document.querySelector('[data-journey="title"]').textContent,
      sticky: Math.round(document.querySelector('[data-journey="count"]').getBoundingClientRect().top),
    }));
    check("journey: sticky counter follows the milestones", journey.count === "04" && journey.title === "Eagle Labs Academy" && journey.sticky > 0 && journey.sticky < vh, JSON.stringify(journey));
    await page.screenshot({ path: `${out}/p3-journey.png` });
    // A long jump straight into the last milestone (no intermediate frames) still updates the marker.
    await scrollTo(page, 0, 800);
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(steps[3] - vh * 0.3));
    await wait(1200);
    const jumped = await page.evaluate(() => document.querySelector('[data-journey="count"]').textContent);
    check("journey: marker correct after a long jump", jumped === "04", `count=${jumped}`);

    // Work: counter, image reveal, real screenshots load.
    const work = await page.evaluate(() => {
      const s = document.querySelector("#work .pin-spacer");
      return { top: s.getBoundingClientRect().top + scrollY, height: s.offsetHeight };
    });
    await scrollTo(page, work.top + (work.height - vh) * 0.5, 2000);
    const showcase = await page.evaluate(() => ({
      counter: document.querySelector("[data-counter-index]")?.textContent,
      title: document.querySelector("[data-counter-title]")?.textContent,
      loaded: [...document.querySelectorAll("#work img")].filter((img) => img.complete && img.naturalWidth > 0 && img.getBoundingClientRect().right > 0 && img.getBoundingClientRect().left < innerWidth).length,
    }));
    check("work: live counter tracks the centred project", showcase.counter && showcase.counter !== "01", JSON.stringify(showcase));
    check("work: on-screen screenshots load", showcase.loaded >= 1, `loaded=${showcase.loaded}`);
    await page.screenshot({ path: `${out}/p3-work.png` });

    // Project details dialog: open, focus inside, Escape closes, focus returns, scrolling resumes.
    await scrollTo(page, work.top + 10, 1500);
    const trigger = page.locator("#project-exam-portal button[data-cursor='Open']");
    await trigger.focus();
    await page.keyboard.press("Enter");
    await wait(900);
    const dialog = await page.evaluate(() => {
      const d = document.querySelector("#project-exam-portal dialog");
      return {
        open: d?.open,
        focusInside: d?.contains(document.activeElement),
        lenisStopped: document.documentElement.classList.contains("lenis-stopped"),
        images: d?.querySelectorAll("img").length,
        title: d?.querySelector("[id]")?.textContent,
      };
    });
    await page.screenshot({ path: `${out}/p3-dialog.png` });
    check("details: dialog opens with focus inside, page scroll paused", dialog.open && dialog.focusInside && dialog.lenisStopped, JSON.stringify(dialog));
    const repo = await page.evaluate(() => document.querySelector("#project-exam-portal dialog a[href*='github.com']")?.getAttribute("href"));
    check("details: public repository linked", repo === "https://github.com/wondwossencaleb7575/Exam-portal", repo);
    await page.keyboard.press("Escape");
    await wait(600);
    const closed = await page.evaluate(() => ({
      open: document.querySelector("#project-exam-portal dialog")?.open,
      focusOnTrigger: document.activeElement?.getAttribute("aria-haspopup") === "dialog",
      lenisStopped: document.documentElement.classList.contains("lenis-stopped"),
    }));
    check("details: Escape closes, focus returns, scrolling resumes", !closed.open && closed.focusOnTrigger && !closed.lenisStopped, JSON.stringify(closed));

    // Cross-chapter links into the horizontal track land on the project.
    await scrollTo(page, steps[3] - vh * 0.3, 1200);
    await page.click("[data-journey='step'] a[href='#project-academy']");
    await wait(3200);
    const landed = await page.evaluate(() => {
      const r = document.getElementById("project-academy").getBoundingClientRect();
      return { left: Math.round(r.left), right: Math.round(r.right), focus: document.activeElement?.id };
    });
    check("links: Journey → Academy lands on its panel inside the track", landed.left >= 0 && landed.right <= 1440 && landed.focus === "project-academy", JSON.stringify(landed));

    // Arsenal evidence matrix.
    const arsenal = await page.evaluate(() => ({
      table: getComputedStyle(document.querySelector("#arsenal table")).display,
      rows: document.querySelectorAll("#arsenal tbody tr").length,
      marks: document.querySelectorAll("#arsenal tbody .sr-only").length,
    }));
    check("arsenal: evidence matrix shown (9 capabilities, no ratings)", arsenal.table === "table" && arsenal.rows === 9, JSON.stringify(arsenal));

    // Vision tone shift.
    await scrollTo(page, (await topOf(page, "#vision")) + vh * 0.9, 1500);
    const tone = await page.evaluate(() => Number(getComputedStyle(document.querySelector('[data-vision="tone"]')).opacity));
    check("vision: page deepens to navy mid-chapter", tone > 0.9, `opacity=${tone}`);

    // Connection.
    const connection = await page.evaluate(() =>
      [...document.querySelectorAll("#connection a[href]")].map((a) => ({ href: a.getAttribute("href"), icon: !!a.querySelector("svg") })),
    );
    const expected = [
      "mailto:eaglelabs7575@gmail.com",
      "https://github.com/wondwossencaleb7575",
      "https://www.linkedin.com/in/caleb-wondwossen-a41515443/",
      "https://t.me/yahweh_calu",
      "https://www.instagram.com/yahweh_calu",
      "https://www.tiktok.com/@yahweh_calu",
    ];
    check(
      "connection: all six confirmed channels, each with its icon",
      expected.every((href) => connection.some((c) => c.href === href && c.icon)),
      JSON.stringify(connection.map((c) => c.href)),
    );
    await scrollTo(page, 1e7, 1200);
    await page.click("#connection a[href='#arrival']");
    await wait(3500);
    const back = await page.evaluate(() => ({ y: Math.round(scrollY), focus: document.activeElement?.id }));
    check("connection: return to the origin scrolls to the top", back.y <= 2 && back.focus === "arrival", JSON.stringify(back));
    check("desktop: no console errors", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  // ---------------- Tablet ----------------
  {
    const { context, page, errors } = await open(browser, { viewport: { width: 834, height: 1112 } });
    const info = await common(page);
    const track = await page.evaluate(() => document.querySelector(".h-track").dataset.mode ?? "vertical");
    check("tablet: only the hero pins; projects stack; no overflow", info.pins === 1 && track === "vertical" && info.overflow <= 0, JSON.stringify({ ...info, track }));
    check("tablet: no console errors", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  // ---------------- Mobile ----------------
  {
    const { context, page, errors } = await open(browser, { ...devices["iPhone 13"] });
    const info = await common(page);
    check("mobile: natural scrolling (no pins), no overflow", info.pins === 0 && info.overflow <= 0, JSON.stringify(info));
    const lists = await page.evaluate(() => ({
      table: getComputedStyle(document.querySelector("#arsenal table")).display,
      list: getComputedStyle(document.querySelector("#arsenal ul.md\\:hidden")).display,
      counter: getComputedStyle(document.querySelector('[data-journey="count"]').closest("[aria-hidden]")).display,
    }));
    check("mobile: matrix becomes a list; sticky counter hidden", lists.table === "none" && lists.list !== "none" && lists.counter === "none", JSON.stringify(lists));
    const trigger = page.locator("#project-bethel-bot button[data-cursor='Open']");
    await trigger.scrollIntoViewIfNeeded();
    await wait(800);
    await trigger.tap();
    await wait(900);
    const dialog = await page.evaluate(() => {
      const d = document.querySelector("#project-bethel-bot dialog");
      const r = d.getBoundingClientRect();
      return { open: d.open, width: Math.round(r.width), vw: innerWidth };
    });
    await page.screenshot({ path: `${out}/p3-mobile-dialog.png` });
    check("mobile: project details open full-width", dialog.open && dialog.width <= dialog.vw, JSON.stringify(dialog));
    await page.locator("#project-bethel-bot dialog button", { hasText: "Close" }).tap();
    await wait(500);
    check("mobile: no console errors", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  // ---------------- Reduced motion ----------------
  {
    const { context, page, errors } = await open(browser, { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    const info = await common(page);
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll("main *")].filter((el) => {
        const cs = getComputedStyle(el);
        return (cs.visibility === "hidden" || cs.opacity === "0") && el.children.length === 0 && el.textContent.trim();
      }).length,
    );
    check("reduced: no pins, all text visible", info.pins === 0 && hidden === 0, `pins=${info.pins} hiddenText=${hidden}`);
    const steps = await page.evaluate(() => [...document.querySelectorAll('[data-journey="step"]')].map((s) => s.getBoundingClientRect().top + scrollY));
    await scrollTo(page, steps[2] - 400, 600);
    const count = await page.evaluate(() => document.querySelector('[data-journey="count"]').textContent);
    check("reduced: journey marker still tracks reading position", count === "03", `count=${count}`);
    check("reduced: no console errors", errors.length === 0, errors.join(" | "));
    await context.close();
  }

  await browser.close();
  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  process.exit(failed.length ? 1 : 0);
})();
