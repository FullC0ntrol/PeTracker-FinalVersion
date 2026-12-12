import { Router } from 'express'
import { query } from '../db.js'

import { loadUser } from '../middleware/requireAuth.js'
import { normalizeTagCode } from '../services/tagCodes.js'

export const tagsRouter = Router()

/*
  GET /api/tags/:code — publiczny. Serce routingu kontekstowego (decyzja D6).

  Serwer sprawdza warunki po kolei i zwraca nazwę wariantu oraz TYLKO dane potrzebne w tym
  wariancie. Przeglądarka nie dostaje pełnego profilu zwierzęcia, więc nic, czego osoba
  skanująca nie powinna widzieć, nie opuszcza serwera.

    1. kod nie istnieje / tag nieaktywny / bez zwierzęcia  → inactive
    2. skanuje zalogowany właściciel                        → owner (szybki zapis)
    3. zwierzę zaginione                                    → lost (komunikat, numer, SMS)
    4. pozostałe                                            → found (imię, uwagi, przycisk „Zadzwoń”)

  Warunek 2 jest przed 3, żeby właściciel, który właśnie odnalazł zwierzę, zobaczył swój widok,
  a nie alarm przeznaczony dla znalazców.
*/

tagsRouter.get('/tags/:code', loadUser, async (req, res) => {
  const code = normalizeTagCode(req.params.code)
  const { rows } = await query(
    `SELECT t.code, t.is_active, p.id AS pet_id, p.owner_id, p.name, p.species, p.medical_notes, p.is_lost, p.lost_message, u.phone
     FROM tags t
     LEFT JOIN pets p ON p.id = t.pet_id
     LEFT JOIN users u ON u.id = p.owner_id
     WHERE t.code = $1`,
     [code],
  )
  const tag = rows[0]
  if (!tag) return res.json({ variant: 'inactive' , code})
  
  const isOwner = Boolean(req.user && tag.owner_id === req.user.id)
  if (isOwner) {
    return res.json({ variant: 'owner', code, pet: { id: tag.pet_id, name: tag.name, species: tag.species}})
  }
  
  if (!tag.is_active || !tag.pet_id) return res.json({ variant: 'inactive', code })
  const publicPet = { name: tag.name, species: tag.species, medicalNotes: tag.medical_notes }
  if (tag.is_lost) {
    return res.json({ variant: 'lost', code, pet: publicPet, phone: tag.phone, message: tag.lost_message })
  }
// D5: numer jest potrzebny do przycisku „Zadzwoń” (link tel:), ale interfejs nie wyświetla go jako tekstu.
  res.json({ variant: 'found', code, pet: publicPet, phone: tag.phone })
})

