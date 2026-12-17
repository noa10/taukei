import { pages, productRoutes } from './pages.js'

const escape = value => value.replace(/[&<>\x22]/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;',
}[char]))

function productLink(path, route, className = '') {
  const classAttr = className ? ` class="${className}"` : ''
  const active = path === route ? ' aria-current="page"' : ''
  return `<a href="${path}"${classAttr}${active}>${escape(pages[path].label)}</a>`
}

export function layout(config, route, contact, logo) {
  const page = pages[route]
  if (!page) throw Error('Unknown Tauke route ' + route)
  const canonical = escape(new URL(route, config.canonical).href)
  const cover = escape(new URL('tauke-forest-social.jpg', config.canonical).href)
  const homeLabel = route === '/' ? ' aria-current="page"' : ''
  const productActive = productRoutes.includes(route) ? ' product-active' : ''

  const productMenu = id => `<details id="${id}" class="product-nav${productActive}">
    <summary aria-controls="${id}-links">Product</summary>
    <div class="product-links" id="${id}-links">${productRoutes.map(path => productLink(path, route)).join('')}</div>
  </details>`
  const destinations = `<a class="top-link" href="/#how">See it in action</a>
    ${productLink('/setup/', route, 'top-link')}
    ${contact.primary}`

  return {
    head: `<meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escape(page.title)}</title>
    <meta name="description" content="${escape(page.description)}">
    <link rel="canonical" href="${canonical}">
    <meta name="theme-color" content="#FAF7ED">
    <link rel="icon" href="/tauke-receipt-icon.svg" type="image/svg+xml">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="Tauke">
    <meta property="og:url" content="${canonical}">
    <meta property="og:title" content="${escape(page.socialTitle || page.title)}">
    <meta property="og:description" content="${escape(page.socialDescription || page.description)}">
    <meta property="og:image" content="${cover}">
    <meta property="og:image:alt" content="The Tauke receipt logo next to a register with an illustrative Table 5 order.">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="preload" href="/src/fonts/fraunces.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="preload" href="/src/fonts/dm-sans.woff2" as="font" type="font/woff2" crossorigin>
    <link rel="stylesheet" href="/src/style.css">
    <script type="module" src="/src/main.js"></script>`,
    header: `<a class="skip" href="#main">Skip to content</a>
    <header class="masthead">
      <div class="nav-frame">
        <a class="logo" href="/" aria-label="Tauke home"${homeLabel}>${logo}</a>
        <nav class="site-nav wide-nav" aria-label="Main">
          ${productMenu('product-wide')}
          ${destinations}
        </nav>
        <details class="compact-nav" id="menu-compact">
          <summary class="menu-toggle" aria-controls="compact-links"><span class="sr-only">Menu</span><span class="nav-glyph" aria-hidden="true"></span></summary>
          <nav class="site-nav compact-panel" id="compact-links" aria-label="Main">
            <div class="menu-caption" aria-hidden="true">Menu</div>
            ${productMenu('product-compact')}
            ${destinations}
          </nav>
        </details>
      </div>
    </header>`,
    footer: `<footer class="site-footer">
      <div class="wrap footer-layout">
        <div class="footer-brand">
          <a class="logo" href="/" aria-label="Tauke home"${homeLabel}>${logo}</a>
          <p>Restaurant POS for Malaysian restaurants and cafés.</p>
          ${contact.address}
        </div>
        <nav class="footer-nav" aria-label="Explore Tauke">
          <div><span>Product</span>${productRoutes.map(path => productLink(path, route)).join('')}</div>
          <div><span>Planning</span>${productLink('/setup/', route)}<a href="/#faq">FAQ</a><a href="/#how">Follow Table 5</a>${productLink('/design-language/', route)}</div>
        </nav>
      </div>
    </footer>`,
    closing: `<div class="tiles" aria-hidden="true"></div>
      <section class="closing text-center" aria-labelledby="contact-title">
        <h2 id="contact-title">Let’s talk about your restaurant</h2>
        <p>Tell us how you take orders today, request a quote or arrange a demo ${contact.contact}.</p>
        ${contact.actions}
      </section>`,
  }
}
