# Tauke

Static restaurant POS landing page for [taukei.com](https://taukei.com/). Vite builds the contact links and illustrative screens into the HTML. Tailwind CSS v4 runs at build time. GSAP and ScrollTrigger load near the story on motion-enabled desktop layouts. All five steps are available without JavaScript.

## Local setup

Use Node 24 LTS and npm. Verified with Node 24.24.0 and npm 11.14.1 on Windows 10.

```sh
npm ci
npm test
npm run dev
```

Run `npm run build` to regenerate `dist/` and `npm run preview` to serve it. The static output is ignored by Git. Use an HTTP server at the domain root.

Edit [site.config.js](site.config.js) and rebuild. Set `whatsapp` to international digits such as the supplied `60136980328`. Replace a Malaysian number’s leading domestic zero with 60. Leave it empty to promote email everywhere. Enter the draft and subject as plain text. Keep the canonical URL’s trailing slash. Contact details are public.

## Pages

| URL | Product question |
| --- | --- |
| / | What does Tauke do during a lunch service? |
| /counter-table/ | How do the register, table QR and settlement work? |
| /direct-ordering/ | How can guests order ahead from my own website? |
| /kitchen-reports/ | What can staff see during service, and what can I check after closing? |
| /setup/ | What is part of the core setup and what needs to be scoped separately? |
| /design-language/ | What are Tauke’s brand, layout and interaction rules? See also [design.md](design.md). |

Vite outputs one static HTML file per URL. Serve the output at the domain root with directory index support for the nested URLs above; the site does not need an SPA rewrite. Open the direct URLs with npm run preview and check page titles, Product and Setup navigation, the offline FAQ deep link, and the illustrated order examples. Unit tests cover every route, shared contact links and the email-only fallback.

## Original single-page production checks

Before the product pages were added: three fresh Chrome runs per Lighthouse profile on 16 December 2026, using [Vite preview](http://127.0.0.1:4173/). Times are medians. Transfer sizes include headers and use decimal KB.

| Metric | Goal | Mobile | Desktop |
| --- | --- | ---: | ---: |
| Lighthouse Performance | 95–100 | 98 | 100 |
| First contentful paint | < 1 s | 0.757 s | 0.208 s |
| Largest contentful paint | < 1.5 s | 1.207 s | 0.308 s |
| Initial JavaScript, gzip | < 75 KB | 2.11 KB | 2.11 KB |
| Total initial transfer | < 500 KB | 106.41 KB | 106.41 KB |
| Scroll animation | 60 FPS | 59.83 | 59.19 first pass, 60 on repeat |

The first desktop scroll still dropped five frames. See [verification notes](docs/verification.md) for settings and limits, [product notes](docs/product-notes.md) for scope and source differences, and [artwork](docs/artwork.md) for assets and prompts.

## Owner launch checklist

1. Review the public contact details, example artwork, hardware and partner availability. Confirm the inbox works and test the native WhatsApp handoff on a real phone.
2. Import the repository in Vercel with the project root here. Select Node 24, install with `npm ci` and use the checked-in `vercel.json` for `npm run build` and `dist`. No backend or secrets are needed.
3. Check the preview on mobile and desktop. Verify compression, HTML revalidation, one-year immutable caching under `/assets/`, the social card, enquiry destinations and Lighthouse on the deployed URL.
4. When ready, publish, add `taukei.com` under Domains, apply the DNS records Vercel provides and verify HTTPS and the canonical URL. Publication, domain connection and DNS remain with the owner.
