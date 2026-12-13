# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

**Primary: small and mid-sized businesses in Cyprus** (Limassol first; Greek and English speakers). The owner or manager either needs a new website or Shopify store, or has one that brings in too few enquiries or sales. They arrive from search, a referral or a shared link, judge quickly whether this person is credible and can be trusted with the whole job, and the success action is sending an enquiry through the contact form.

**Secondary: recruiters and hiring managers** looking at a full-stack (.NET / Angular / React) developer. They want the projects, the CV PDF, and a way to get in touch.

**Tertiary: developers and students** who use the Lab tools (sorting and pathfinding visualizers). They rarely convert, but they share and link to the tools, which builds the domain authority the business pages need to rank.

## Product Purpose

A personal portfolio and services site for Diego Pitsillidis, a software developer in Limassol. It exists to win freelance web, Shopify and growth work from Cyprus businesses, and secondarily to support job applications. Success means qualified enquiries from businesses, with the engineering work as proof of competence.

## Positioning

One engineer who owns the whole job, from the first design to the ad account: a developer who builds sites the way he builds software (tested, measured, fast) and then helps get customers to them. The proof is on the page: real shipped client sites plus engineering demos (instrumented sorting visualizer, pathfinding comparison, test-first Minesweeper) that a typical local web designer cannot show.

## Operating Context

- Business visitors mostly arrive on mobile, often from Google or a link shared in a chat app.
- They compare against local agencies and freelancers and decide in minutes.
- Enquiries go through the contact form (posts to `VITE_CONTACT_ENDPOINT` when set, otherwise falls back to mailto) or direct email.
- Recruiters download the CV PDF from `public/` and follow the LinkedIn link.
- The site is deployed by AWS Amplify from the GitHub `master` branch; every push to master deploys, so pushes are batched.

## Capabilities and Constraints

- Vite + React 19 + TypeScript single-page app with react-router (`/`, `/about`, `/projects`, `/contact`, 404).
- Content lives in `src/content/site.ts` and the section components in `src/sections/`.
- Two service offers on the home page: **The Launch Build** and **The Growth Sprint**.
- Lab (`/projects`): a React sorting visualizer (29 algorithms, Race and Benchmark modes, Web Worker benchmarks) and an embedded Angular pathfinding app (iframe, separate Amplify deployment).
- "Ask the CV": retrieval-augmented chat over Diego's documents through an AWS Lambda proxy; the OpenAI key never reaches the browser.
- Tests (Jest), type-check, ESLint and the production build must stay green.
- **Open decision:** the service guarantees/promises and any prices are drafts until Diego confirms them. Do not present them as final, and do not add new guarantees or prices.
- **Planned:** a Greek-language version. Keep copy in content files and layouts tolerant of longer strings so translation can be added later.

## Brand Commitments

- Name: Diego Pitsillidis. Domain: diegopitsillidis.com.
- Voice: plain, direct, no hype. Avoid "I" and repeating the name; describe the work and the outcome instead (decided 2026-12-13). Claims are specific and checkable; illustrative figures are labelled as such.

## Evidence on Hand

- Three real client sites (in `src/content/site.ts`): Limassolian Leathers (Shopify + B2B trade, EN/EL/ES), Chipmunk Growth Engine (hand-built static SaaS marketing site), Chipmunk Deals (Shopify e-commerce). More client work will be added over time.
- Lab projects with real test counts (sorting visualizer and pathfinding app).
- CV PDF in `public/`.
- **Absent, must not be fabricated:** testimonials, client logos beyond the three sites, revenue or traffic results, review scores, prices.

## Product Principles

1. Proof over promises: every claim points at something real on the page.
2. The business visitor comes first; engineering depth supports trust, it does not lead the conversation.
3. One clear next step: an enquiry, without friction.
4. Fast and accessible by construction, because the site itself is the sales sample.
5. Honest about what is unconfirmed: drafts stay drafts.

## Accessibility & Inclusion

WCAG 2.2 AA: contrast, full keyboard use, visible focus, and `prefers-reduced-motion` respected (the WebGL hero and all motion included).
