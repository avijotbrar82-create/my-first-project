# Fidelity report

**Status: structurally faithful recreation; NOT verified pixel-for-pixel. Do not read this as 100% fidelity.**

## What the reference was
Only the supplied PDF print of the live page was available. The live site (earthlyderm.com) is blocked by this
environment's network policy (HTTP 403 from the proxy), so no DOM, CSS, JS, network assets, hover states, animations or
responsive breakpoints could be inspected. The PDF is a static, print-scaled, desktop-only render.

## What was derived from the PDF
- Section order, content blocks, copy architecture, fonts (Poppins, Harmonia Sans, Epilogue, a script face) and the 9-page layout.
- Pixel sizes were calibrated by assuming the PDF is a 1440px desktop render (content width 556pt ≈ 1440px, ratio ≈ 0.386).
  Button/card heights and column proportions are consistent with that, so sizes are **estimates, ±10%**, not computed styles.
  Container ratio ≈ 3:2 (gallery 755px / buy box 497px / gap 64px) and a 64px page gutter were derived this way.

## Section order (matches the reference)
Announcement/countdown → header → gallery + buy box (rating, title, price, chips, intro, sale banner, stock bar, offers, ATC,
delivery, subscription note, trust rows, 5 accordions, FAQ link, 4 videos) → results carousel → expectation timeline →
before/after → testing & stats → ingredient benefits → FAQ → reviews → guarantee banner → footer → corner ribbon.

## Not determinable from a PDF (flagged, not invented)
| Item | What was done |
|---|---|
| Responsive breakpoints and mobile layout | Dawn-standard 750px / 990px assumed. Mobile stacking, mobile timeline (single column), carousel snap and 16px gutter are my choices. |
| Animation durations/easings | None observable. Accordion (300ms), drawer (300ms) and hover (200ms) timings are conventional defaults. No scroll/entrance animations were added. Reduced-motion is honoured. |
| Sticky add-to-cart bar, sticky gallery, image zoom | No evidence in the PDF, so **not built**. |
| Cart drawer design | Cart icon exists in the reference; drawer layout/behaviour is a standard inferred implementation. |
| Review filter button | Visible in the reference with unknown behaviour; implemented as "reverse order". |
| Corner ribbon "Get 5% Off" behaviour | Likely an app popup; built as a fixed ribbon with a configurable link. Hidden until text is set. |
| Script font family | Not identifiable. Defaults to Poppins Italic; pick a script in Theme settings → Typography. |
| Poppins weights | Shopify font picker loads regular, bold and light; the reference's semibold (600) maps to bold (700). |
| Illustrations, seal, flag, ingredient icons, product renders, arrow | Not reproduced. Container placeholders only (except a generic golden arrow and text seal, which are CSS/SVG). |

## Colour mapping (Nurtured Bloom palette)
Reference black bars/dark green → deep forest #193B24 · countdown boxes → #356832 · light-green panels and selected card →
soft botanical #E9F0E3 · product backdrop (green) → golden #F7C52D · stars/badges/newsletter button → golden · page background →
warm ivory #FFF8E6 · cards → white. The reference's **red** "sold" bar has no equivalent in the palette, so it uses botanical
green #55934F. The pale-yellow results section is golden at 42% mixed with white (the reference also fades to white).
Body text uses deep forest; hairlines are forest at 16% opacity (no extra hues introduced).

## Functionality implemented against real Shopify data
Offer cards are product variants (price, compare-at, availability, auto "You save %"); selling plans appear only if the product
has them; add to cart posts to `/cart/add.js`, refreshes the cart drawer via the Sections API, quantity change/remove via
`/cart/change.js`; the delivery range is computed in the browser; the countdown only renders when a real end time is set.

## Verification actually performed
- Shopify's validator accepted every file with zero push errors (after fixing: a `for` loop containing a filter, schema names
  over 25 characters, header settings over 50 characters).
- Rendered the real product page in the store theme at 1440px and 390px. Section order matches the reference; layout stacks
  correctly on mobile with no horizontal overflow; empty claims stay hidden.
- **Not done:** a side-by-side pixel comparison against the reference, hover/animation timing checks, and interactive testing of
  add-to-cart / cart drawer (the product currently renders as unavailable, see below).

## Store findings
- The product renders **Unavailable / SOLD OUT** in this theme *and in the stock Horizon theme*. Admin shows 1,000 in stock
  at a location named "teemdrop", with the product published to Online Store, so the storefront is not treating that stock as
  sellable. Fix in Admin (inventory location / channel availability), not in the theme.
- The product has one variant (`BA8444`, $42.50). The Buy 1 / Buy 2 + 1 Free / Buy 3 + 2 Free offer cards read real variants, so
  create those variants (with compare-at prices for the auto "You save X%" text) to see the bundle ladder.
- The product is assigned the template suffix `usman-grass-revive-regrow`; the PDP is written to that template as well as `product.json`.
- Shopify blocked bulk deletion (`too_many_deletes`), so the store theme still contains Horizon's unused sections, snippets,
  assets and locales beneath the Nurtured Bloom files. They are inert but appear in the editor's "Add section" list. For a
  perfectly clean theme, zip this repository's root (excluding `docs/`) and upload it under Online Store → Themes → Add theme.
