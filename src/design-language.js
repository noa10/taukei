const byId = id => document.getElementById(id)

// Keep native fragment navigation and history. Scroll only the strip when
// the current section moves beyond the visible links on a small screen.
const links = [...document.querySelectorAll('.design-index a')]
const sections = links.map(link => byId(link.hash.slice(1)))
const strip = document.querySelector('.design-index ol')
const masthead = document.querySelector('.masthead')
let active
function highlight() {
  const line = masthead.offsetHeight + strip.offsetHeight + 16
  const next = links[sections.findLastIndex(section => section.getBoundingClientRect().top <= line)]
  if (next === active) return
  active?.removeAttribute('aria-current')
  active = next
  if (!next) return
  next.setAttribute('aria-current', 'location')
  if (strip.matches(':focus-within')) return
  const { left, right } = next.getBoundingClientRect()
  const bounds = strip.getBoundingClientRect()
  if (left < bounds.left + 16 || right > bounds.right - 16) {
    strip.scrollLeft += (left + right - bounds.left - bounds.right) / 2
  }
}
window.addEventListener('scroll', highlight, { passive: true })
window.addEventListener('resize', highlight)
highlight()

// Leave the three ticket examples visible when scripting is unavailable.
const tablist = document.querySelector('.guide-tabs')
const tabs = [...tablist.querySelectorAll('button')]
const panels = tabs.map(tab => byId(tab.getAttribute('aria-controls')))
function showView(selected) {
  tabs.forEach((tab, index) => {
    const current = tab === selected
    tab.setAttribute('aria-selected', String(current))
    tab.tabIndex = current ? 0 : -1
    panels[index].hidden = !current
  })
}
tabs.forEach((tab, index) => {
  panels[index].setAttribute('role', 'tabpanel')
  panels[index].setAttribute('aria-labelledby', tab.id)
  panels[index].tabIndex = 0
  tab.addEventListener('click', () => showView(tab))
  tab.addEventListener('keydown', event => {
    const target = {
      ArrowLeft: tabs.at(index - 1),
      ArrowRight: tabs[(index + 1) % tabs.length],
      Home: tabs[0],
      End: tabs.at(-1),
    }[event.key]
    if (!target) return
    event.preventDefault()
    showView(target)
    target.focus()
  })
})
showView(tabs[0])
tablist.hidden = false

// These controls preview local states only. No order or payment is submitted.
const settlement = byId('settlement')
const badge = settlement.querySelector('.pos-badge')
const message = settlement.querySelector('[role="status"]')
const settle = byId('settle')
const reset = byId('reset')
const claim = byId('claim')
const verified = byId('verified')
const cash = settlement.querySelector('[value="cash"]')
const method = settlement.querySelector('fieldset')
function showPayment(state = 'open') {
  const transfer = !cash.checked
  const paid = state === 'paid'
  const claimed = state === 'claimed'
  const waiting = transfer && state === 'open'
  badge.textContent = paid ? 'Paid' : claimed ? 'Payment claimed' : waiting ? 'Awaiting transfer' : 'Unpaid'
  badge.dataset.tone = paid ? 'ready' : 'pending'
  if (paid) message.textContent = 'Demo complete. No real payment was recorded.'
  else if (claimed) message.textContent = 'Check the transfer in the merchant account before confirming.'
  else if (waiting) message.textContent = 'Wait for the guest to report a transfer.'
  else message.textContent = 'Count the cash before confirming.'
  claim.hidden = !waiting
  byId('verification').hidden = !claimed
  verified.checked = false
  settle.hidden = waiting
  settle.textContent = transfer ? 'Confirm transfer' : 'Confirm cash'
  method.disabled = paid
  settle.disabled = paid || transfer
  reset.disabled = !paid && !transfer
}
method.addEventListener('change', () => showPayment())
claim.addEventListener('click', () => {
  showPayment('claimed')
  verified.focus()
})
verified.addEventListener('change', () => { settle.disabled = !verified.checked })
settle.addEventListener('click', () => {
  showPayment('paid')
  reset.focus()
})
reset.addEventListener('click', () => {
  cash.checked = true
  showPayment()
  cash.focus()
})
showPayment()
settlement.querySelector('[data-controls]').hidden = false

