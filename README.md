# SOP Builder

A guided wizard that lets a client describe a business process step by step and download a clean, designed **PDF** — cover page, at-a-glance summary, process-map infographic, detailed step cards, controls and sign-off.

* Works for **any business** (starter examples: finance, HR, customer service).
* **English, Hindi, Gujarati** — UI and PDF, including mixed-language text.
* **Runs entirely in the browser.** No backend, no database, no API keys. The client's data never leaves their device (it autosaves to their browser; they can also save/open a `.sop.json` file).
* Built with **Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · @react-pdf/renderer · Zustand · Zod**.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
npm run sample-pdf   # renders example PDFs (EN/HI/GU) to ./sample-output without a browser
```

Requires Node 20+.

## White-label in one file

Edit `src/config/brand.ts` — firm name, default colour, colour choices, the small credit line printed on the last PDF page (set to `""` to hide).

## Deployment (GitHub Pages — already configured)

Pushing to the `main` branch runs `.github/workflows/deploy.yml`, which builds the static site (`npm run build` -> `./out`) and publishes it to GitHub Pages.
The custom domain is `sop.tejashjoshi.com` (file `public/CNAME` + *Settings -> Pages -> Custom domain*). DNS: a `CNAME` record `sop` -> `tejasjoshi1012.github.io`.

## Put it on your website

1. **Easiest — iframe.** The project builds to plain static files (`npm run build` → `./out`), so it can be hosted anywhere (GitHub Pages — see below, Netlify, Cloudflare Pages, Vercel). Embed:
   ```html
   <iframe src="https://YOUR-DEPLOYMENT/embed" style="width:100%;height:100vh;border:0" title="SOP Builder"></iframe>
   ```
   `/embed/` is the same builder without the page header. Static hosts don't send frame-blocking headers, so it can be embedded from any site; to restrict that, host somewhere that lets you set a `Content-Security-Policy: frame-ancestors` header.
2. **Inside an existing Next.js site.** Copy `src/components`, `src/lib`, `src/pdf`, `src/config` and `public/fonts` into your project, install the same dependencies, import the Tailwind setup from `src/app/globals.css`, and render `<SopBuilder />` (it is a client component) on any page.

## How it is organised

```
src/
  app/                  page.tsx (/), embed/page.tsx (/embed), layout, globals.css
  components/
    SopBuilder.tsx      shell: header, stage navigation, language, examples, save/open
    Coach.tsx           "completeness check" side panel
    ui.tsx              inputs, list editor, buttons
    stages/             one file per wizard stage (Basics … Preview)
  lib/
    schema.ts           THE data model (Zod) — Sop, Step, SubStep …
    store.ts            Zustand store + localStorage autosave
    coach.ts            completeness rules + page estimate
    examples.ts         starter SOPs
    i18n/               en.ts (source of truth), hi.ts, gu.ts, index.ts
  pdf/
    SopDocument.tsx     all PDF pages
    FlowMap.tsx         process-map infographic (snake layout, auto-paginates)
    kit.tsx             PDF primitives + multi-script text (T)
    fonts.ts, theme.ts  fonts and colours
    generate.tsx        browser entry: Sop -> Blob (lazy-loaded)
public/                 pdf.worker.min.mjs (pdf.js worker) and fonts/: Noto Sans (Latin, Devanagari, Gujarati) + a small symbol font (OFL licence)
scripts/                sample-pdf.tsx, stress.tsx (Node-side PDF rendering for testing)
```

### Data flow
`Wizard stages → Zustand store (Sop object) → SopDocument (react-pdf) → Blob → preview iframe + download`.
The whole SOP is a single JSON object defined in `src/lib/schema.ts`; that is also the file format for *Save to file / Open saved file*.

## Common changes

**Add a field to the SOP** — add it to the Zod schema and `emptySop()` in `schema.ts`, add an input in the relevant `stages/*.tsx`, then render it in `pdf/SopDocument.tsx`. Old saved data keeps loading because every field has a default.

**Add a language** — copy `lib/i18n/en.ts`, translate the values, register it in `i18n/index.ts` and add the code to `LANGS` / `LANG_NAMES` in `schema.ts`. TypeScript flags any missing key. For a new *script*, add its font to `public/fonts`, register it in `pdf/fonts.ts`, and add its Unicode range to `scriptOf()` in `pdf/kit.tsx` (this is what lets Hindi, Gujarati and English mix in one sentence).

**Add a starter example** — add an entry to `lib/examples.ts`.

**Change the PDF look** — all layout is in `pdf/SopDocument.tsx` using react-pdf's flexbox styles. Colours/role palette: `pdf/theme.ts`.

**Keep the PDF short** — built in: *Condensed* mode (drops the extra detail boxes), optional quick-checklist page, split-the-step warnings in the completeness check, and the process map auto-paginates after 20 nodes.

## Going further (optional, not needed today)
* **Save to your server / client accounts** — post the `Sop` JSON from the Preview stage to an API route; the schema is already validated by Zod (`parseSop`).
* **AI assist** — add an API route that sends a rough step to an LLM and returns suggested sub-steps; wire it to a button in `stages/Steps.tsx`. Keep the key server-side.
* **Lead capture** — gate the Download button behind a form in `stages/Preview.tsx`.

## Known limits
* Logo must be PNG or JPG (SVG logos are not supported by react-pdf). Uploads are downscaled to 480 px.
* The preview draws the PDF pages onto canvases with pdf.js (`components/PdfPages.tsx`, worker file in `public/pdf.worker.min.mjs`), so it works on phones and inside embedded/sandboxed frames. Confirmations use in-page dialogs, not `confirm()`.
* Hindi/Gujarati labels were written by an AI assistant — have a native speaker proof-read `i18n/hi.ts` and `i18n/gu.ts` before launch.

## Deploying to GitHub Pages with a custom domain (current setup)

* `.github/workflows/deploy.yml` builds and publishes `./out` on every push to `main`.
* `public/CNAME` holds the domain (`sop.tejashjoshi.com`); `public/.nojekyll` stops GitHub from ignoring the `_next` folder.
* In the repo: **Settings → Pages → Source: GitHub Actions**, custom domain `sop.tejashjoshi.com`, then tick **Enforce HTTPS** once the certificate is issued.
* At the DNS provider (e.g. GoDaddy): add a **CNAME** record, Host `sop`, Points to `<github-username>.github.io`.
