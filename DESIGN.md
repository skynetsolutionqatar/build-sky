# Design system

## Direction
Forest green and champagne. Construction cues (blueprint grid, hazard stripe, outlined
lettering) under soft, rounded glass panels.

## Colour
| Token | Value | Use |
| --- | --- | --- |
| Forest | `#315B43` | Primary actions, accents |
| Deep forest | `#2F6448` / `#285A41` | Footer, top bar, overlays (kept light) |
| Champagne | `#DCC49E` | Highlights, gradient text, marquee |
| Rose | `#C98791` | Small accents only |
| Cream | `#F7F3EB` | Alternate section background |
| Ink | `#1C1C17` | Body text |

## Type
Inter for everything (400, 500, 600, 700), falling back to the system font. The `font-mono`
class also resolves to Inter; it marks small labels and data.

## Radius
Buttons and chips: pill. Inputs: 10px. Inner tiles: 18px. Cards: 24px. Large panels: 32px.

## Shadows
| Token | Use |
| --- | --- |
| `--shadow-1` | Cards at rest |
| `--shadow-2` | Hovered cards, scrolled header, light glass |
| `--shadow-3` | Glass over media, video frames, CTA panel |

## Glass
- `.glass` over photos and video. Add `.glass-dark` when it carries small text.
- `.glass-light` on light backgrounds: header, form, contact card.
- Glass needs something behind it (photo or colour blob) to read as glass.
- Solid fallbacks apply without `backdrop-filter` or with reduced transparency.

## Graphic elements
`.blueprint` grid, `.hazard` stripe, `.blob` colour glows, `.outline-word` lettering,
`.gradient-text`, product marquee, numbered badges, overlapping photo collage.

## Motion
Built with [Motion](https://motion.dev), the plain-JavaScript successor of Framer Motion.
Easing is `cubic-bezier(.22, 1, .36, 1)`.

| Effect | Attribute |
| --- | --- |
| Loading screen (1.1 to 3.5 seconds) | `#loader` in `index.html` |
| Hero entrance after loading (blur and rise) | `data-hero` |
| Reveal on scroll | `data-reveal` |
| Staggered grid | `data-stagger` |
| Spring hover lift | `data-lift` |
| Parallax | `data-parallax` |
| Horizontal drift | `data-drift` |
| Count-up number | `data-count="12"` |
| Small pulsing cursor node | added by `main.js` |
| Button shine, icon nudge, side dock | `.btn`, `.dock` |
| Spotlight glow under the pointer | `.card`, `.glass` inside `#industries` |
| Magnetic pull | `.btn` |
| 3D tilt | `[data-lift]` |

Pointer effects run only with a mouse and with "reduce motion" off. The system cursor stays visible.

## Accessibility rules
- With "reduce motion" on, animations and the marquee stop and videos do not autoplay.
- Every video has a pause button and pauses when off screen.
- Content stays visible if JavaScript or the CDN fails.
- Keep visible focus outlines and alt text on new elements.

## Breakpoints
Single column on phones, two from 640–768px, full grid from 1024px, full nav from 1280px.
