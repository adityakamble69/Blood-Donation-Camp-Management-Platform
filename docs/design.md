# Design System — lifeline

Single source of truth for Sneha (and anyone touching UI). Matches the landing page mockup already built.

## 1. Theme concept
Dark, cinematic, medical-urgent — not a generic "cute red hospital app" look. Signature
motif: a **scroll-scrubbed DNA/life-themed hero video** + soft pulse/heartbeat animation
on live/urgent elements. Calm dark base with a single sharp red accent used sparingly
(urgency should stand out, not be everywhere).

## 2. Color Palette

| Token | Hex | Usage |
|---|---|---|
| `--bg` | `#0a0605` | Page background (dark, warm-black, not pure #000) |
| `--red` (vital) | `#E8384F` | Primary accent — CTAs, urgent badges, pulse dot, links on hover |
| `--red-dim` | `rgba(232,56,79,0.15)` | Glass badge / card backgrounds |
| `--red-border` | `rgba(232,56,79,0.35)` | Borders on red-tinted glass elements |
| White / text | `#FFFFFF`, `rgba(255,255,255,0.85 / 0.65 / 0.5)` | Primary text, secondary text, muted labels — use opacity steps, not new grays |
| Success / available | `#2D6A4F` | "Donor available" status, confirmed states |
| Sand (light-mode surfaces, if added later) | `#E8DFCF` | Reserve for any future light-mode cards |

**Do not add new colors ad hoc.** If a new state (e.g. "pending") needs a color, pick
from Tailwind's neutral/amber scale at similar opacity discipline as above — check with
Aditya before introducing a new hue.

## 3. Typography

| Role | Font | Notes |
|---|---|---|
| Body / UI | **Inter** (400, 500, 600, 700) | All paragraph text, nav, buttons |
| Mono / labels | **IBM Plex Mono** (400, 500) | Uppercase small labels, blood-group codes, stat numbers, index numbers (01/02/03) — tracked out `letter-spacing: 0.14–0.15em` |
| Headlines | Inter 500, large sizes with `letter-spacing:-0.02em` | H1: 44px mobile → 72px desktop. H2: 40px → 64px. Keep line-height ~1.05–1.1 |

Load via Google Fonts:
```html
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
```

## 4. Components (tokens, reuse everywhere)

**Glass badge** (e.g. "12,400+ donors ready"):
`border-left: 2px solid var(--red); background: var(--red-dim); backdrop-filter: blur(8px); padding: 6px 12px; font: mono uppercase 11px; letter-spacing: 0.15em;`

**Glass card** (emergency ticker, info panels):
`border-radius: 14px; background: rgba(232,56,79,0.12); border: 1px solid var(--red-border); backdrop-filter: blur(10px);`

**Primary button (pill):** solid white bg, `#0a0605` text, `border-radius: 999px`, hover → `rgba(255,255,255,0.85)`.
**Secondary button (pill):** `rgba(232,56,79,0.1)` bg, red-tinted border, white text, hover → `rgba(232,56,79,0.2)`.

**Pulse dot** (live/urgent indicator): 10px red circle with a looping `box-shadow` pulse
animation (1.8s) — used next to any "live"/"urgent" text, e.g. emergency ticker.

**Blood group badge:** hexagon or rounded-square chip showing group code in IBM Plex Mono,
bold, with a small count underneath (e.g. "O- · 42 available") — used in Search Donors grid.

## 5. Layout rhythm
- Horizontal padding: `20px` mobile → `32px` (sm) → `48px` (md+).
- Section vertical rhythm: generous — hero and key sections are close to full viewport
  height, don't cram content.
- Reveal-on-scroll: fade-up (`translateY(24px) → 0`, opacity 0→1, 700ms ease-out),
  staggered by 100–120ms per element — already implemented in the landing page mockup,
  reuse the same IntersectionObserver pattern for other pages.

## 6. Imagery
- Hero: DNA / life-science video background (scroll-scrubbed), dark overlay gradient
  (`rgba(10,6,5,0.55) → 0.25 → 0.55`) so text stays legible.
- Avoid stock "hands holding red heart" / generic blood-drop clipart — keep it closer to
  the clinical-cinematic tone of the mockup.

## 7. Reference
Working mockup: `index.html` (project root) — treat as the visual source of truth when
building actual Svelte components; port these exact tokens, don't reinterpret them.
