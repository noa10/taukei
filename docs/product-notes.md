# Product notes for the site owner

The marketing page uses original, illustrative screens. These notes and source names stay outside the public build. Verification was by code and documentation review. No restaurant data, credentials, customer records, live transactions or private branding were used on the site.

## Evidence and boundaries

Reviewed the local reference checkout at commit `20b87c86aba6e88d5b56af7f3d657aa2056370a3` alongside the 12-page *Mad Krapow POS Restaurant Owner’s Guide*. The reference was read-only. Pages 2–10 describe restaurant workflows. Pages 11–12 include provisional sales and roadmap material. Only the supported subset appears on the site.

| Status | Capabilities |
| --- | --- |
| Current service | One restaurant per deployment. Web and merchant POS, dine-in, table management, takeaway, browser ordering at a table without an account, kitchen queue, cash and staff-handled QR, grouped settlement, dockets and receipts. |
| Current management | Menu and modifiers, sold-out controls, discounts, staff roles, merchant controls, device alerts, payment review, date filters, revenue, order counts by channel, top items and CSV export. |
| Direct ordering | Branded web menu, pickup, customer accounts and order tracking. Bulk orders follow an enquiry and approval process. A customer mobile app is scoped separately. |
| Requires preparation or partners | Compatible ESC/POS network printers and local printing setup. Sign-in, local storage and a current cache for eligible offline sales. Configure DuitNow QR. Stripe cards and Billplz FPX need merchant onboarding. Delivery and Lalamove booking depend on setup and availability. GrabFood needs partner approval. |
| Withheld | Paused Telegram and on-hold WhatsApp ordering pilots. No promises of automated bulk payments, bank verification, central multi-outlet controls, inventory costing, split bills, guaranteed riders, unapproved pricing or performance gains. WhatsApp links are only for project enquiries. |

## Where the examples differ from shorthand descriptions

- **Kitchen.** The guide's general status sequence includes Accepted. In `apps/web/src/lib/orders/kitchen.ts` a pending dine-in order already appears in the queue. The normal preparation steps in `apps/web/src/lib/orders/transition-ui.ts` apply to paid tickets. `docs/order-status-spec.md` reserves Accepted for bulk approval. The separate paid takeaway #103 demonstrates Preparing and Ready while Table 5 remains unpaid.
- **Payment and printing.** In `supabase/migrations/060_pos_settle_snapshot.sql` one collection settles the selected orders with separate payment records. `apps/web/src/lib/printing/dispatch.ts` handles printing per order. The example shows one RM85 cash collection and receipts #104–106. The large total is a summary.
- **Table payment claims.** The public table payment handler at `apps/web/src/app/api/public/table-orders/[id]/pay/route.ts` can record a customer declaration as paid. The restaurant must check the actual transfer. The status alone cannot confirm bank receipt.
- **Offline.** Follow `docs/runbooks/offline-pos.md`. Prepare the signed-in device and cache online. Record only new cash takeaway or eligible new cash dine-in orders for known cached tables. Check occupancy and save locally before taking cash. Existing tickets, table changes, bookings, electronic payments and live data need a connection. Reconnect, sync pending orders and reconcile the original references against the till.
- **Reports.** The table order procedure in `supabase/migrations/20261105184658_atomic_table_qr_order.sql` sets the order source to web. `supabase/migrations/20261127150000_analytics_range_items.sql` counts orders by source. Table 5 adds three Web orders and RM85. The separate RM15 counter takeaway makes the illustrated day RM100. The phone highlights Table 5’s contribution. The screens summarise sales and order details, without promising a dedicated per-table analytics filter.

The hierarchy was informed by a desktop and mobile review of [Owner.com](https://www.owner.com/). The persistent contact action and short captions carry over as design ideas. The typography, counter scene, story and branding are Tauke’s own.
