# SEO plan: diegopitsillidis.com

Prepared 2026-12-12. SERP observations come from web searches run on that date (web search tool, not a Google SERP API). **Search volumes and keyword difficulty were measured with DataForSEO on 2026-12-12; see section 2.5** (raw responses in `docs/seo-data/`). Priorities in 2.1–2.3 are the original SERP-based judgments; where the measured numbers change them, section 2.5 says so and takes precedence. The remaining pulls in 2.4 (live SERPs, map pack, competitors) have not been run.

---

## 1. Goals and audiences

| Audience | What they search | What we want them to do | Primary pages |
|---|---|---|---|
| **A. Recruiters and hiring managers** | His name, "full stack developer Cyprus", ".NET Angular developer Limassol" | View projects, download CV, contact or LinkedIn | `/`, `/about`, `/work`, CV PDF |
| **B. Local Cyprus businesses** (Limassol first; Greek and English speakers) | "web developer Limassol", "website design Cyprus", "Shopify developer Cyprus", "digital marketing Limassol" | Send an enquiry through the contact form | `/services/*`, `/work/*` case studies, `/contact` |
| **C. Developers and students** | "sorting algorithm visualizer", "pathfinding visualizer", "A* visualization" | Use the tool, share it, link to it (this audience brings backlinks) | `/lab/*` |

The site has a single domain, and audience C supplies the authority (links) that audience B pages need to rank. Each `/lab` page should link once to `/services` ("I build fast, interactive sites for businesses").

---

## 2. Keyword research (SERP observation, 2026-12-12)

### 2.1 Audience A: name and role

| Keyword | Intent | Who ranks now | Difficulty | Priority |
|---|---|---|---|---|
| diego pitsillidis | Navigational | LinkedIn profile (cy.linkedin.com/in/diegopitsillidis) is the only matching result; diegopitsillidis.com **did not appear**, and a `site:` query returned nothing from the domain | Very low. Only a technical fix is needed | **P0** |
| full stack developer cyprus | Mixed (jobs and hire) | Job boards (Carierista, Ergodotisi, careers-page.com, Workable), Twine and Freelancermap profiles | Medium. Dominated by job boards | P2 |
| .net angular developer cyprus | Recruiter / hire | Freelancermap and Twine profiles, plus Nicosia job ads that ask for ".NET + Angular" portfolios | Low to medium | P2 (cover on `/about`) |

Observation: Cypriot job ads commonly ask for a portfolio showing C#/.NET with Angular. The Angular pathfinding visualizer and the .NET work are direct evidence, so name the stack explicitly on the project pages.

### 2.2 Audience B: local services

| Keyword | Intent | Who ranks now | Difficulty | Priority |
|---|---|---|---|---|
| web developer limassol | Mixed: about half job ads, half hire | Workable / Teamtailor / Greenhouse job ads, Upwork, TechBehemoths, Clutch, DesignRush, Twine, LinkedIn profiles | Medium. Few real agency sites rank organically; directories dominate | **P1** |
| web design limassol (+ freelancer) | Commercial | Twine, Upwork, Dribbble, DesignRush (UntitledPros, RareCoding), TechBehemoths (PixelBanana) | Medium | **P1** |
| website design cyprus | Commercial | Clutch, DesignRush, Sortlist, TechBehemoths, onelittleweb, plus webtheoria.com and nxdpro.com as the only owned agency pages | High. Island-wide term, established agencies with hreflang and FAQ schema | P2 |
| freelance web developer cyprus | Commercial | Almost entirely marketplaces (Freelancer.com, Twine) | Low to medium. **A real freelancer site with case studies has room** | **P1** |
| shopify developer cyprus | Commercial | Clutch (6 Shopify companies listed), Shopify Partner directory, Zfort, Contra, freelancer profiles | Low to medium. **He has two live Shopify builds to show** | **P1** |
| digital marketing limassol | Commercial | Clutch, TechBehemoths, DesignRush, Sortlist, GoodFirms (Online Solutions, Maskwel), plus job ads | Medium to high. Agencies with Google/Meta partner badges | P3 (support page, not a lead focus) |
| κατασκευή ιστοσελίδων λεμεσός (Greek: "website building Limassol") | Commercial | The search returned **no relevant local agency results**, only university theses and generic guides | Unknown, likely low. Verify with a Google SERP pull | P2 (consider when a Greek page exists) |

