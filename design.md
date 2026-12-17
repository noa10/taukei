# Tauke design language

Tauke is a restaurant POS and direct-ordering website for Malaysian operators. The brand is **Tauke**; the website address is **taukei.com**. The design should feel like a well-run lunch service: warm, clear, and quick to use.

The [visual guide](design-language/index.html) is served at `/design-language/`. Shared tokens in [src/style.css](src/style.css) are the source of truth. Update this document and the page when the system changes.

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

- The shared wrapper is capped at **1320px**. Gutters use `clamp(24px, 6vw, 96px)` and standard section padding uses `clamp(68px, 7.5vw, 120px)`.
- Pair an editorial heading with a short intro, then show one workflow or group of cards. Stack in reading order rather than shrinking desktop content to fit a phone.
- Use a pandan pill for the main action, an outline pill for a peer action, and an underlined link for quieter navigation. Keep keyboard focus visible. Use native disclosure for short FAQs.
- Paper cards and tickets use a light surface, a quiet border and rounded corners. Pair labels with status text; don't ask readers to learn a color legend.
- Use the existing desktop masthead and mobile capsule. Place an in-page index in normal flow so it doesn't fight the masthead. Test fragment links with the bar both visible and hidden.

## Motion and input

- Scroll-linked scenes advance as the visitor scrolls down, hold when scrolling stops, and rewind up. Don't require a click or autoplay the story.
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
