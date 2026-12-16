const clamp = x => Math.max(0, Math.min(1, x))

export function mountReveals() {
  if (!('IntersectionObserver' in window)) return
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const scenes = new Map()

  function track(anchor, targets, isRule = false) {
    if (targets.length) scenes.set(anchor, { targets, isRule, last: -1 })
  }

  for (const art of document.querySelectorAll('.offer-card-art')) {
    track(art, [art.firstElementChild].filter(Boolean))
  }
  for (const art of document.querySelectorAll('.product-art')) {
    track(art, [...art.querySelectorAll('.demo-paper,.collect-slip')])
  }
  for (const report of document.querySelectorAll('.sales-paper')) {
    track(report, [...report.querySelectorAll('.sales-lines')])
  }
  for (const step of document.querySelectorAll('.workflow-list > li')) track(step, [step], true)

  if (!scenes.size) return
  const near = new Set()
  const intersected = new Set()
  let observer
  let pending = 0

  function paint(all = false) {
    pending = 0
    if (reduce.matches) return
    const height = window.innerHeight
    const anchors = all ? [...scenes.keys()] : [...new Set([...near, ...intersected])]
    intersected.clear()
    // Batch geometry before CSS changes. Anchors do not move with their art.
    const work = anchors.map(anchor => {
      const scene = scenes.get(anchor)
      const { top, height: size } = anchor.getBoundingClientRect()
      const marker = top + (scene.isRule ? 0 : Math.min(size * .28, 88))
      const raw = clamp((height * (scene.isRule ? .89 : .98) - marker) / Math.max(85, height * .46))
      return [scene, raw]
    })
    for (const [scene, raw] of work) {
      if (raw === scene.last) continue
      scene.last = raw
      for (const [i, el] of scene.targets.entries()) {
        const lag = Math.min(.24, i * .15)
        const t = clamp((raw - lag) / (1 - lag))
        const progress = (t * t * (3 - 2 * t)).toFixed(4)
        el.style.setProperty('--scene-progress', progress)
        if (!scene.isRule) el.toggleAttribute('data-settled', t === 1)
      }
    }
  }

  function invalidate() {
    if (!observer || reduce.matches || pending) return
    pending = requestAnimationFrame(() => paint())
  }

  function setup() {
    observer?.disconnect()
    observer = undefined
    if (pending) cancelAnimationFrame(pending)
    pending = 0
    near.clear()
    intersected.clear()
    for (const scene of scenes.values()) {
      scene.last = -1
      for (const el of scene.targets) {
        el.classList.toggle('scene-reveal', !scene.isRule && !reduce.matches)
        el.toggleAttribute('data-scene', scene.isRule && !reduce.matches)
        if (reduce.matches) {
          el.removeAttribute('data-settled')
          el.style.removeProperty('--scene-progress')
        }
      }
    }
    if (reduce.matches) return
    observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) near.add(target)
        else near.delete(target)
        intersected.add(target)
      }
      invalidate()
    }, { rootMargin: '100px 0px' })
    for (const anchor of scenes.keys()) observer.observe(anchor)
    paint(true)
  }

  window.addEventListener('scroll', invalidate, { passive: true })
  window.addEventListener('resize', invalidate, { passive: true })
  window.addEventListener('pageshow', () => { if (observer) { if (pending) cancelAnimationFrame(pending); paint(true) } })
  reduce.addEventListener('change', setup)
  setup()
}
