import { query } from '../db.js'
import { readSessionUserId } from '../services/session.js'
import { HttpError } from '../errors.js'

// Ustawia req.user (albo null), ale nie blokuje niezalogowanych.
export async function loadUser(req, res, next) {
  const userId = readSessionUserId(req)
  req.user = null
  if (userId) {
    const { rows } = await query('SELECT id, email, name, phone FROM users WHERE id = $1', [userId])
    req.user = rows[0] ?? null
  }
  next()
}

export async function requireAuth(req, res, next) {
  await loadUser(req, res, () => {})
  if(!req.user) {
    throw new HttpError(401, 'Sesja wygasła.')
  }
  next()
}
