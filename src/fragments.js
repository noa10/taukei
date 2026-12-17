// Let the browser own navigation and Back/Forward positions. Opening the
// answer before its native fragment jump also supports browsers that do not
// automatically expand <details> around a target.
const answer = document.querySelector('#offline')
if (answer) {
  const closedParent = answer.closest('details')
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
    const link = e.target.closest('a[href="#offline"], a[href="/#offline"]')
    if (!link) return
    closedParent.open = true
    if (location.hash === '#offline') answer.scrollIntoView({ block: 'start' })
  })
  window.addEventListener('hashchange', () => {
    if (location.hash === '#offline') closedParent.open = true
  })
  if (location.hash === '#offline' && !closedParent.open) {
    closedParent.open = true
    if (performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
      answer.scrollIntoView({ block: 'start' })
    }
  }
}