Takeaway: local SERPs are directory-heavy. The fastest wins come from (1) Google Business Profile in the map pack, (2) directory profiles (Clutch, TechBehemoths, DesignRush, Twine) that themselves rank, and (3) niche pages ("Shopify developer Cyprus", "freelance web developer Cyprus") where the owned-site competition is thin.

### 2.3 Audience C: tools

| Keyword | Intent | Who ranks now | Difficulty | Priority |
|---|---|---|---|---|
| sorting algorithm visualizer | Tool / informational | GitHub repos, sortingvisualizer.com, GitHub Pages demos, CodePen, a Tufts page, Medium | Medium. Many hobby projects, but strong domains (GitHub) take the top slots | **P1** |
| pathfinding visualizer | Tool | Clement Mihailescu's repo and demo (very strong), freeCodeCamp tutorial, GitHub Pages demos, itch.io | Medium to high for #1, achievable for page 1 with a good tool and write-up | **P1** |
| a* algorithm visualization / a* visualizer | Tool / learning | GitHub repos, GitHub Pages demos (f/g/h value displays), dev.to, Medium, itch.io | Medium | P2 |
| dijkstra vs a* visualization | Informational | dev.to comparison posts | Low to medium | P2 (article) |
| bubble sort vs quick sort visualization / sorting algorithms compared | Informational | Not checked yet | Unknown | P2 (article) |

Observation: the ranking tools that do well add **explanations next to the animation**, complexity tables, step-by-step mode, and comparison/swap counters. Match those, then go further with a side-by-side race mode.

### 2.4 DataForSEO pulls to run later (all marked TODO)

Location: Cyprus (`location_code` 2196). Languages: English (`en`) and Greek (`el`).

1. **Search volume.** `POST /v3/keywords_data/google_ads/search_volume/live` with location 2196, `en` and then `el`, for every keyword in 2.1–2.3 plus Greek variants (κατασκευή ιστοσελίδων λεμεσός, κατασκευή ιστοσελίδων κύπρος, σχεδιασμός ιστοσελίδων λεμεσός, ψηφιακό μάρκετινγκ λεμεσός, eshop κύπρος). Run the tool keywords again with **no location filter / worldwide**, because that audience is global.
2. **Keyword expansion.** `POST /v3/dataforseo_labs/google/keyword_ideas/live` and `.../related_keywords/live` with seeds "web design limassol", "shopify cyprus", "sorting visualizer", "pathfinding visualizer".
3. **Live SERPs.** `POST /v3/serp/google/organic/live/advanced` per keyword, location 2196 (and `location_name: "Limassol,Limassol,Cyprus"` for the local terms), to confirm the observations above with real Google positions and SERP features (map pack, People Also Ask).
4. **Map pack.** `POST /v3/serp/google/maps/live/advanced` for "web design limassol" and "web developer limassol".
5. **Competitor keywords.** `POST /v3/dataforseo_labs/google/ranked_keywords/live` for onlinesolutions.com.cy, nxdpro.com, webtheoria.com, maskwel.com, sortingvisualizer.com, clementmihailescu.github.io.
6. **Gap.** `POST /v3/dataforseo_labs/google/domain_intersection/live` (nxdpro.com vs onlinesolutions.com.cy) to find shared local terms. `.../bulk_keyword_difficulty/live` for the final list.
7. **Baseline.** `ranked_keywords` for diegopitsillidis.com now, and again at day 90.

### 2.5 Measured volumes and difficulty (DataForSEO, 2026-12-12)

Endpoint: DataForSEO Labs Keyword Overview (`/v3/dataforseo_labs/google/keyword_overview/live`), Google Ads-based monthly averages. Three calls, actual cost **$0.03708** in total:

| Call | Location / language | Keywords sent | Keywords with data | Cost | Raw file |
|---|---|---|---|---|---|
| 1 | Cyprus 2196 / `en` | 22 (all of 2.1–2.3 + 5 Greek) | 4 | $0.01248 | `docs/seo-data/2026-12-12_keyword-overview_cy-en.json` |
| 2 | Cyprus 2196 / `el` | 5 Greek | 2 (both zero volume) | $0.01224 | `docs/seo-data/2026-12-12_keyword-overview_cy-el.json` |
| 3 | United States 2840 / `en` (Labs has no worldwide option) | 7 tool keywords | 3 | $0.01236 | `docs/seo-data/2026-12-12_keyword-overview_us-en-tools.json` |

