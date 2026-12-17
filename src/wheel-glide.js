// The Bakaris reference retains the full wheel delta and closes about 9.5%
// of the distance every 60 Hz frame. Ease the real scroll position, not a
// transformed page, so sticky, touch, focus, history and ScrollTrigger agree.
export const glideStep = (position, destination, elapsedMs) =>
  position + (destination - position) * -Math.expm1(-.006 * elapsedMs)

export function mountWheelGlide() {
  const pointer = matchMedia('(hover: hover) and (pointer: fine)')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let painted = scrollY
  let position = painted
  let destination = painted
  let frame = 0
  let last = null

  function interrupt() {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    last = null
    painted = position = destination = scrollY
  }

  function draw(now) {
    frame = 0
    if (document.hidden || reduce.matches || !pointer.matches || scrollY !== painted) {
      interrupt()
      return
    }
    const elapsed = last === null ? 1000 / 60 : Math.max(0, now - last)
    last = now
    position = glideStep(position, destination, elapsed)
    const pixel = Math.round(position)
    if (pixel !== Math.round(painted)) {
      scrollTo({ left: scrollX, top: pixel, behavior: 'instant' })
      painted = scrollY
      if (Math.abs(painted - pixel) > Math.max(1, 1 / devicePixelRatio)) { interrupt(); return }
    }
    if (pixel === Math.round(destination)) {
      last = null
      position = destination // Keep subpixel input for the next wheel packet.
    } else frame = requestAnimationFrame(draw)
  }

  function keepNative(el, deltaX) {
    if (!(el instanceof Element)) return true
    if (el.closest('input, select, textarea, [contenteditable], [data-native-scroll]')) return true
    if (document.querySelector('dialog[open], .compact-nav[open]')) return true
    for (let item = el; item && item !== document.body && item !== document.documentElement; item = item.parentElement) {
      const hasY = item.scrollHeight > item.clientHeight + 2
      const hasX = deltaX !== 0 && item.scrollWidth > item.clientWidth + 2
      if (!hasY && !hasX) continue
      const { overflowY, overflowX } = getComputedStyle(item)
      if ((hasY && /^(auto|scroll|overlay)$/.test(overflowY)) ||
          (hasX && /^(auto|scroll|overlay)$/.test(overflowX))) return true
    }
    return false
  }

  window.addEventListener('wheel', event => {
    const { deltaX, deltaY, deltaMode } = event
    if (!pointer.matches || reduce.matches || !event.cancelable || event.defaultPrevented ||
      event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.buttons ||
      !deltaY || !Number.isFinite(deltaY) || keepNative(event.target, deltaX)) {
      interrupt()
      return
    }
    const root = document.scrollingElement
    if (!root) return
    if (scrollY !== painted) interrupt()
    const unit = deltaMode === 1 ? 16 : deltaMode === 2 ? root.clientHeight : 1
    destination = Math.max(0, Math.min(root.scrollHeight - root.clientHeight, destination + deltaY * unit))
    event.preventDefault()
    if (Math.round(destination) === Math.round(painted)) {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      last = null
      position = destination
    } else if (!frame) frame = requestAnimationFrame(draw)
  }, { passive: false })

  window.addEventListener('scroll', () => { if (scrollY !== painted) interrupt() }, { passive: true })
  for (const name of ['pointerdown','touchstart','keydown','hashchange','popstate','resize','pageshow','pagehide']) {
    window.addEventListener(name, interrupt, { passive: true })
  }
  document.addEventListener('visibilitychange', interrupt)
  for (const capability of [pointer, reduce]) capability.addEventListener('change', interrupt)
}
