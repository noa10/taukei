const paths = {
  whatsapp: '<path d="M21.6 11.8A9.6 9.6 0 0 1 7.4 20.3L2 21.8l1.5-5.2a9.6 9.6 0 1 1 18.1-4.8Z"/><path fill="currentColor" stroke="none" d="M9.4 7.3c-.2-.5-.4-.5-.7-.5H8c-.5 0-1.7 1.2-1.7 2.8 0 1.5 1.2 3.2 2.7 4.7 1.8 1.9 4.5 3 5.8 3 1.1 0 2.6-.8 2.8-1.9.1-.5.1-.9-.1-1l-2.6-1.3c-.4-.2-.6-.1-.8.2l-1 1.2c-.2.2-.4.2-.7.1a8.6 8.6 0 0 1-3.5-3.1c-.2-.4-.1-.5.1-.7l.9-1.1c.2-.3.2-.5.1-.8Z"/>',
  mail: '<rect x="2" y="4.5" width="20" height="15" rx="2.6"/><path d="m3 6 8 6a1.6 1.6 0 0 0 2 0l8-6"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  down: '<path d="M12 3v17m-7-7 7 7 7-7"/>',
  right: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  tables: '<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
  receipt: '<path d="M5 21V3l3 2 4-2 4 2 3-2v18l-3-2-4 2-4-2-3 2ZM9 10h6m-6 4h4"/>',
  kitchen: '<path d="M6 14a5 5 0 1 1 2-9 5 5 0 0 1 8 0 5 5 0 1 1 2 9v7H6Zm0 3h12"/>',
  reports: '<path d="M4 20V10m8 10V4m8 16v-7" stroke-width="3"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M7 3v4m10-4v4M3 11h18"/>',
  bag: '<path d="M5 7h14l2 14H3L5 7Zm4 2V6a3 3 0 0 1 6 0v3"/>',
  bell: '<path d="M5 11a7 7 0 0 1 14 0q0 4 2 6H3q2-2 2-6ZM10 20q2 2 4 0M12 3v1"/>',
}

export function icon(name) {
  if (!paths[name]) throw Error('Missing icon ' + name)
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`
}