A keyword missing from the results means DataForSEO's database has no data for it (usually under ~10 searches a month); it was not charged. KD is DataForSEO keyword difficulty (0–100, logarithmic); "n/a" means not computed.

**Cyprus, English**

| Keyword | Volume / month | KD | CPC (USD) | Paid competition | Intent | Last 12 months |
|---|---|---|---|---|---|---|
| website design cyprus | **590** | 59 | 7.44 | High | Commercial | 390–1,000 (peak 1,000) |
| web design limassol | **90** | 11 | 2.33 | High | Navigational | 10–140 |
| web developer limassol | 10 | n/a | 8.64 | High | Commercial | 0–10 |
| digital marketing limassol | 10 | 37 | 12.22 | High | Commercial | 10–30 |
| diego pitsillidis, full stack developer cyprus, .net angular developer cyprus, web design limassol freelancer, freelance web developer cyprus, shopify developer cyprus, all tool keywords, all Greek keywords | no data | – | – | – | – | – |

**Cyprus, Greek**

| Keyword | Volume / month | Note |
|---|---|---|
| κατασκευή ιστοσελίδων λεμεσός | 0 | In the database, zero in every month back to 2020; intent commercial |
| κατασκευή ιστοσελίδων κύπρος | 0 | Zero in every month back to 2021; intent navigational |
| σχεδιασμός ιστοσελίδων λεμεσός, ψηφιακό μάρκετινγκ λεμεσός, eshop κύπρος | no data | – |

**United States, English (proxy for the global tool audience)**

| Keyword | Volume / month | KD | Intent | Last 12 months |
|---|---|---|---|---|
| sorting algorithm visualizer | **880** | 10 | Informational | 480–1,300 |
| sorting algorithms compared | 140 | 17 | Informational | 70–260 |
| pathfinding visualizer | 50 | 0 | Informational | 30–90 |
| a* algorithm visualization, a* visualizer, dijkstra vs a* visualization, bubble sort vs quick sort visualization | no data | – | – | – |

**What changes**

- **"web design limassol" becomes the lead local term (P1 → P0 for the services page).** 90 searches a month with KD 11 is the best volume-to-difficulty ratio measured. Put it in the `/services` title, H1 and Google Business Profile category/description.
- **"website design cyprus" is the only sizeable local term (590) but KD 59.** Keep it P2 as a secondary target on the same services page; expect it to take months and links.
- **Niche terms have no measurable volume.** "shopify developer cyprus" and "freelance web developer cyprus" drop from P1 to P3 as standalone pages. Keep them as phrases inside the services and case-study copy rather than building dedicated landing pages first.
- **"web developer limassol" and "digital marketing limassol" are ~10/month.** The high CPCs ($8.64, $12.22) show commercial value, but they don't justify their own pages yet. Digital marketing stays P3.
- **Greek pages: defer.** Measured Greek volume is zero, so the `/el/` services page is not justified by search demand. Revisit only if Greek-speaking clients ask for it or Search Console shows Greek queries.
- **"diego pitsillidis" has no volume data**, as expected for a personal name. It stays P0 because it's a technical fix (indexing), not a volume play.
- **Tools: "sorting algorithm visualizer" is the biggest measured opportunity (880 US/month, KD 10).** Make the sorting visualizer its own indexable page (`/lab/sorting-visualizer`) with an explanatory write-up; P1 → P0 among Lab work. "sorting algorithms compared" (140, KD 17) fits a companion article or a section of the same page that leads with Race mode. Pathfinding (50, KD 0) stays P1 but is smaller than assumed.

---

## 3. Competitor snapshot (local web dev)

