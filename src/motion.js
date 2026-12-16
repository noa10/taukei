import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)
export function animate(story) {
  const scenes = [...story.querySelectorAll('.scene')]
  const stage = document.createElement('div')
  stage.className = 'stage'
  stage.setAttribute('aria-hidden', 'true')
  // Keep the descriptive originals in reading order and clone only the visuals.
  stage.append(...scenes.map(scene => scene.cloneNode(true)))
  story.prepend(stage)
  story.classList.add('animated')

  const ctx = gsap.context(() => {
    const panels = [...stage.children]
    gsap.set(panels.slice(1), { opacity: 0, y: 25 })
    const timeline = gsap.timeline({
      defaults: { ease: 'power1.inOut', duration: .22 },
      scrollTrigger: {
        trigger: story,
        start: 'top 54%',
        end: 'bottom 54%',
        scrub: .2,
        invalidateOnRefresh: true,
      },
    })
    timeline.to({}, { duration: panels.length })
    panels.forEach((panel, i) => {
      if (i) timeline.to(panels[i - 1], { opacity: 0, y: -28 }, i - .11)
        .to(panel, { opacity: 1, y: 0 }, i - .11)
    })
    const handoff = panels[0].querySelector('.handoff-stub')
    if (handoff) timeline.from(handoff, { y: 16, opacity: .6 }, .61)
    timeline.from(panels[1].querySelector('.ticket'), { x: 80, opacity: 0 }, 1.13)
      .from(panels[1].querySelector('.progression span:last-child'), { scale: .68, opacity: 0 }, 1.27)
      .from(panels[2].querySelectorAll('.order-row:not(:nth-child(2))'), { x: 48, opacity: 0, stagger: .14 }, 2.12)
      .to(panels[2].querySelectorAll('.order-row'), { yPercent: i => (1 - i) * 100, opacity: 0, scale: .86 }, 2.78)
      .from(panels[3].querySelectorAll('.slip'), { y: -38, rotation: 0, opacity: 0, stagger: .08 }, 3.17)
      .from(panels[4].querySelector('.sale'), { y: 18, opacity: 0 }, 4.12)
  }, stage)

  return () => {
    ctx.revert()
    stage.remove()
    story.classList.remove('animated')
  }
}
