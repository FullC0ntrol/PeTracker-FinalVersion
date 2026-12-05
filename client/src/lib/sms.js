// "+48 600 123 456" → "+48600123456". Spacje i myślniki psują link na części telefonów.
export function normalizePhone(phone) {
  return phone.replace(/[^\d+]/g, '')
}

export function buildTelLink(phone) {
  return `tel:${normalizePhone(phone)}`
}