| Site | Observed (2026-12-12) | What they do well |
|---|---|---|
| **nxdpro.com** (NXDPRO, Limassol, solo founder) | Title "Business Website Design · From €2,000 · Prices & Process". ProfessionalService + Service + FAQPage schema, hreflang en/el/x-default | **Closest model for Diego.** Shows the price ("from €2,000, first year hosting included"), names the person, gives his years of experience, and has a bilingual site |
| **webtheoria.com** (Web Theoria, since 2008) | Ranks for "website design cyprus". Title "Website Design Agency in Cyprus". Service + FAQ schema, en/el hreflang, WordPress | A dedicated `/cyprus-web-design/` landing page, bilingual, with a long-standing domain |
| **onlinesolutions.com.cy** (Limassol, since 2014) | Title "Web Design Agency in Limassol - Cyprus". ProfessionalService schema, WordPress/Elementor. Strong directory presence (GoodFirms, Clutch, BuiltWith) | City in the title tag. Lists Google Partner and Meta Business Partner badges. Full service menu (SEO, ads, social, hosting) |
| **maskwel.com** (Limassol, B2B dev and marketing) | Weak title tag. Ranks mainly through GoodFirms and TechBehemoths profiles | Shows how much **directory profiles** do the ranking work locally |
| **RareCoding / PixelBanana / UntitledPros** (new Limassol studios, 2023–2026) | Appear for "web design limassol" through DesignRush and TechBehemoths listings | They are new and still rank, because they got listed in directories quickly |
| Marketplaces (Twine, Upwork) | Dominate "freelance web developer cyprus" and "web design limassol freelancer" | Profiles show rate, location, reviews and portfolio thumbnails. Copy that format on the site |

Gap Diego can fill: none of the local sites observed show **live, interactive engineering work** or detailed case studies with stack and outcomes. His differentiators are custom-coded performance, Shopify builds, a SaaS marketing site, and AWS.

---

## 4. Technical SEO for a Vite React SPA on Amplify

### 4.1 The CSR problem
The current `index.html` ships an empty `<div id="root">`, the title "Vite + React + TS", and no description. Google can render JS, but rendering happens in a delayed second wave. Social scrapers (LinkedIn, WhatsApp, Facebook, X) and many AI crawlers **do not run JS**, so every shared link shows "Vite + React + TS". This is the P0 issue.

### 4.2 Recommended fix: prerender static HTML per route at build time
Options, in order of preference:
1. **Custom prerender step (recommended, lowest risk).** After `vite build`, run a Node script that starts `vite preview`, visits each route with Puppeteer/Playwright, waits for a `window.__PRERENDER_READY__` flag, and writes `dist/<route>/index.html`. It works with the existing React Router library-mode setup and needs no refactor. Skip the WebGL hero during prerender (`navigator.webdriver` check) so the snapshot stays small.
2. **React 19 static rendering.** Use a build script that calls `renderToString` / `prerender` from `react-dom/static` with `StaticRouter` per route, then `hydrateRoot` on the client. This gives cleaner output but requires the components to be SSR-safe (no `window` at module scope).
3. **React Router v7 framework mode** (the repo already uses `react-router-dom` 7). Its `prerender: [...]` config generates static HTML per route natively. This is a bigger migration but the long-term best fit.
4. Off-the-shelf plugins (`vite-plugin-prerender`, react-snap) are poorly maintained. Avoid them unless option 1 proves hard.

Whichever option is used, also **set head tags per route** in the prerendered HTML. React 19 hoists `<title>`, `<meta>` and `<link>` rendered inside components, so no Helmet is needed.

### 4.3 Per-route head checklist
- Unique `<title>` (≤60 chars) and `<meta name="description">` (≤155 chars). Drafts are in section 5.
- `<link rel="canonical" href="https://diegopitsillidis.com/<route>">`: absolute, no trailing-slash variants.
- Open Graph: `og:title`, `og:description`, `og:url`, `og:type` (`website`, or `profile` on `/about`), `og:image` (1200×630 PNG/JPG, absolute URL, under 300 KB; one default plus one per case study and lab tool). Twitter: `twitter:card=summary_large_image`.
- `<html lang="en">` (and `el` on Greek pages later).

### 4.4 sitemap.xml and robots.txt
- Generate `public/sitemap.xml` at build time from the same route list the prerenderer uses. Include `<lastmod>`.
- `public/robots.txt`: `User-agent: *`, `Allow: /`, `Sitemap: https://diegopitsillidis.com/sitemap.xml`. Do not block `/assets/`.
- Submit the sitemap in Google Search Console (domain property, verified by DNS) and Bing Webmaster Tools.

