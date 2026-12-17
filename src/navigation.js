const masthead = document.querySelector('.masthead')
const desktop = matchMedia('(min-width: 48rem)')
const desktopPointer = matchMedia('(hover: hover) and (pointer: fine)')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const easing = 'cubic-bezier(.22,.78,.18,1)'

// These are ordinary HTML disclosures without JavaScript. Enhance their
// transition, hover and dismissal without adding a custom menu role.
function disclosure(id, kind, settleClosed) {
  const details = document.getElementById(id)
  const [summary, panel] = details.children
  let towardOpen = details.open
  let effect
  const fold = kind === 'tray'
  const accordion = kind === 'list'
  const named = fold ? summary.querySelector('.sr-only') : null

  function commit(open) {
    details.open = open
    panel.inert = false
    details.removeAttribute('data-closing')
    panel.style.removeProperty('overflow')
    if (!open) settleClosed?.()
  }

  function set(open, { returnFocus = false, animate = true } = {}) {
    if (returnFocus) summary.focus({ preventScroll: true })
    if (open === towardOpen && (!effect || animate)) return
    towardOpen = open
    const smooth = animate && !reduce.matches && typeof panel.animate === 'function'
    const property = fold ? 'clipPath' : accordion ? 'height' : 'transform'
    const hidden = { opacity: 0, [property]: fold ? 'inset(0 0 100% 0)' : accordion ? '0px' : 'translateY(-8px)' }
    const shown = { opacity: 1, [property]: fold ? 'inset(0)' : accordion ? '' : 'translateY(0)' }
    let start = hidden
    if (smooth && details.open) {
      const style = getComputedStyle(panel)
      const visibleValue = accordion ? panel.getBoundingClientRect().height + 'px' : style[property]
      start = { opacity: style.opacity, [property]: visibleValue === 'none' ? shown[property] : visibleValue }
    }
    effect?.cancel()
    effect = undefined
    if (named) named.textContent = open ? 'Close menu' : 'Menu'
    if (!smooth) { commit(open); return }
    details.open = true
    details.toggleAttribute('data-closing', !open)
    panel.inert = !open
    if (accordion) {
      shown.height = panel.scrollHeight + 'px'
      panel.style.overflow = 'clip'
    }
    effect = panel.animate([start, open ? shown : hidden], {
      duration: open ? (fold ? 360 : 230) : 180, easing, fill: 'both',
    })
    const thisEffect = effect
    effect.onfinish = () => {
      if (effect !== thisEffect) return
      commit(open)
      thisEffect.cancel()
      effect = undefined
    }
  }

  summary.addEventListener('click', event => {
    event.preventDefault()
    set(!towardOpen)
  })
  return { details, summary, panel, set, isOpen: () => towardOpen }
}

const flyout = disclosure('product-wide', 'flyout')
const product = disclosure('product-compact', 'list')
const mobile = disclosure('menu-compact', 'tray', () => product.set(false, { animate: false }))
const plainClick = e => e.button === 0 && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey

flyout.details.addEventListener('pointerenter', e => {
  if (desktop.matches && desktopPointer.matches && e.pointerType === 'mouse') flyout.set(true)
})
flyout.details.addEventListener('pointerleave', e => {
  if (e.pointerType === 'mouse' && !flyout.panel.contains(document.activeElement)) flyout.set(false)
})
document.addEventListener('pointerdown', e => {
  if (!flyout.details.contains(e.target)) flyout.set(false)
  if (!masthead.contains(e.target)) mobile.set(false)
})
document.addEventListener('focusin', e => {
  if (!flyout.details.contains(e.target)) flyout.set(false, { animate: false })
  if (!masthead.contains(e.target)) mobile.set(false, { animate: false })
  else masthead.removeAttribute('data-hidden')
})
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || e.defaultPrevented) return
  const active = desktop.matches ? flyout : product.isOpen() ? product : mobile
  if (!active.isOpen()) return
  e.preventDefault()
  active.set(false, { returnFocus: true })
})
masthead.addEventListener('click', e => {
  if (!e.target.closest('a[href]') || !plainClick(e)) return
  const inMenu = mobile.panel.contains(e.target)
  if (inMenu) mobile.set(false, { returnFocus: true })
  else flyout.set(false)
})

let tick = 0
let previousY = Math.max(0, scrollY)
let turningPoint = previousY
let direction = 0

function paintHeader() {
  tick = 0
  const now = Math.max(0, scrollY)
  masthead.toggleAttribute('data-scrolled', now > 8)
  if (!desktop.matches || now <= 3 || masthead.contains(document.activeElement)) {
    masthead.removeAttribute('data-hidden')
    turningPoint = now
    direction = 0
  } else if (now !== previousY) {
    const step = Math.sign(now - previousY)
    if (step !== direction) turningPoint = previousY
    direction = step
    if (Math.abs(now - turningPoint) >= (step > 0 ? 9 : 7)) {
      const hide = step > 0 && now > 8
      masthead.toggleAttribute('data-hidden', hide)
      if (hide) flyout.set(false, { animate: false })
    }
  }
  previousY = now
}

function restoreHeader() {
  if (tick) cancelAnimationFrame(tick)
  previousY = turningPoint = Math.max(0, scrollY)
  direction = 0
  masthead.removeAttribute('data-hidden')
  paintHeader()
}

window.addEventListener('scroll', () => {
  if (!tick) tick = requestAnimationFrame(paintHeader)
}, { passive: true })
desktop.addEventListener('change', () => {
  if (masthead.contains(document.activeElement)) masthead.querySelector('.logo').focus({ preventScroll: true })
  flyout.set(false, { animate: false })
  mobile.set(false, { animate: false })
  restoreHeader()
})
reduce.addEventListener('change', () => {
  if (!reduce.matches) return
  for (const item of [flyout, product, mobile]) item.set(item.isOpen(), { animate: false })
})
window.addEventListener('pageshow', restoreHeader)
restoreHeader()
