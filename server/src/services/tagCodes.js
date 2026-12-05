export function normalizeTagCode(value) {
  return String(value ?? '').trim().toUpperCase()
}