### 4.5 Amplify rewrites and redirects
Order matters, and specific rules go first:
1. `https://www.diegopitsillidis.com/<*>` → `https://diegopitsillidis.com/<*>`, **301** (or the reverse; pick one and match the canonical).
2. Prerendered routes are served as real files. Make sure `/about` resolves to `/about/index.html` (Amplify serves directory indexes; test it).
3. SPA fallback: source `</^[^.]+$|\.(?!(css|gif|ico|jpg|jpeg|js|png|txt|svg|woff|woff2|ttf|map|json|xml|webp|avif|pdf)$)([^.]+$)/>` → `/index.html`, **200 rewrite**. `robots.txt`, `sitemap.xml` and the CV PDF must not be rewritten.
4. Unknown routes: have the React 404 page set `<meta name="robots" content="noindex">`, since Amplify returns 200 for the SPA fallback. A 404 `index.html` rule is better if feasible.
5. 301 any old URLs to their new IA equivalents (for example `/projects` → `/work`).

### 4.6 Core Web Vitals
- **WebGL hero:** do not let it be the LCP element. Render a static headline and poster image or CSS gradient first. Start the canvas after `requestIdleCallback` / first interaction, load three.js or the shader code through dynamic `import()`, pause it when off-screen (IntersectionObserver), and honor `prefers-reduced-motion`.
- **Iframes** (client-site previews, embedded visualizers): use `loading="lazy"`, or a click-to-load screenshot placeholder. Never place an iframe above the fold.
- Fonts: Mona Sans and JetBrains Mono are self-hosted via fontsource. Preload only the one weight used above the fold, with `font-display: swap`.
- Images: AVIF/WebP, explicit `width`/`height` (CLS), `fetchpriority="high"` on the LCP image only.
- Lab tools: keep animation work off the main thread where possible so INP stays under 200 ms.
- Measure with PageSpeed Insights, and use Search Console CWV once there is traffic.

### 4.7 Structured data (JSON-LD, prerendered into the HTML)
- **Home:** `WebSite` and `Person` (name, jobTitle "Full-Stack Developer", address Limassol CY, alumniOf University of South Wales, knowsAbout [.NET, Angular, React, AWS, Shopify], `sameAs` [LinkedIn, GitHub]). Link them with `@id`.
- **/services pages:** `ProfessionalService` (or `LocalBusiness`) with name, `areaServed` [Limassol, Cyprus], `provider` → Person `@id`, `url`, and a phone or email only if published. Use the **same NAP as the Google Business Profile**. Add `Service` per offer.
- **/lab tools:** `SoftwareApplication` (applicationCategory "EducationalApplication", operatingSystem "Web", `isAccessibleForFree: true`) plus `SoftwareSourceCode` with `codeRepository` pointing to GitHub.
- **/work case studies:** `CreativeWork` with `about` the client Organization, `creator` → Person.
- **Articles:** `Article` / `BlogPosting` with author → Person.
- `BreadcrumbList` on nested pages. FAQ markup no longer earns Google rich results, so add it only if the FAQs are useful to readers.

### 4.8 hreflang
Only if a Greek version is built. In that case use `/el/...` mirrors, reciprocal `hreflang="en"`, `"el"` and `"x-default"`, and translated titles. The competitors that rank (NXDPRO, Web Theoria) both do this, so a Greek `/el/services` page is a reasonable 90-day item.

---

## 5. Information architecture

