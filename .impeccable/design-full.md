---
name: Diego Pitsillidis
description: Software developer in Limassol who builds, measures and grows business websites.
colors:
  ink: "#0e0f12"
  ink-raised: "#17181d"
  ink-line: "rgba(236, 231, 222, 0.14)"
  bone: "#ece7de"
  bone-2: "#a9a49b"
  paper: "#eceae4"
  paper-2: "#f5f4f0"
  ink-2: "#4a4c52"
  line: "rgba(14, 15, 18, 0.14)"
  accent: "#2f3fe0"
  accent-deep: "#2433c4"
  accent-light: "#7887ff"
  on-accent: "#f3f1ec"
  on-accent-2: "#c9ceff"
  hot: "#e0442a"
  ok: "#127a5c"
  pivot: "#c98a00"
typography:
  display:
    fontFamily: "Mona Sans Variable, Mona Sans, system-ui, sans-serif"
    fontSize: "clamp(3rem, 9vw, 6rem)"
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Mona Sans Variable, Mona Sans, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4.6vw, 3.6rem)"
    fontWeight: 680
    lineHeight: 1.02
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Mona Sans Variable, Mona Sans, system-ui, sans-serif"
    fontSize: "clamp(1.35rem, 2vw, 1.75rem)"
    fontWeight: 650
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  body:
    fontFamily: "Mona Sans Variable, Mona Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "JetBrains Mono Variable, JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "0.02em"
rounded:
  sm: "4px"
  md: "6px"
  pill: "999px"
spacing:
  gutter: "clamp(1.25rem, 4vw, 3rem)"
  section-y: "clamp(5rem, 11vw, 9.5rem)"
  max: "1240px"
components:
  button-accent:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.md}"
    padding: "0.7em 1.15em"
    height: "44px"
  button-accent-hover:
    backgroundColor: "{colors.accent-deep}"
  button-bone:
    backgroundColor: "{colors.bone}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "0.7em 1.15em"
    height: "44px"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "0.7em 1.15em"
    height: "44px"
  chip:
    textColor: "{colors.bone}"
    rounded: "{rounded.pill}"
    padding: "0.5em 0.95em"
  chip-selected:
    backgroundColor: "{colors.bone}"
    textColor: "{colors.ink}"
  field:
    backgroundColor: "{colors.ink-raised}"
    textColor: "{colors.bone}"
    rounded: "{rounded.md}"
  tech-tag:
    textColor: "{colors.ink-2}"
    rounded: "{rounded.sm}"
    typography: "{typography.label}"
---

# Design System: Diego Pitsillidis

## Overview

**Creative North Star: "The Instrumented Workshop"**

An engineer's bench where real things are running, measured and labelled. The first thing a visitor sees is working machinery: a WebGL particle field on dark ink that assembles the name, runs merge-sort passes and solves a maze, with a small mono HUD naming what is on screen. Below it the site turns to warm paper and plain, confident type. Nothing is decorative for its own sake; ornament is replaced by instruments, counts and live demos.

Density is generous on marketing sections (wide section rhythm, large headlines, short paragraphs) and tight in the Lab, where the sorting visualizer behaves like a tool: tabular numbers, compact controls, mono labels. Colour is spent sparingly. Ink and paper carry almost everything; ultramarine appears as one full-bleed band (services) and as the primary action colour; vermilion is reserved for the "hot" element in a visualization.

**Key Characteristics:**
- Three materials: ink (dark), paper (warm light), one ultramarine signal.
- Mona Sans with variable width (`font-stretch` 104–112%) for display; JetBrains Mono for labels, counts and tags.
- Flat surfaces, 6px corners, 1px hairlines; no drop shadows.
- Motion eases out fast (`cubic-bezier(0.23, 1, 0.32, 1)`) and is short; everything respects reduced motion.

## Colors

Warm neutrals with a single saturated blue; heat (vermilion) and state colours live only inside visualizations.

### Primary
- **Ultramarine Signal** (accent): primary buttons on light and ink surfaces, the full-bleed services band, focus rings, text selection. Deep variant for hover and for the promise callout inside the blue band; light variant for focus glow on ink.

### Secondary
- **Vermilion Heat** (hot): the element currently being compared or moved in the sorting visualizer and hero; never used for chrome or buttons.

### Tertiary
- **Ledger Green** (ok) and **Pivot Amber** (pivot): sorted and pivot states in the visualizer legend only.

### Neutral
- **Workshop Ink** (ink): hero, header, contact section, dark buttons, body text on paper.
- **Raised Ink** (ink-raised): form fields and raised panels on ink.
- **Bone** (bone) and **Worn Bone** (bone-2): primary and secondary text on ink.
- **Paper** (paper) and **Bright Paper** (paper-2): page background and quieter panels (lab teaser, chat).
- **Graphite** (ink-2): secondary text on paper.
- **Hairline** (line, ink-line): 1px dividers on paper and on ink respectively.

### Named Rules
**The One Signal Rule.** Ultramarine is the only chrome accent. A second accent colour in navigation, buttons or section backgrounds breaks the system.

