/*
  Kolor zwierzęcia. W bazie nie ma pola koloru, więc liczymy go z id: ten sam zwierzak ma zawsze
  ten sam kolor, a różne zwierzęta zwykle różne. Gdy id brak (np. stary widok), bierzemy imię.
*/
const PET_COLORS = ['coral', 'honey', 'mint', 'lilac', 'teal', 'rose']

export function petColor(key) {
  const text = String(key ?? '')
  let hash = 0
  for (const char of text) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return `var(--color-pet-${PET_COLORS[hash % PET_COLORS.length]})`
}

// Gotowy obiekt do `style`: ustawia zmienną --pet, z której korzystają klasy typu bg-(--pet).
export function petStyle(pet) {
  return { '--pet': petColor(pet?.id ?? pet?.name) }
}