| Route | Target keyword | Title (≤60) | Meta description (≤155) |
|---|---|---|---|
| `/` | diego pitsillidis | Diego Pitsillidis · Full-Stack Developer in Limassol | Full-stack developer in Limassol, Cyprus (.NET, Angular, React, AWS). Business websites, Shopify stores and interactive tools. See the work. |
| `/about` | full stack developer cyprus | About Diego Pitsillidis · .NET & React Developer | First Class Honours in Computer Application Development. .NET, Angular, React and AWS engineer based in Limassol. CV, experience and stack. |
| `/services` | web developer limassol | Web Developer in Limassol · Websites & Marketing | Websites, Shopify stores and digital marketing for Cyprus businesses, built and run by a Limassol developer. Clear process, fast sites. Get a quote. |
| `/services/web-development-cyprus` | website design cyprus / web design limassol | Website Design in Cyprus · Custom, Fast Sites | Custom business websites for Limassol and Cyprus companies: fast, mobile-first and SEO-ready, in English or Greek. See case studies and ask for a quote. |
| `/services/shopify-development-cyprus` | shopify developer cyprus | Shopify Developer in Cyprus · Store Builds & Themes | Shopify stores built in Limassol: theme customisation, product pages, subscriptions and reviews. Live client stores to look at. Get in touch. |
| `/services/digital-marketing-limassol` | digital marketing limassol | Digital Marketing Help in Limassol · SEO & Ads | Practical SEO, Google Business Profile and ads setup for small businesses in Limassol. Built by the developer who makes your site. |
| `/work` | web design portfolio cyprus | Work · Client Sites & Engineering Projects | Client websites and engineering projects by Diego Pitsillidis: Shopify stores, a SaaS marketing site, an AWS RAG chatbot and algorithm visualizers. |
| `/work/limassolian-leathers` | (brand / case study) | Limassolian Leathers · Shopify Store Case Study | Shopify store and B2B trade pages for Cyprus's only leather tannery, a family business since 1967: retail shop, trade enquiries and multilingual content. |
| `/work/chipmunk-deals` | (case study) | Chipmunk Deals · Shopify Store Case Study | Shopify store for anti-snoring and sleep products: bundles, subscriptions, reviews and a "whose snoring is it" product selector. |
| `/work/chipmunk-growth-engine` | (case study) | Chipmunk Growth Engine · AI Marketing Agency Site Case Study | Hand-built, fast site for an open-book AI marketing agency: scroll-driven demo, strict CSP, structured data and keyword landing pages. |
| `/work/rag-chatbot-aws` | rag chatbot aws lambda | RAG Chatbot on AWS Lambda · Case Study | How I built a retrieval-augmented ChatGPT chatbot on AWS Lambda with precomputed embeddings: architecture, costs and lessons. |
| `/lab` | algorithm visualizer | Lab · Interactive Algorithm Visualizers | Free interactive visualizers for sorting and pathfinding algorithms, plus a TDD Minesweeper. Open source, runs in the browser. |
| `/lab/sorting-visualizer` | sorting algorithm visualizer | Sorting Algorithm Visualizer · Compare 8 Sorts Live | Watch bubble, insertion, merge, quick and heap sort run step by step. Count comparisons and swaps, change array size and speed. Free, open source. |
| `/lab/pathfinding-visualizer` | pathfinding visualizer / a* visualization | Pathfinding Visualizer · A*, Dijkstra, BFS, DFS | Draw walls and watch A*, Dijkstra, BFS and DFS find the shortest path on a grid. Built in Angular. Free, interactive and open source. |
| `/lab/minesweeper` | minesweeper tdd | Minesweeper, Built with TDD and CI | A Minesweeper clone built test-first with a CI pipeline. Play it, then read how the tests drove the design. |
| `/contact` | (conversion) | Contact Diego · Website Quote in Limassol | Tell me about your project: website, Shopify store or marketing help. Based in Limassol, working across Cyprus. Replies within one working day. |

Notes: the sorting title's "8 Sorts" and the contact page's reply time are placeholders, so match them to reality. Keep `/projects` as a 301 to `/work`. Each lab tool needs **200–600 words of crawlable explanation** under the canvas (how each algorithm works, complexity table, GitHub link) or it will not rank.

---

## 6. Content plan, local presence and links

### 6.1 Articles and tools (mapped to keywords)
1. **"Sorting algorithms compared: a visual benchmark"**: a race mode that runs side-by-side sorts. Targets "sorting algorithms compared" and "fastest sorting algorithm".
2. **"A* vs Dijkstra: why A* explores fewer cells"**: an embedded visualizer with a cell counter. Targets "dijkstra vs a*".
3. **"How A* works, step by step (with f, g, h shown)"**. Targets "a* algorithm explained / visualization".
4. **"How much does a website cost in Cyprus? (2027 guide)"**: honest ranges plus what drives cost. Targets "website cost cyprus" (NXDPRO already publishes prices, so this is table stakes locally).
5. **"Shopify vs WooCommerce for Cyprus shops"**: covers VAT, payments (JCC, Stripe, Klarna) and shipping. Targets "eshop cyprus" and "shopify cyprus".
6. **"Google Business Profile checklist for Limassol businesses"**. Supports the digital marketing page.
7. **"Building a RAG chatbot on AWS Lambda for under $X a month"**. Audience A plus dev audience, so measure the real cost before writing.
8. **"Building Minesweeper test-first: TDD and CI in practice"**. Recruiter signal.
9. **Greek page:** «Κατασκευή ιστοσελίδων στη Λεμεσό» ("website building in Limassol"), the Greek mirror of the services page.

