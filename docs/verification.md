# Verification on 16 December 2026

A clean `npm ci` installed the locked packages with Node 24.24.0 and npm 11.14.1. The three Node tests passed. Both `npm run dev` on port 5173 and `npm run preview` on port 4173 served the page. All measurements below used the output of `npm run build` on http://127.0.0.1:4173/ in Chrome 159.0.8154.59 on Windows 10, Intel i7-7700K and GeForce GTX 1070.

## Lighthouse

Lighthouse 13.8.0 ran in six new headless Chrome sessions with storage reset. Simulated throttling used the standard mobile and desktop presets. Each metric's median is reported in the README.

| Profile | Performance | FCP (ms) | LCP (ms) | CLS |
| --- | --- | --- | --- | --- |
| Mobile | 98 / 97 / 98 | 762 / 757 / 757 | 1212 / 1207 / 1207 | 0 / 0 / 0 |
| Desktop | 100 / 100 / 100 | 205 / 208 / 209 | 305 / 308 / 309 | 0 / 0 / 0 |

- Mobile emulated Moto G Power at 412 × 823, DPR 1.75, 150 ms RTT, 1,638.4 Kbps and 4× CPU slowdown.
- Desktop used 1350 × 940, DPR 1, 40 ms RTT, 10,240 Kbps and 1× CPU.
- All six runs also scored 100 for automated accessibility and SEO, including the contrast check. This does not establish full accessibility conformance.

## Network and scroll

Chrome DevTools Protocol Network recorded fresh contexts at both viewport sizes with caching disabled, no throttling, no interaction, through network idle plus 1.8 s. Each loaded 13 responses including both favicon requests and the browser’s early load of the larger rice illustration. Summed `Network.loadingFinished.encodedDataLength` was 106,413 bytes for each, including 2,111 bytes of JavaScript. Both profiles chose the 768 px WebP. Vite preview served gzip for HTML, CSS, JavaScript and the wordmark. WebP, WOFF2 and the small favicon were transferred as stored. The desktop animation import starts within 125 px of the steps. Taller viewports can fetch it earlier.

A separate Chrome performance trace followed a 6.2 s scroll from the story heading through the last step. The script advanced the native scroll position each animation frame. FPS below measures callback cadence. Chrome’s DroppedFrame events were counted separately within the scroll interval. These tests used unthrottled headless Chrome at DPR 1 with a roughly 16.67 ms frame interval.

| Viewport | Average FPS | DroppedFrame events | Longest interval |
| --- | ---: | ---: | ---: |
| Desktop 1440 × 900, first pass | 59.19 | 5 | 100 ms |
| Desktop 1440 × 900, repeat | 60.00 | 0 | 16.9 ms |
| Mobile 375 × 812, stacked | 59.83 | 2 | 33.2 ms |

An earlier desktop pass averaged 55.16 FPS with 31 drops. Simplifying composited layers, shadows and blending improved the result. A first-pass hitch remains. The network and scroll tests are separate from simulated Lighthouse performance.

## Interaction checks

- Inspected the production page at 375, 768, 1024 and 1440 px. Verified the sticky scene ends before Features and the captions work in both scroll directions. The narrow header also passed checks at 320 and 360 px. No horizontal page overflow or unexpected console errors appeared.
- Tested keyboard focus, skip link, mobile menu, Escape, anchors, all ten disclosures, offline deep link, reduced motion, resizing across breakpoints, JavaScript disabled and a blocked motion chunk.
- Opened the header, hero and closing WhatsApp actions on desktop and emulated mobile. WhatsApp’s landing page displayed the supplied +60 13-698 0328 and the exact enquiry text each time. No messages sent. All email links used the requested address and subject. A separate build with an empty number displayed three primary email actions and no chat links at all four widths, even without JavaScript.
- **Untested** on physical phones, in native messaging and mail clients, and on the production CDN. No public deployment or DNS change was performed. Confirm field performance, the deployed headers and the social preview after deployment.
