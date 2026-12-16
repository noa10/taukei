const header = document.querySelector('header')
const menu = header.querySelector('button')
const links = header.querySelector('nav')
const narrow = matchMedia('(max-width: 899px)')

function toggle(open) {
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
}

function layout() {
  toggle(false)
  menu.hidden = !narrow.matches
  header.classList.toggle('enhanced', narrow.matches)
  // Place the expanded navigation immediately after its trigger in the tab order.
  if (narrow.matches) menu.after(links)
  else header.querySelector('.logo').after(links)
}

layout()
narrow.addEventListener('change', layout)
menu.addEventListener('click', () => toggle(menu.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggle(false)
})
header.addEventListener('focusout', e => {
  if (e.relatedTarget && !header.contains(e.relatedTarget)) toggle(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggle(false)
    menu.focus()
  }
})

const offline = document.querySelector('#offline')
function revealAnswer() {
  if (location.hash === '#offline') offline.open = true
}
window.addEventListener('hashchange', revealAnswer)
revealAnswer()
