import { icon } from './icons.js'
import { layout } from './layout.js'

const orders = [
  { item: 'Nasi lemak ayam', qty: 4, amount: 60, picture: 'rice', id: 104, time: '12:08' },
  { item: 'Teh ais', qty: 3, amount: 15, picture: 'tea', id: 105, time: '12:22' },
  { item: 'Cendol', qty: 2, amount: 10, picture: 'ice', id: 106, time: '12:36' },
]

function illustration(name, large = false) {
  const sizes = large ? '160px' : '52px'
  return `<img class="dish" alt="" src="/src/media/${name}-112.webp"
    srcset="/src/media/${name}-112.webp 112w, /src/media/${name}-320.webp 320w"
    sizes="${sizes}" width="112" height="112" ${large ? 'loading="lazy"' : ''}>`
}

function orderRows() {
  return orders.map(o => `<div class="order-row">
    ${illustration(o.picture)}
    <div><b>${o.qty} × ${o.item}</b><small>#${o.id} &nbsp;·&nbsp; ${o.time} PM</small></div>
    <b>RM${o.amount}.00</b>
  </div>`).join('')
}

const total = orders.reduce((sum, order) => sum + order.amount, 0)
const bill = `<div class="bill">
  <div class="bill-head"><strong>Table 5</strong><span>3 unpaid orders</span></div>
  ${orderRows()}
  <div class="due"><div>Total due<strong>RM${total}.00</strong></div><b>Settle bill ${icon('right')}</b></div>
</div>`
const rail = `<div class="rail">
  <img src="/favicon.svg" width="52" height="48" alt="">
  <span>${icon('tables')}Tables</span><span>${icon('receipt')}Orders</span>
  <span>${icon('kitchen')}Kitchen</span><span>${icon('reports')}Reports</span>
</div>`

function contacts(config) {
  const { whatsapp, message, email, subject } = config
  if (whatsapp && !/^[1-9]\d{6,14}$/.test(whatsapp)) throw Error('Use international WhatsApp digits only')
  const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}`
  const chat = `<a class="action primary" href="https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}"
    target="_blank" rel="noopener noreferrer">${icon('whatsapp')}Chat on WhatsApp</a>`
  const mail = `<a class="action ${whatsapp ? 'secondary' : 'primary'}" href="${mailto}">${icon('mail')}Email us</a>`
  return {
    primary: whatsapp ? chat : mail,
    actions: `<div class="actions flex items-center">${whatsapp ? chat : ''}${mail}</div>`,
    address: `<a class="address" href="${mailto}">${email}</a>`,
    channel: whatsapp ? 'Chat with us on WhatsApp or send an email' : 'Send us an email',
    contact: whatsapp ? 'in chat or by email' : 'by email',
  }
}

export function render(html, config, route = '/') {
  const contact = contacts(config)
  const logo = '<img src="/favicon.svg" alt="" width="52" height="48"><img src="/src/media/wordmark.svg" alt="Tauke" width="5176" height="1590">'
  const slots = {
    ...contact,
    ...layout(config, route, contact, logo),
    logo,
    screen: rail + bill,
    bill,
    receipts: orders.map(o => `<div class="slip"><b>Table 5</b><span>#${o.id}</span><strong>RM${o.amount}.00</strong>Paid</div>`).join(''),
  }
  return html.replace(/{{([\w-]+)}}/g, (_, name) => {
    if (name.startsWith('icon-')) return icon(name.slice(5))
    if (name.startsWith('food-')) return illustration(name.slice(5), true)
    if (!Object.hasOwn(slots, name)) throw Error('Unknown slot ' + name)
    return slots[name]
  })
}
