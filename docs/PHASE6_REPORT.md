# Phase 6 — Final launch: report

## Deployment status: **prepared, not yet live**

Caleb authorised deployment to a new Vercel project on the free plan. Deploying from the build session wasn't possible.
This session can't save a Vercel token: the secure credential form isn't available here, and a token added in the
environment settings only reaches a *new* session. Rather than ask for a token in chat (never acceptable), the project
was prepared for **Vercel's GitHub import**. That's also the better production setup: every push to `main` redeploys
automatically, and no token is stored anywhere.

| Item | State |
| --- | --- |
| Deployment target | Vercel, Hobby (free), **new project** |
| Production branch | `main` = commit `e0093d0` (Phases 1–6), pushed |
| Intended project / domain | `caleb-wondwossen` → `https://caleb-wondwossen.vercel.app`. Checked before launch: **unclaimed** (`DEPLOYMENT_NOT_FOUND`). |
| Required environment variables | **None.** `SITE_URL` is optional; on Vercel the production domain is detected automatically. |
| Production build | Passes (`next build`, all routes static) |
| Custom domain | None supplied; none invented |

**To go live:** follow "First deployment" in `docs/HANDOVER.md` (about 3 minutes), then send the production URL so it
can be verified live. The build session's network already allows `caleb-wondwossen.vercel.app`.

## Final audit

- **Repository:** Phases 1–5 intact. Phase 4 and 5 branches merged into `main` by fast-forward (no rewritten history).
- **Environment:** no `.env` tracked; `.env.example` documents only `SITE_URL` (public, optional).
- **Deployment configuration:** no `vercel.json` needed. Next.js auto-detection, default build and install commands.
  Node pinned to 22.x via `engines`, the tested version. Headers and CSP come from `next.config.ts`. No redirects or
  rewrites.
- **Local URLs:** none in application code (`localhost` appears only in the local test script default). Metadata URLs
  resolve from `SITE_URL` or Vercel's production URL.
- **Security:**
  - `npm audit`: 0 vulnerabilities;
  - no secrets or credential files tracked; no credentials in source;
  - security headers verified on the production server;
  - external links all `_blank` + `noreferrer`;
  - the two public project repositories' current files contain only `.env.example` templates and fake test values
    (scanned in Phase 3; git history not scanned).

## Content verification (against Caleb's brief)

All checked programmatically in `src/data/` and present:

- **Identity:** name, the three roles, Eagle Labs, "Build. Solve. Launch."
- **Ambition:** the long-term goal ("one of the biggest technology companies in Ethiopia", across education, software,
  AI), labelled *"The long-term goal … An ambition, not a claim"*.
- **Learning and interests:** "Learning now: AI Engineering, Prompt Engineering", labelled *in progress — not
  qualifications*; Guitar and Keyboard.
- **Links:**
  - GitHub, LinkedIn, the email and both repository URLs, exactly as supplied;
  - both repositories confirmed public with `git ls-remote`;
  - profile pages (GitHub web, LinkedIn, Telegram, Instagram, TikTok) can't be opened from the build environment
    (network-blocked); the URLs are asserted by tests.
- **Journey:** Grade 9 → September 2025 → May 2026 → August 2026.
- **No invented content:** an automated scan of `src/data` for testimonials, awards, client and user counts, ratings
  and certifications found none (the only hit was a code comment saying testimonials are never invented).

## Launch changes in this phase

| Change | Why |
| --- | --- |
| `SHOW_PLACEHOLDERS = false`. Hidden placeholders render as honest public text (Academy: "Screenshots coming soon"). Empty sections are not rendered ("In his words" waits for Caleb's philosophy). Project "Links" appears only when a project has links. | A public site shouldn't show internal "+ Add" chips, and nothing pending is presented as done |
| Removed `hums-website/2.webp` and `3.webp` | They show schoolchildren's faces (the brief: no private student information in public assets). The HUMS project keeps two screenshots without identifiable people. |
| `package.json` `engines.node = "22.x"` | Pins Vercel to the tested Node version |
| `docs/HANDOVER.md` | Handover: architecture, stack, deployment, domain, content and asset management, maintenance |

## Assets

| Asset | Status |
| --- | --- |
| Portrait | Caleb's supplied photo, live |
| Exam Portal | Real published screenshot |
| HUMS website | 2 real screenshots (2 removed for privacy) |
| Bethel bot | 3 real screenshots |
| Beginner Python | 1 real photo (code on a laptop, no people) |
| Academy screenshots | **Not supplied.** Shown as "Screenshots coming soon". No impact on launch. |
| Eagle Labs logo | **Not supplied.** Typographic wordmarks used instead. No impact on launch. |

## Tests (actually executed on the final `main` code)

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npx eslint` | Pass, 0 problems |
| `npm run build` | Pass. Static: `/`, icons, manifest, Open Graph image, robots, sitemap |
| `npm audit` | 0 vulnerabilities |
| `node tests/phase1.e2e.mjs` | **38 / 38** |
| `node tests/phase2.e2e.mjs` | **30 / 30** |
| `node tests/phase3.e2e.mjs` | **29 / 29**, now asserting the launch state (no chips, honest "coming soon", no empty sections) |
| `node tests/phase4.e2e.mjs` | **36 / 36** |
| `node tests/phase5.e2e.mjs` | **33 / 33** |
| `node tests/a11y.axe.mjs` | **0 violations** (6 states) |
| Visual QA walk (17 positions × desktop 1440×900 and iPhone 13) | 0 overflow, 0 console errors, launch state reviewed |

## Live verification (pending the import)

Once the production URL exists, these run against the live site:
- `tests/phase5.e2e.mjs` (headers, metadata, icons, robots, sitemap with its now-absolute URL, JSON-LD, assets, links,
  console);
- `tests/phase1.e2e.mjs` (navigation, pins, menu, reduced motion, fallback);
- `tests/a11y.axe.mjs`;
- a Lighthouse pass;
- a check that the canonical and `og:image` point at the production domain.

Results go here. Deployment won't be described as successful until they have run.

## SEO status

Ready: title, description, Open Graph and Twitter tags, icons, manifest, robots, sitemap, JSON-LD, canonical (from the
production domain). **Not indexed yet.** Submitting the sitemap in Search Console after launch is described in
`docs/HANDOVER.md` (section I).
