# Tauke project overview

Tauke is a point-of-sale (POS) system for Malaysian restaurants and cafés. This repository contains the **public website for taukei.com**. It helps restaurant owners see how Tauke handles a busy lunch service, check what equipment they need and request a demo or quote.

The website uses sample orders and illustrated screens. Visitors can explore the examples, but the site does not take food orders, process payments or store restaurant records.

## How the website explains Tauke

The page follows four friends at Table 5 to show how a cashier can keep track of several orders and settle them in one payment.

1. **At the table**, the friends scan a QR code and order four plates of nasi lemak ayam for RM60 in their browser.
2. **In the kitchen**, staff see the ticket while the table is still unpaid.
3. **During lunch**, the friends add RM15 of teh ais and RM10 of cendol. The register groups all three orders under Table 5.
4. **At the counter**, one guest pays RM85 in cash. The cashier settles all three orders together, with a separate receipt for each.
5. **At closing**, the owner sees RM85 from Table 5 and RM15 from a separate takeaway order, bringing the day's sales to RM100.

## What owners can find out

- How Tauke supports pickup orders, menu changes, sold-out items, staff permissions and sales reports.
- Which printers, payment methods and delivery services need setup or approval, and which cash sales can work offline.
- How to request a quote by WhatsApp or email using their table count, equipment and ordering needs.

## How the site works

Vite builds a static page using HTML, JavaScript and Tailwind CSS. GSAP adds optional scroll animations on desktop. All five steps remain readable without JavaScript.

See the [README](README.md) to run or build the site, [site.config.js](site.config.js) to update enquiry links and [product notes](docs/product-notes.md) for the POS features and their limits.
