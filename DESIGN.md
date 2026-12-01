# Design system: Study Hall projection

## Direction

A dark study hall after class: violet projection light, teal marker light, and a paper-white board that stays crisp. The page proves the product by drawing a worked solution in the first viewport instead of describing it in feature cards.

- Mode: Persuade, students first, parents second.
- Contract: seed key `21d3ba66`, grounded candidate 3.
- Form: full-width projection plane containing a two-column hero; editorial ruled sections below.

## Palette

| Token | Value | Role |
| --- | --- | --- |
| `--base` | `#110d1b` | Page ground |
| `--raised` | `#1b1528` | Projection plane and download rows on hover |
| `--ink` | `#f6f0ff` | Primary type |
| `--muted` | `#bcaed2` | Secondary type on dark |
| `--violet` | `#c5a5ff` | Projection type, active subject chip |
| `--teal` | `#6ef0d0` | Marker accent, primary action, focus ring |
| `--rule` | `#463957` | Hairline rules, progress track |
| Board paper | `#fdfaff` | Whiteboard field, dark text only |

Board ink uses `#5e2bab` violet and `#0d6e5e` teal on paper; both clear 4.5:1. Contract amendment for the React Bits layer: gradients are permitted only as projection light — the pointer spotlight on compare panels and the glare streak on download rows. No decorative atmospheric gradients, gradient text, or glass surfaces.

## Type

- Display: Unbounded, 500–700, tracking `-0.045em`; hero `clamp(2.6rem, 4.8vw, 4.9rem)`, section titles `clamp(2.2rem, 4.2vw, 4rem)`.
- Body: Manrope, 400–800; lede `1.1rem`, secondary `.9rem`.
- Measurement: 'DM Mono' 500 for course labels, file formats, step numbers, and commands only.
- Board: Unbounded for titles/equations, Manrope for row arithmetic, 'DM Mono' for worked steps.

## Components and rules

- Navigation: hairline bottom rule, brand mark drawn in CSS from a teal ring.
- Hero projection plane: full-width `--raised` band with a single bottom rule; no card radius or stage shadow.
- Whiteboard stage: one hairline border, SVG viewBox `640×430`, paper ground with a 32px grid. Every line and note has a `data-r` reveal step.
- Subject chips: pill buttons, `aria-pressed` for state, active chip switches to filled violet. They wrap on narrow screens.
- Sections: more space above a heading than below; hairline top borders; no section numbers or kicker labels.
- Compare: two ruled columns, one quiet and one tinted with the product's accent.
- Downloads: a ruled list with platform / format / action columns, not a card grid.
- Focus: 3px teal outline with 4px offset.

## React Bits-inspired interaction layer

Ported to vanilla JS in `docs/reactbits.js` so the static GitHub Pages site needs no React build:

- **Split Text** — hero characters enter with blur and rotation, staggered by index; line two continues the sequence.
- **Blur Text** — section headings resolve from blur when their section enters view.
- **Spotlight Card** — the two compare panels carry a soft projection light that follows the pointer.
- **Glare Hover** — a light streak tracks the pointer across download rows.
- **Star Border** — a spark travels the outline of the primary action.
- **Dot Grid** — a quiet violet marker-dot field behind the hero statement, pushed by the pointer with a click shockwave.
- **Click Spark** — short teal marker sparks burst from clicks.
- **Magnet** — the replay control eases toward the pointer and settles back.

All are decorative within the study-hall world; none carries product claims or replaces a control. On `prefers-reduced-motion`, canvases and star motion are removed and text renders resolved.

## Motion

One authored lesson timeline: 6–7 steps at 1150ms intervals reveal rows, arrows, labels, and notes in the order narrated. A live caption carries the spoken line. A lesson rail fills with the step; a page rail fills with scroll. Subject changes wipe the board with a clip-path. The voice bars animate only while the lesson plays. Entrance reveals use `clip-path` and translate, once per section. `prefers-reduced-motion` disables all motion and jumps to the final board state.

## Accessibility

The stage is a labelled group. The caption is `aria-live="polite"`. Each subject updates the SVG title and description. Subject chips expose pressed state. All controls are keyboard reachable with visible focus. Reduced motion is a complete, readable state.

## Content truth

No testimonials, customer counts, or performance benchmarks. Download links target real v0.1.2 release assets. Voice capability and its ElevenLabs requirement plus browser fallback are disclosed. Sample lessons need no key; generated lessons need a provider configured from `.env.example`.