const note = byId('note')
const feedback = byId('note-feedback')
const save = byId('save-note')
const hint = feedback.textContent
note.readOnly = false
save.hidden = false
save.addEventListener('click', () => {
  if (note.value.trim()) {
    feedback.textContent = 'Demo note saved for this page only.'
    note.focus()
    save.disabled = true
  } else {
    note.setAttribute('aria-invalid', 'true')
    feedback.textContent = 'Enter a kitchen note before saving.'
    note.focus()
  }
})
note.addEventListener('input', () => {
  note.removeAttribute('aria-invalid')
  if (feedback.textContent !== hint) feedback.textContent = hint
  save.disabled = false
})
note.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.isComposing) save.click()
})

const picker = byId('button-state')
const add = byId('add-drink')
const clear = byId('clear-drinks')
let quantity = 0
function previewButton() {
  add.dataset.state = picker.value
  add.disabled = picker.value === 'disabled'
}
function setQuantity(value) {
  quantity = value
  byId('drink-count').textContent = `Teh ais · ${quantity} added to the sample`
  clear.disabled = quantity === 0
}
picker.addEventListener('change', previewButton)
add.addEventListener('click', () => setQuantity(quantity + 1))
clear.addEventListener('click', () => {
  setQuantity(0)
  if (add.disabled) picker.focus()
  else add.focus()
})
previewButton()
byId('state-picker').hidden = false

const steps = [
  ['Received', 'Start cooking'],
  ['Cooking', 'Mark ready'],
  ['Ready', 'Mark served'],
  ['Served', 'Served'],
]
const progress = byId('kitchen-progress')
const progressLabel = document.querySelector('#progress-demo [role="status"]')
const advance = byId('advance')
const restart = byId('restart')
function kitchenStep(index) {
  const [label, action] = steps[index]
  progress.value = index + 1
  progress.textContent = `${progress.value} of ${progress.max}`
  progressLabel.textContent = label
  progressLabel.dataset.tone = index < 2 ? 'pending' : 'ready'
  advance.textContent = action
  advance.disabled = index === steps.length - 1
  restart.disabled = index === 0
  if (advance.disabled) restart.focus()
}
advance.addEventListener('click', () => kitchenStep(progress.value))
restart.addEventListener('click', () => {
  kitchenStep(0)
  advance.focus()
})
advance.parentElement.hidden = false

async function copyExample(source, status, success) {
  try {
    await navigator.clipboard.writeText(source.textContent)
    status.textContent = success
  } catch {
    const range = document.createRange()
    range.selectNodeContents(source)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    status.textContent = 'Text selected. Use your device’s Copy command.'
  }
}
byId('copy').hidden = false
byId('copy').addEventListener('click', () => copyExample(byId('ticket-code'), byId('copy-status'), 'Ticket HTML copied.'))

for (const swatch of document.querySelectorAll('.design-swatch')) {
  const token = swatch.parentElement.querySelector('code:last-child')
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'guide-copy'
  button.textContent = 'Copy token'
  button.setAttribute('aria-label', 'Copy token ' + token.textContent)
  button.addEventListener('click', () => copyExample(token, byId('token-status'), token.textContent + ' copied.'))
  token.after(button)
}

const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const feed = document.querySelector('.guide-feed')
const replay = byId('replay')
function motionPreference() {
  feed.classList.remove('is-printing')
  replay.hidden = reduce.matches
}
reduce.addEventListener('change', motionPreference)
motionPreference()
replay.addEventListener('click', () => {
  feed.classList.remove('is-printing')
  void feed.offsetHeight
  feed.classList.add('is-printing')
})
