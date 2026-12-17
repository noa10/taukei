const clamp = x => Math.max(0, Math.min(1, x))
const eased = t => t * t * (3 - 2 * t)

// Measure the paper window, never the piece moving inside it. The starting
// and ending states are a function of page position, not time or direction.
export function chapterProgress(kind, top, size, viewport, page) {
  if (kind === 'register') return clamp(page / Math.max(180, viewport * .41))
  const product = ['rounds','pickup','dockets','checklist'].includes(kind)
  const marker = top + (product ? Math.min(size * .8, 240) : Math.min(size * .28, 88))
  const entry = viewport * (product ? .82 : .96)
  return clamp((entry - marker) / Math.max(100, viewport * (product ? .74 : .51)))
}

// One reusable, position-driven cue for headings and card groups. The delay
// is a distance along the scroll, not a timer, so a row also rewinds in order.
export function beatProgress(top, height, viewport, order = 0) {
  const trigger = top + Math.min(Math.max(0, height) * .18, 72)
  return clamp((viewport * .94 - trigger - Math.min(3, order) * 22) / Math.max(100, viewport * .46))
}

export function mountReveals() {
  if (!('IntersectionObserver' in window)) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const scenes = new Map()
  const track = (anchor, options) => {
    if (anchor) scenes.set(anchor, { papers: [], last: -1, lastBeat: -1, ...scenes.get(anchor), ...options })
  }
  track(document.querySelector('.hero .counter'), { chapter: 'register' })
  for (const art of document.querySelectorAll('.offer-card-art')) {
    track(art, { papers: [art.firstElementChild].filter(Boolean) })
  }
  for (const [selector, chapter] of [
    ['.counter-art','rounds'],
    ['.direct-art','pickup'],
    ['.kitchen-art','dockets'],
    ['.setup-art','checklist'],
    ['.sales-paper','sales'],
    ['.scope-core','inclusions'],
    ['.tiles:has(+ .closing)','tear'],
  ]) {
    track(document.querySelector(selector), { chapter })
  }
  for (const step of document.querySelectorAll('.workflow-list > li')) track(step, { rule: true })

  for (const heading of document.querySelectorAll('.offer-heading,.design-section-head,.story-intro,.product-split > div:first-child')) {
    if (heading.querySelector('h2')) track(heading, { beat: 'site-beat', order: 0 })
  }
  for (const group of document.querySelectorAll('.feature-grid,.delivery-grid,.setup-scope,.design-grid,.related-strip')) {
    for (const [index, item] of [...group.children].entries()) {
      track(item, { beat: 'site-beat-card', order: index, status: item.classList.contains('delivery-card') })
    }
  }

  if (!scenes.size) return
  const near = new Set()
  const changed = new Set()
  let observer
  let pending = 0

  function paint(all = false) {
    pending = 0
    if (!observer || reduce.matches) return
    const viewport = window.innerHeight
    const page = Math.max(0, window.scrollY)
    const anchors = all ? [...scenes.keys()] : [...new Set([...near, ...changed])]
    changed.clear()
    // Batch reads before writing; chapters only alter presentation.
    const frame = anchors.map(anchor => {
      const scene = scenes.get(anchor)
      const { top, height: size } = anchor.getBoundingClientRect()
      const raw = scene.chapter ? chapterProgress(scene.chapter, top, size, viewport, page)
        : clamp((viewport * (scene.rule ? .89 : .98) - top -
          (scene.rule ? 0 : Math.min(size * .28, 88))) / Math.max(85, viewport * .46))
      const beat = scene.beat ? eased(beatProgress(top, size, viewport, scene.order)).toFixed(4) : null
      return [anchor, scene, eased(raw).toFixed(4), beat]
    })
    for (const [anchor, scene, progress, beat] of frame) {
      if (beat !== null && beat !== scene.lastBeat) {
        scene.lastBeat = beat
        anchor.style.setProperty('--beat', beat)
      }
      if (progress === scene.last) continue
      scene.last = progress
      if (scene.chapter) anchor.style.setProperty('--chapter', progress)
      if (scene.rule) anchor.style.setProperty('--scene-progress', progress)
      for (const paper of scene.papers) {
        paper.style.setProperty('--scene-progress', progress)
        paper.toggleAttribute('data-settled', progress === '1.0000')
      }
    }
  }

  function invalidate() {
    if (!observer || reduce.matches || pending) return
    pending = requestAnimationFrame(() => paint())
  }

  function refreshAll() {
    if (!observer) return
    if (pending) cancelAnimationFrame(pending)
    paint(true)
  }

  function setup() {
    observer?.disconnect()
    observer = undefined
    if (pending) cancelAnimationFrame(pending)
    pending = 0
    near.clear()
    changed.clear()
    for (const [anchor, scene] of scenes) {
      const enabled = !reduce.matches
      scene.last = -1
      scene.lastBeat = -1
      if (scene.chapter) {
        if (enabled) anchor.dataset.chapter = scene.chapter
        else {
          anchor.removeAttribute('data-chapter')
          anchor.style.removeProperty('--chapter')
        }
      }
      if (scene.beat) {
        anchor.classList.toggle(scene.beat, enabled)
        if (scene.status) anchor.classList.toggle('site-beat-status', enabled)
        if (!enabled) anchor.style.removeProperty('--beat')
      }
      if (scene.rule) {
        anchor.toggleAttribute('data-scene', enabled)
        if (!enabled) anchor.style.removeProperty('--scene-progress')
      }
      for (const paper of scene.papers) {
        paper.classList.toggle('scene-reveal', enabled)
        if (!enabled) {
          paper.removeAttribute('data-settled')
          paper.style.removeProperty('--scene-progress')
        }
      }
    }
    if (reduce.matches) return
    observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) near.add(target)
        else near.delete(target)
        changed.add(target)
      }
      invalidate()
    }, { rootMargin: '120px 0px' })
    for (const anchor of scenes.keys()) observer.observe(anchor)
    paint(true)
  }

  window.addEventListener('scroll', invalidate, { passive: true })
  window.addEventListener('resize', refreshAll, { passive: true })
  window.addEventListener('pageshow', refreshAll)
  document.fonts?.ready.then(refreshAll)
  reduce.addEventListener('change', setup)
  setup()
}
