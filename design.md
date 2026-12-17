# Tauke design language

Tauke is a restaurant POS and direct-ordering website for Malaysian operators. The brand is **Tauke**; the website address is **taukei.com**. The design should feel like a well-run lunch service: warm, clear, and quick to use.

The [visual guide](design-language/index.html) is served at `/design-language/`. [public/tauke-pos.css](public/tauke-pos.css) defines the shared tokens and register controls. [src/style.css](src/style.css) imports it for every page. The guide follows the Bakaris Labs section structure with Tauke’s own receipt mark, type, palette and restaurant examples. Update the tokens, this document and the guide together.

## Using the system in a POS

1. Include [tauke-pos.css](public/tauke-pos.css) in the application bundle. The same file is available at `/tauke-pos.css` in the static build. Keep it with the app so the register can render offline. It needs no Tailwind, site JavaScript or global reset.
2. Bundle [DM Sans](src/fonts/dm-sans.woff2) and [Fraunces](src/fonts/fraunces.woff2) with their [licenses](public/licenses/). Use the two `@font-face` declarations in [src/style.css](src/style.css) with paths relative to your bundle. Set the register text to `var(--font-sans)`. Reserve `var(--font-serif)` for editorial headings. The system falls back to Arial and Georgia if the fonts cannot load.
3. Start with the HTML in [Components](design-language/index.html#components). Connect controls to the register’s order and payment data. The guide uses fictional orders and local state. Its [example logic](src/design-language.js) neither takes payments nor persists orders.

| Pattern | Shared CSS | Use |
| --- | --- | --- |
| Ticket | `.pos-ticket`, `.pos-row`, `.pos-total`, `.pos-amount` | Keep tabular RM amounts aligned and together on a single line. Add `.pos-total` to the last row. |
| Action | `.pos-button`, `.pos-button.pos-primary` | Use a native button. Render a single primary action and a visible alternative such as Reset. Move focus to the next control when disabling the current one. |
| Form | `.pos-field`, `.pos-choice` | Pair the field with a label and associated feedback. Wrap a native radio or checkbox in a choice label. Use `aria-invalid="true"` when validation fails. |
| Status | `.pos-badge`, `.pos-progress` | Name each state. Badges take `data-tone="pending"`, `"ready"` or `"error"`. Pair a native progress bar with a visible label. |

For QR transfers, choosing the method means **Awaiting transfer**. Only an explicit guest claim moves it to **Payment claimed**. Staff check the amount in the merchant account before recording it as paid. The example receipt is a separate cash specimen.

| Token | Value and purpose |
| --- | --- |
| `--pos-space-1`, `-2`, `-3`, `-4`, `-6` | 4, 8, 12, 16 and 24px. Leave at least 8px between actions. |
| `--pos-target`, `--pos-focus` | 48px minimum control height and a 3px pandan ring. Use mint on dark surfaces. |
| `--pos-radius`, `--pos-panel`, `--pos-pill` | 8px for fields, 16px for tickets and 100px for actions. |
| `--pos-label`, `--pos-text`, `--pos-total` | 0.875rem, 1rem and 1.5rem. Respect system text size. |
| `--pos-press`, `--pos-action`, `--pos-ticket` | 120ms press, 170ms colour change, 420ms receipt example. Keep actions available during feedback and show the final state with reduced motion. |

## Principles

- **Show the work.** Tell a story from menu to kitchen to receipt. Use an actual product screen with fictional data when showing what the product looks like.
- **Clarity before motion.** The copy, ordering sequence and controls must make sense with JavaScript off, motion reduced, or a still frame.
- **Be exact about scope.** Separate what Tauke supports today from what depends on account setup, coverage or approval, and what is only planned.

## Identity and typography

Use the [approved receipt wordmark](src/media/tauke-receipt-logo.svg) and [receipt icon](public/tauke-receipt-icon.svg). Keep their geometry, proportions and original pandan, mint and ink fills. Place the wordmark on a calm light surface; give it space. Use the icon at small sizes instead of squeezing the full wordmark. Old concepts under `design/logo-options/` are not the current identity.

| Role | Rule |
| --- | --- |
| Display and headings | Fraunces 575, fallback Georgia. Use a compact line height (~1.04) and a fluid size. Keep one H1 per page. |
| Text and controls | DM Sans 400–800, fallback Arial. Body copy generally 17–21 px; keep instructional headings and button labels short. |
| Numbers and status | Keep amounts easy to compare and use explicit units (e.g. RM85.00). Pair color with written status. |
| Voice | Use sentence case and plain Malaysian English. Prefer “Ready for pickup”, “Table 5”, or “Check your merchant account” over internal technical labels. |

## Color tokens

| Token | Hex | Use |
| --- | --- | --- |
| `--color-cream` | `#FAF7ED` | Main page background |
| `--color-ink` | `#092718` | Strong text and logo wordmark |
| `--color-pandan` | `#005A35` | Primary buttons, links and focus |
| `--color-mint` | `#72F3AE` | Highlight behind dark text; never the only status signal |
| `--color-paper` | `#FFFEFA` | Cards, tickets and light navigation surfaces |
| `--color-sage` | `#E6EFE5` | Alternating sections and supporting surfaces |

Use white on pandan, ink on cream or mint, and `--body-ink` on light surfaces. Use `--line` for quiet boundaries and `--line-strong` where a stronger separator is needed. Check contrast with the actual background.

## Layout and components

- The shared wrapper is capped at **1320px**. Gutters default to `clamp(24px, 6vw, 96px)`, change to 4.6vw at 900–1160px and use 5vw at 520px and below. Standard section padding uses `clamp(68px, 7.5vw, 120px)`.
- Pair an editorial heading with a short intro, then show one workflow or group of cards. Stack in reading order rather than shrinking desktop content to fit a phone.
- Use a pandan pill for the main action, an outline pill for a peer action, and an underlined link for quieter navigation. Keep keyboard focus visible. Use native disclosure for short FAQs.
- Paper cards and tickets use a light surface, a quiet border and rounded corners. Pair labels with status text; don't ask readers to learn a color legend.
- Use the existing desktop masthead and mobile capsule. The numbered guide index sticks below the masthead and moves to the top when the desktop masthead hides. Keep all six native fragment links reachable by keyboard and touch.

## Motion and input

- Keep scroll-linked scenes on the website. They advance as the visitor scrolls down, hold when scrolling stops and rewind up. The POS uses direct actions and immediate feedback.
- Animate the change that matters: a ticket arrives, a pickup slip shifts into place, or a settlement total resolves. Section headings settle by up to 8px; card rails and delivery badges follow scroll position, with a 22px stagger between cards (capped at three). Keep copy readable and card boxes in place. Don't distort authentic POS pixels or delay important information.
- The navigation and footer wordmarks lift 3px, turn 2° and scale to 103.5% on fine-pointer hover or keyboard focus. The 280ms transition uses the shared navigation easing and reverses on exit; the SVG artwork and hit area stay unchanged. Touch does not trigger hover motion.
- Desktop wheel glide eases the actual scroll position; touch and keyboard remain native. Shared navigation uses 230ms/360ms timing and `cubic-bezier(.22,.78,.18,1)` for snap and settle.
- Honor reduced motion and retain meaningful HTML at rest and with JavaScript disabled. Check menu keyboard controls, Back/Forward, fragment links, narrow widths and readable zoom.

## Imagery, data and product claims

- Use local responsive WebP for restaurant images and reserve their dimensions. Use descriptive alternatives for instructional screenshots, and empty alternatives for decorative images.
- Label captured app screens as **demo data**, and generated atmosphere as **illustrative**. Never use personal data, signed-in controls or live order records in marketing assets. See [POS capture notes](docs/pos-capture.md).
- Keep Table 5 consistent: RM60 + RM15 + RM10 = RM85 across three unpaid rounds. A paid status is not proof of a bank transfer.
- GrabFood is supported subject to eligibility and setup. Lalamove is a separate optional courier for direct orders. foodpanda and ShopeeFood are planned, not available. Direct ordering avoids marketplace commission on those orders, not courier or payment-processing fees. [Provider marks](docs/delivery-platform-assets.md) identify services, not endorsements.

## Before shipping

Run `npm test` and `npm run build`. Open `/design-language/` and its deep links directly. Check keyboard, reduced motion, no-JS, desktop and a narrow phone layout. Keep any new claims, logo usage or authentic screenshots in step with their source and approval.
