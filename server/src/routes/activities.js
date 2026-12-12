import { Router } from 'express'
import { query } from '../db.js'
import { toActivity } from '../mappers.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { findOwnPet } from '../services/pets.js'
import { parseActivity } from '../validation.js'

export const activitiesRouter = Router()

// POST /api/pets/:id/activities  { type } — szybki zapis po skanie własnej zawieszki.
activitiesRouter.post('/pets/:id/activities', requireAuth, async (req, res) => {
  await findOwnPet(req.params.id, req.user.id)
  const { type } = parseActivity(req.body)
  const { rows } = await query('INSERT INTO activities (pet_id, type) VALUES ($1, $2) RETURNING *', [req.params.id, type])
  res.status(201).json(toActivity(rows[0]))
})