### 6.2 Google Business Profile and citations
- Create a GBP as a **service-area business** (hide the address if working from home), category "Website designer", plus "Internet marketing service". Service area: Limassol and Cyprus. Add photos of the work, services with prices if comfortable, and the website link to `/services`.
- Ask each client for a Google review (Limassolian Leathers first, since it is local).
- Citations, with identical NAP everywhere: Clutch, TechBehemoths, DesignRush, GoodFirms, Sortlist, Twine, Upwork, Bing Places, Apple Business Connect, Cyprus Yellow Pages (cyprusyellowpages.com), and the Shopify Partner Directory if eligible. **These directories are what rank for the local terms right now** (section 2.2), so the profiles are rankings as well as links.

### 6.3 Link building
- **Client footer credits:** "Website by Diego Pitsillidis" on limassolianleathers.com, chipmunkdeals.com and chipmunkgrowthengine.com, linking to the matching `/work/<client>` page. Use plain followed links only where the relationship is genuine; consider `rel="nofollow"` if repeated sitewide.
- **Visualizer distribution:** GitHub repo READMEs linking to the live `/lab` URL. Submit to curated lists (awesome-algorithms / algorithm visualization lists on GitHub), post on dev.to/Hashnode with a canonical link back, Show HN, r/compsci / r/learnprogramming / r/webdev (follow each community's self-promotion rules), and email CS lecturers whose course pages link to visualizers. Pitch University of South Wales alumni or student pages.
- **Local:** Limassol business groups and chambers, Cyprus tech communities (meetups, Cyprus Dev Slack/Discord), and a guest post on a local business blog about GBP or websites.
- Never buy followed links.

---

## 7. 30 / 60 / 90-day checklist

### Days 0–30 (foundations)
- [ ] Replace the "Vite + React + TS" title. Add a default description, OG/Twitter tags and an OG image in `index.html` today, even before prerendering.
- [ ] Add a build-time prerender for all routes, with per-route title, description and canonical.
- [ ] `robots.txt`, a generated `sitemap.xml`, and Amplify rules (www→apex 301, SPA 200 fallback, asset exclusions, `/projects`→`/work` 301).
- [ ] Person + WebSite JSON-LD on home. Verify Search Console (DNS) and Bing Webmaster Tools, then submit the sitemap.
- [ ] WebGL hero: static LCP first, lazy-start the canvas, honor reduced motion. Lazy-load iframes.
- [ ] Ship `/lab/sorting-visualizer` and `/lab/pathfinding-visualizer` as standalone routes with explanatory text.
- [x] Run the DataForSEO keyword volumes (2.4 item 1) and adjust priorities (done 2026-12-12, see 2.5).
- [ ] Run the remaining DataForSEO pulls in 2.4 (expansion, live SERPs, map pack, competitors) and confirm the priorities in 2.5.

### Days 31–60 (local and case studies)
- [ ] Publish `/services`, `/services/web-development-cyprus` and `/services/shopify-development-cyprus` with ProfessionalService JSON-LD.
- [ ] Publish three `/work/<client>` case studies with screenshots, stack and scope (no invented metrics; ask the clients for numbers they are willing to share).
- [ ] Create the Google Business Profile and request first reviews. Set up the Clutch, TechBehemoths, DesignRush, Twine and Sortlist profiles.
- [ ] Add client footer credits.
- [ ] Publish articles 1 and 4.

### Days 61–90 (authority and expansion)
- [ ] Distribute the visualizers (GitHub lists, dev.to, Reddit, HN).
- [ ] Publish articles 2, 5 and 7. Add `/services/digital-marketing-limassol`.
- [ ] Decide on the Greek `/el/services` page with hreflang. DataForSEO showed zero Greek volume on 2026-12-12 (see 2.5), so only build it if clients or Search Console show demand.
- [ ] Review Search Console queries and CWV. Rewrite titles that have impressions but low CTR.
- [ ] Re-run `ranked_keywords` for diegopitsillidis.com and compare with the day-0 baseline.
