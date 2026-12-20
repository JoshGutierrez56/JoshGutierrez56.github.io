# Josh Gutierrez | Investment Strategy & Client Solutions

Professional experience, a sample client brief and interactive investment research: [joshgutierrez56.github.io](https://joshgutierrez56.github.io/).

## What is here

A full Research Atlas in the original cool-blue, navy, and light-background palette:

- **Home**: 72 observed U.S. Treasury curves, four institutional roles, three case studies, a second client question with analyst mode, and an optional abstract research landscape.
- **[Fixed-income brief](./public/assets/treasury-brief.pdf)** (`/rates/`): a matched-duration illustration, interactive sensitivity and decision-date comparison, with a one-page download. The [source extract](./public/assets/treasury-2024.csv) covers Sep 17–Dec 31, 2024. Each interval is classified by its ending date, not by a causal effect of a Fed announcement. Rebuild the highlighted traces and timing groups offline with `python scripts/derive_rates.py` (Python 3.10+).
- **[Position sizing](./public/assets/josh-gutierrez-curve-risk.xlsx)** (`/rates/#size`): the [135-date extract](./public/assets/curve-risk-2024.csv) contains 2Y and 10Y par yields in percentage points from June 17 to December 31, 2024. A symmetric stress uses the prior three-month slope change through September 17 only. Divide the hypothetical loss budget by the stress magnitude, round down in hundredths of a year, and cap the absolute tilt without enlarging or reversing it. The subsequent period is used for comparison, never to choose that cap. Not a contemporaneous trade or a maximum-loss guarantee. Run `python scripts/derive_slope.py` to regenerate the series and check the entire overlap against the original brief.
- **Research**: 17 projects with search, discipline filters, sorting, and a three-project comparison list.
- **Case studies**: individual addresses for all 17 projects; decision, exhibit, method, and source chapters.
- **Decision Lab**: five guided research scenarios, including an allocation/cost comparison with explicit assumptions.
- **Methods**: six interactive capability nodes linked to actual project evidence.
- **About**: five source-backed career/education chapters, research ownership, and public GitHub contact.
- **Compare**: browser-persisted side-by-side questions, findings, methods, and boundaries.
- Keyboard search (Ctrl/Cmd+K), responsive navigation, reduced-motion support, pause control, and a custom 404 page.

The 30 main/project routes are prerendered as real directory pages for GitHub Pages. Older `#project-*` links still resolve. The public source bundles and original interactive exhibits are retained, with historical and synthetic evidence distinguished throughout.

## Run locally

Requires Node.js 22 or newer.

```sh
npm ci
npm run dev
```

```sh
npm run build
npm run preview
```

The production build type-checks, bundles with Vite, and prerenders the full page with React's server renderer. The browser hydrates that HTML to enable filters, selectors and controls. Core page content remains readable without JavaScript; interactive controls require JavaScript. GitHub Actions builds and deploys `dist/` to GitHub Pages.

## Sources and methodology

Research claims and project links are maintained in `src/content.ts`; the plain-language narratives are in `src/stories.ts`. The three-row comparison is documented in `public/assets/portfolio-case-study.md`, with the aggregate CSV and provenance record alongside it. Visual provenance is recorded in `public/assets/projects/PROVENANCE.md`. No security-level licensed observations or private project data are included. Historical or modeled research outputs are not live execution results, client performance or investment advice. The scale control holds the modeled cost rate constant.

The site was developed with AI assistance and Higgsfield's website tooling, then adapted into this portable static React implementation. The earlier abstract editorial artwork was generated using Higgsfield and remains in the assets. The optional research landscape is a browser-rendered illustration, separate from the quantitative comparison. The opening brief reads the same historical scenarios as the Decision Lab. The comparison chart is built from the reviewed aggregate research values, not generated artwork. Repository and case-study links are the evidence trail; AI assistance is not evidence of a claim.

No contact form, tracking script, advertising SDK, account system or backend is included. Display fonts are self-hosted with their original licenses; system fallbacks remain available. Public contact links use the owner-approved email and LinkedIn destinations.

## Résumé maintenance

Use the owner's established one-page Times New Roman or Garamond résumé template, including its black text, section rules, date tabs and spacing. Export the existing document; do not generate a website-styled résumé or substitute a research-and-experience summary. Preserve its verified experience content and keep private contact details out of the public copy. The blue sans-serif summary-résumé design is rejected and must not be reused.

The canonical public PDF is `public/assets/josh-gutierrez-resume.pdf`. Keep `josh-gutierrez-public-resume.pdf` byte-identical for existing links. Verify the rendered page and live PDF bytes after replacing either file.

## License

The MIT license applies to original website source code. It does not grant rights to research data, documents, generated artwork, third-party libraries, fonts or linked content. See `LICENSE`.

## Verification

`npm run build` type-checks, builds, and prerenders all routes. With the production preview listening on port 4173, `python scripts/verify_atlas.py` checks all 29 routes at 320, 390, 768, and 1440 pixels, all case-study chapters, key interaction flows, local links, legacy deep links, and JavaScript-disabled content. This script requires Python Playwright and Chromium.

`python scripts/verify_investment.py` compares both brief views with the historical aggregate CSV at 14 widths, then checks the primary links, legacy aliases, keyboard and touch interactions, and byte parity for the PDFs and share image. `verify_evidence_access.py` also reads the served PDFs with PyMuPDF. `verify_iteration4.py` needs a local copy of axe-core at `../artifacts/atlas/axe.min.js` for its accessibility checks.

Route components, navigation data, and responsive styles are maintained in `src/atlas`. Browser-check scripts write reports outside the public build.