**The Heat Is Data Rule.** Vermilion, green and amber mean algorithm state. They appear only in the visualizations and their legends.

## Typography

**Display Font:** Mona Sans Variable (with system-ui)
**Body Font:** Mona Sans Variable (with system-ui)
**Label/Mono Font:** JetBrains Mono Variable (with ui-monospace)

**Character:** A single grotesk stretched wider and bolder for headlines gives an engineered, slightly industrial voice; the mono face marks anything that is a measurement, a tag or a machine label.

### Hierarchy
- **Display** (700, clamp(3rem, 9vw, 6rem), 0.95): page titles such as the Lab title.
- **Headline** (680, clamp(2rem, 4.6vw, 3.6rem), ~1.02, -0.035em): section titles. Client domains in Work use a related 700 weight up to 3.5rem.
- **Title** (650, clamp(1.35rem, 2vw, 1.75rem)): card and offer names, lab entries.
- **Body** (400, 1rem–1.2rem, 1.55): paragraphs; intros run 1.05–1.2rem and stay under ~62ch.
- **Label** (mono, 0.72–0.85rem, tabular numbers): HUD rows, tech tags, step indices, counters.

### Named Rules
**The Measured Mono Rule.** If it is a number, a count, a tag or a machine label, it is set in mono with tabular figures. Prose is never set in mono.

## Layout

A single centred column, max 1240px plus a fluid gutter (`clamp(1.25rem, 4vw, 3rem)`). Sections breathe with `clamp(5rem, 11vw, 9.5rem)` vertical padding and alternate surfaces (ink hero, paper work, bright-paper lab teaser, ultramarine services, paper about, ink contact). Breakpoints are 520, 640, 860 and 960px; split headers and two-column grids open at 860–960px, and everything stacks to one column on phones. The header is fixed at 60px and pages offset for it.

## Elevation & Depth

Flat by design. Depth comes from surface changes (ink to paper to ultramarine), 1px hairlines and grids drawn with 1px gaps over a line-coloured background. The only shadow-like treatment is the focus glow on form fields (a 3px translucent ring).

### Named Rules
**The No-Shadow Rule.** Surfaces never float. If something needs separation, change its surface or add a hairline.

## Shapes

Small, consistent corners: 6px on buttons, fields, cards, embeds and chat bubbles; 4px on tech tags; full pills only for selectable chips. Hairline borders define containers; lists use small square markers drawn in `currentColor`.

## Components

### Buttons
- **Shape:** gently squared (6px), min height 44px (36px small, 52px large).
- **Primary (accent):** ultramarine fill with off-white text; hover deepens to accent-deep.
- **Bone / Ink:** the inverse pair for ink and paper surfaces; ghost-bone is a hairline outline on ink.
- **Hover / Focus / Active:** colour shifts over 180ms; trailing arrow icon nudges 3px right on hover (fine pointers only); press scales to 0.97; focus is a 2px accent (or bone on dark) outline offset 3px.

### Chips
- **Style:** pill outline in ink-line on the dark contact section, bone text.
- **State:** checked chips fill with bone and switch to ink text; focus mirrors the global ring.

### Cards / Containers
- **Corner Style:** 6px.
- **Background:** bright paper on paper, raised ink on ink, accent-deep inside the blue band.
- **Shadow Strategy:** none (see Elevation).
- **Border:** 1px hairline, or a 1px-gap grid.
- **Internal Padding:** roughly 1.5–2.5rem depending on breakpoint.

### Inputs / Fields
- **Style:** raised-ink fill, hairline border, 6px corners, bone text.
- **Focus:** border moves to accent-light with a 3px translucent ultramarine ring.

### Navigation
- **Style:** fixed ink bar, 60px. Links in worn bone become bone on hover or when active; a compact accent CTA sits at the end. Under 860px a 44px toggle opens a full-width stacked menu with large 1.35rem links.

### Hero Particle Field (signature)
A WebGL2 canvas behind the hero copy that cycles formations (name, merge-sort passes, maze plus BFS path), with a mono HUD naming the current formation. Falls back to a static state when WebGL or motion is unavailable.

### Sorting Visualizer (signature)
Tool-like panel (`sv-` prefixed styles) with tabs for Single, Race and Benchmark, playback controls, a bar canvas and counters in mono. Uses the same tokens with a 5px radius.

## Do's and Don'ts

### Do:
- **Do** keep ink, paper and one ultramarine signal as the whole chrome palette.
- **Do** set numbers, counts and tags in JetBrains Mono with tabular figures.
- **Do** use 6px corners and 1px hairlines for every container and control.
- **Do** ease motion with `cubic-bezier(0.23, 1, 0.32, 1)` and keep UI transitions under ~250ms.
- **Do** gate hover-only effects behind `(hover: hover) and (pointer: fine)` and honour `prefers-reduced-motion`.

### Don't:
- **Don't** add drop shadows, glows or glassmorphism to lift surfaces.
- **Don't** use vermilion, green or amber outside the visualizations.
- **Don't** introduce a second chrome accent colour or gradient backgrounds.
- **Don't** set body prose in mono or in the stretched display width.
