// axe-core WCAG 2.2 AA audit across states. Usage: node tests/a11y.axe.mjs <baseUrl>
// Needs Playwright and axe-core (not project dependencies): npm i -D playwright axe-core
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const load = createRequire(import.meta.url);
const { chromium, devices } = load("playwright");
const url = (process.argv[2] || "http://localhost:3000").replace(/\/?$/, "/");
const axeSrc = readFileSync(load.resolve(process.env.AXE_PATH || "axe-core/axe.min.js"), "utf8");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
async function audit(page, label, include) {
  await page.addScriptTag({ content: axeSrc });
  const res = await page.evaluate(async ({ TAGS, include }) => {
    const r = await window.axe.run(include ? { include: [include] } : document, { runOnly: { type: "tag", values: TAGS } });
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, sample: v.nodes.slice(0, 3).map((n) => n.target.join(" ") + " :: " + (n.failureSummary || "").split("\n")[1]) }));
  }, { TAGS, include });
  console.log(`\n## ${label}: ${res.length ? res.length + " rule(s) violated" : "no violations"}`);
  for (const v of res) console.log(` - [${v.impact}] ${v.id} ×${v.n}\n     ${v.sample.join("\n     ")}`);
  return res.length;
}
(async () => {
  const b = await chromium.launch();
  let total = 0;
  const open = async (opts, q = "") => {
    const ctx = await b.newContext(opts); const p = await ctx.newPage();
    await p.goto(url + q); await p.waitForFunction(() => !document.querySelector(".preloader"), null, { timeout: 15000 }); await wait(1500);
    // Let every once-only reveal finish so content is in its final state.
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 700) { await p.evaluate((y) => window.scrollTo(0, y), y); await wait(120); }
    await p.evaluate(() => window.scrollTo(0, 0)); await wait(1500);
    return { ctx, p };
  };
  let { ctx, p } = await open({ viewport: { width: 1440, height: 900 } }, "?webgl=force");
  total += await audit(p, "Desktop, full page");
  await p.click("[aria-controls='site-menu']"); await wait(1400);
  total += await audit(p, "Desktop, menu open", "#site-menu");
  await p.keyboard.press("Escape"); await wait(800);
  await p.evaluate(() => document.getElementById("project-exam-portal").scrollIntoView()); await wait(1500);
  await p.locator("#project-exam-portal button[data-cursor='Open']").click(); await wait(900);
  total += await audit(p, "Desktop, project dialog open", "#project-exam-portal dialog");
  await ctx.close();
  ({ ctx, p } = await open({ ...devices["iPhone 13"] }));
  total += await audit(p, "Phone, full page");
  await ctx.close();
  ({ ctx, p } = await open({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" }));
  total += await audit(p, "Reduced motion, full page");
  await ctx.close();
  await b.close();
  const nogl = await chromium.launch({ args: ["--disable-webgl", "--disable-3d-apis"] });
  const c2 = await nogl.newContext({ viewport: { width: 1440, height: 900 } }); const p2 = await c2.newPage();
  await p2.goto(url); await p2.waitForFunction(() => !document.querySelector(".preloader"), null, { timeout: 15000 }); await wait(2000);
  total += await audit(p2, "No WebGL, hero");
  await nogl.close();
  console.log(`\nTOTAL rule violations across states: ${total}`);
  process.exit(total ? 1 : 0);
})();
