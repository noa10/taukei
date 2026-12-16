// Keep the original ordered scenes available until motion is ready.
const story = document.querySelector('.steps')
if (story) story.dataset.motionReady = ''
const desktop = matchMedia('(min-width: 900px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)')
let dispose
let observer

function setup() {
  observer?.disconnect()
  dispose?.()
  dispose = undefined
  if (!story || !desktop.matches || !('IntersectionObserver' in window)) return

  observer = new IntersectionObserver(async ([entry], instance) => {
    if (!entry.isIntersecting) return
    instance.disconnect()
    try {
      const { animate } = await import('./motion.js')
      if (desktop.matches && instance === observer) dispose = animate(story)
    } catch {
      // Static cards still contain every step if the optional chunk fails.
      story.classList.remove('animated')
      story.querySelector('.stage')?.remove()
    }
  }, { rootMargin: '125px 0px' })
  observer.observe(story)
}
desktop.addEventListener('change', setup)
setup()
