// Phase 5 (production readiness) checks. Usage: node tests/phase5.e2e.mjs <baseUrl>
// Run against `npm run build && npm start` (security headers are production-only).
import { createRequire } from "node:module";

const load = createRequire(import.meta.url);
const { chromium } = load("playwright");

const base = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok: !!ok });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  // ---------- HTTP-level checks ----------
  const res = await fetch(`${base}/`);
  const html = await res.text();
  const h = (k) => res.headers.get(k) || "";
  check("headers: CSP present, no unsafe-eval, frame-ancestors none", /default-src 'self'/.test(h("content-security-policy")) && !/unsafe-eval/.test(h("content-security-policy")) && /frame-ancestors 'none'/.test(h("content-security-policy")));
  check(
    "headers: nosniff, DENY, referrer, permissions, COOP, HSTS; no X-Powered-By",
    h("x-content-type-options") === "nosniff" && h("x-frame-options") === "DENY" && h("referrer-policy") && h("permissions-policy").includes("camera=()") && h("cross-origin-opener-policy") === "same-origin" && h("strict-transport-security") && !h("x-powered-by"),
  );

  const meta = (re) => (html.match(re) || [])[1];
  check("meta: title", meta(/<title>([^<]*)<\/title>/) === "Caleb Wondwossen | Developer, Founder &amp; Creative Technologist");
  check("meta: description", /Explore the work, projects, and vision of Caleb Wondwossen/.test(meta(/<meta name="description" content="([^"]*)"/) || ""));
  for (const prop of ["og:title", "og:description", "og:image", "og:image:alt", "og:type"]) check(`meta: ${prop}`, html.includes(`property="${prop}"`));
  for (const name of ["twitter:card", "twitter:image"]) check(`meta: ${name}`, html.includes(`name="${name}"`));
  check("meta: theme-color + manifest", html.includes('name="theme-color"') && html.includes('rel="manifest"'));

  const assets = [
    ["/favicon.ico", "image/x-icon"],
    ["/icon.svg", "image/svg+xml"],
    ["/apple-icon.png", "image/png"],
    ["/opengraph-image.jpg", "image/jpeg"],
    ["/manifest.webmanifest", "application/manifest+json"],
    ["/robots.txt", "text/plain"],
    ["/sitemap.xml", "application/xml"],
  ];
  for (const [path, type] of assets) {
    const r = await fetch(base + path);
    check(`asset: ${path} (${type})`, r.ok && (r.headers.get("content-type") || "").startsWith(type), `${r.status} ${r.headers.get("content-type")}`);
  }
  const robots = await (await fetch(`${base}/robots.txt`)).text();
  check("robots: allows crawling", /User-Agent: \*/i.test(robots) && /Allow: \//.test(robots) && !/Disallow: \/\s*$/m.test(robots));
  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
  check("sitemap: valid urlset (entries only once SITE_URL is set)", /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/.test(sitemap));

  const ldRaw = meta(/<script type="application\/ld\+json">([^<]*)<\/script>/);
  let ld = null;
  try {
    ld = JSON.parse(ldRaw);
  } catch {}
  const person = ld?.["@graph"]?.find((n) => n["@type"] === "Person");
  const org = ld?.["@graph"]?.find((n) => n["@type"] === "Organization");
  check("json-ld: parses; Person + Organization only", ld && person && org && ld["@graph"].length === 2);
  check(
    "json-ld: verified facts only (name, profiles, founder link; no ratings/awards)",
    person.name === "Caleb Wondwossen" && person.sameAs.includes("https://github.com/wondwossencaleb7575") && person.sameAs.includes("https://www.linkedin.com/in/caleb-wondwossen-a41515443/") && org.name === "Eagle Labs" && org.founder["@id"] === person["@id"] && !/aggregateRating|review|award/i.test(ldRaw),
  );

  // ---------- Browser checks ----------
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errors = [];
  const failed = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => r.status() >= 400 && failed.push(`${r.status()} ${r.url()}`));
  await page.goto(`${base}/`, { waitUntil: "load" });
  await page.waitForFunction(() => !document.querySelector(".preloader"), null, { timeout: 20000 });
  await wait(1200);

  const a11y = await page.locator("main").ariaSnapshot();
  const headings = a11y.split("\n").filter((l) => /- heading/.test(l));
  check("a11y: every heading exposed before scrolling (incl. the h1)", headings.length >= 20 && /heading "Caleb Wondwossen" \[level=1\]/.test(a11y), `${headings.length} headings`);
  check("a11y: multi-line headings keep word spacing", /heading "The path so far\."/.test(a11y) && /heading "Eagle Labs" \[level=2\]/.test(a11y));

  // Scroll everything into view so lazy images load, then check every asset.
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 700) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
  });
  await wait(1500);
  const images = await page.evaluate(() =>
    [...document.querySelectorAll("img")].map((img) => ({ src: img.currentSrc || img.src, ok: img.complete && img.naturalWidth > 0, alt: img.getAttribute("alt"), decorative: !!img.closest("[aria-hidden='true']") })),
  );
  check("assets: every image loaded", images.every((i) => i.ok), images.filter((i) => !i.ok).map((i) => i.src).join(", "));
  check("a11y: every image has alt (empty only when decorative)", images.every((i) => i.alt !== null && (i.alt.length > 0 || i.decorative)));
  check("assets: no failed requests", failed.length === 0, failed.join(", "));

  const links = await page.evaluate(() => ({
    anchors: [...document.querySelectorAll("a[href^='#']")].map((a) => a.getAttribute("href")).filter((h) => !document.getElementById(h.slice(1))),
    external: [...document.querySelectorAll("a[href^='http']")].map((a) => ({ href: a.href, target: a.target, rel: a.rel })),
    mailto: [...document.querySelectorAll("a[href^='mailto:']")].map((a) => a.href),
  }));
  check("links: every in-page anchor has a target", links.anchors.length === 0, links.anchors.join(","));
  check("links: external links open safely (_blank + noreferrer)", links.external.length > 0 && links.external.every((l) => l.target === "_blank" && /noreferrer/.test(l.rel)));
  check("links: contact email is the confirmed address", links.mailto.every((m) => m === "mailto:eaglelabs7575@gmail.com"));
  check("console: no errors (incl. CSP violations)", errors.length === 0, errors.join(" | "));
  await context.close();

  // Software-rendered WebGL never runs the scene (poster instead); ?webgl=off forces it for the check.
  const p2 = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await p2.goto(`${base}/?webgl=off`, { waitUntil: "load" });
  await p2.waitForFunction(() => document.querySelector("[data-scene-mode]")?.dataset.sceneMode === "fallback", null, { timeout: 15000 });
  await wait(1000);
  const fallback = await p2.evaluate(() => ({ canvas: !!document.querySelector("canvas"), poster: !!document.querySelector("#arrival picture img")?.complete }));
  check("3D: fallback path shows the poster, no canvas", !fallback.canvas && fallback.poster, JSON.stringify(fallback));
  await browser.close();

  const bad = results.filter((r) => !r.ok);
  console.log(`\n${results.length - bad.length}/${results.length} checks passed`);
  process.exit(bad.length ? 1 : 0);
})();
