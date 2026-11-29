// Dev-mode (StrictMode) lifecycle checks. Usage: node tests/lifecycle.e2e.mjs <devServerUrl>
import { createRequire } from "node:module";

// CommonJS resolution so a project-local OR globally installed Playwright (NODE_PATH) works.
const load = createRequire(import.meta.url);
const { chromium } = load("playwright");
const base = process.argv[2];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const msgs = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && msgs.push(`${m.type()}: ${m.text()}`));
  page.on("pageerror", (e) => msgs.push("pageerror: " + e));
  await page.goto(base, { waitUntil: "load", timeout: 120000 });
  await page.waitForFunction(() => !document.querySelector(".preloader"), null, { timeout: 30000 });
  await wait(1500);
  const state = () =>
    page.evaluate(() => ({
      pins: document.querySelectorAll(".pin-spacer").length,
      lenisRoots: document.querySelectorAll("html.lenis").length,
      track: document.querySelector(".h-track").dataset.mode ?? "vertical",
      height: document.documentElement.scrollHeight,
    }));
  const a = await state();
  console.log("desktop (StrictMode double-mount):", JSON.stringify(a));
  await page.setViewportSize({ width: 390, height: 844 });
  await wait(1500);
  const b = await state();
  console.log("after resize to mobile:", JSON.stringify(b));
  await page.setViewportSize({ width: 1440, height: 900 });
  await wait(1500);
  const c = await state();
  console.log("after resize back to desktop:", JSON.stringify(c));
  const ok = a.pins === 3 && b.pins === 0 && c.pins === 3 && c.track === "horizontal" && Math.abs(a.height - c.height) < 4;
  console.log(ok ? "PASS lifecycle" : "FAIL lifecycle");
  console.log("console warnings/errors:", msgs.length ? msgs.join("\n") : "none");
  await browser.close();
})();
