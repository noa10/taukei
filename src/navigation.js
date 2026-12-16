const header = document.querySelector('header')
const menu = header.querySelector('.menu-toggle')
const links = header.querySelector('.site-nav')
const product = links.querySelector('.product-nav')
const narrow = matchMedia('(max-width: 899px)')

function toggle(open) {
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
  if (!open) product.open = false
}

function layout() {
  const focusWasInLinks = links.contains(document.activeElement)
  const focusWasOnMenu = document.activeElement === menu
  toggle(false)
  menu.hidden = !narrow.matches
  header.classList.toggle('enhanced', narrow.matches)
  if (narrow.matches) {
    menu.after(links)
    if (focusWasInLinks) menu.focus()
  } else {
    header.querySelector('.logo').after(links)
    if (focusWasOnMenu) product.querySelector('summary').focus()
  }
}

layout()
narrow.addEventListener('change', layout)
menu.addEventListener('click', () => toggle(menu.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', e => {
  if (!header.contains(e.target)) toggle(false)
  else if (!product.contains(e.target) && !menu.contains(e.target)) product.open = false
  if (links.contains(e.target) && e.target.closest('a') && narrow.matches) toggle(false)
})
header.addEventListener('focusout', e => {
  if (e.relatedTarget && !header.contains(e.relatedTarget)) toggle(false)
  else if (e.relatedTarget && !product.contains(e.relatedTarget)) product.open = false
})
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return
  if (product.open && product.contains(document.activeElement)) {
    product.open = false
    product.querySelector('summary').focus()
    e.preventDefault()
  } else if (menu.getAttribute('aria-expanded') === 'true') {
    toggle(false)
    menu.focus()
    e.preventDefault()
  }
})

const offlineAnswer = document.querySelector('#offline')
if (offlineAnswer) {
  const offline = offlineAnswer.closest('details')
  // The nested fragment opens natively where supported. Open before navigation as a fallback.
  for (const link of document.querySelectorAll('a[href="#offline"], a[href="/#offline"]')) {
    link.addEventListener('click', e => {
      if (!e.defaultPrevented && e.button === 0 && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        offline.open = true
      }
    })
  }
  function revealAnswer() {
    if (location.hash !== '#offline' || offline.open) return
    offline.open = true
    offlineAnswer.scrollIntoView({ block: 'start' })
  }
  window.addEventListener('hashchange', revealAnswer)
  revealAnswer()
}
