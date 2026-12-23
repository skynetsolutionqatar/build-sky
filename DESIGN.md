# Design system

Layout style takes its cue from agency sites such as webandcrafts.com: a full-screen slider with a
"Next" preview, a statement that lights up as you scroll, a pinned section of giant words, square-cornered
card grids, black and pale sections in turn, and a wide link footer. Name, photos and text are Build Sky's.

| Item | Value |
| --- | --- |
| Font | Figtree 300 to 600 |
| Ink / blue / light blue | `#141414` / `#1560D4` / `#8FC1FF` |
| Sections | white, `#F4F5F7`, black |
| Corners | square; round only for orbs, badges and the WhatsApp button |

Motion: hero slides every 7s, content rises on scroll (`data-reveal`), word-by-word highlight,
pinned words, counting figures, client marquee. With "reduce motion" on, these stop and the pinned
words stack normally.

Earlier designs are in `backup/`.
