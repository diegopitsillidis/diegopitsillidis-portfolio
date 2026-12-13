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

<!-- impeccable:design-map -->
Name: Diego Pitsillidis
Colors: primary: accent #2f3fe0; secondary: hot #e0442a; tertiary: ok #127a5c; neutral: ink #0e0f12; primary: accent-deep #2433c4; primary: accent-light #7887ff; tertiary: pivot #c98a00 (+6 more in the sidecar)
Fonts: Mona Sans Variable (display, headline, title, body); JetBrains Mono Variable (label)
Type sizes: display clamp(3rem, 9vw, 6rem), headline clamp(2rem, 4.6vw, 3.6rem), title clamp(1.35rem, 2vw, 1.75rem), body 1rem, label 0.75rem
Spacing: gutter clamp(1.25rem, 4vw, 3rem), section-y clamp(5rem, 11vw, 9.5rem), max 1240px
Radius: sm 4px, md 6px, pill 999px
North Star: "The Instrumented Workshop"
Rules:
- The One Signal Rule. Ultramarine is the only chrome accent.
- The Heat Is Data Rule. Vermilion, green and amber mean algorithm state.
- The Measured Mono Rule. If it is a number, a count, a tag or a machine label, it is set in mono with tabular figures.
- The No-Shadow Rule. Surfaces never float.
Don't:
- Don't add drop shadows, glows or glassmorphism to lift surfaces.
- Don't use vermilion, green or amber outside the visualizations.
- Don't introduce a second chrome accent colour or gradient backgrounds.
- Don't set body prose in mono or in the stretched display width.
Do:
- Do keep ink, paper and one ultramarine signal as the whole chrome palette.
- Do set numbers, counts and tags in JetBrains Mono with tabular figures.
- Do use 6px corners and 1px hairlines for every container and control.
- Do ease motion with `cubic-bezier(0.23, 1, 0.32, 1)` and keep UI transitions under ~250ms.
- Do gate hover-only effects behind `(hover: hover) and (pointer: fine)` and honour `prefers-reduced-motion`.
Components (9): Buttons, Chips, Navigation, Sorting Visualizer (signature), Accent Button, Ink Button, Topic Chip, Dark Field, Tech Tag
Full: .impeccable/design-full.md (read a section when you need its detail)
