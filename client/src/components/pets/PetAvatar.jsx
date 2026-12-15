import { cn } from '../../lib/cn'
import PetArt from './PetArt.jsx'

// Kolor z gatunku, bo zwierzę nie ma w bazie własnego pola koloru.
// Barwy nasycone, bo na bladych tłach (pine-soft) biały pyszczek ginie.
const SPECIES_COLORS = {
  dog: 'var(--color-ember)',
  cat: 'var(--color-sky)',
  other: 'var(--color-amber)',
}

const SIZES = {
  sm: 'size-10 rounded-xl',
  md: 'size-14 rounded-2xl',
  lg: 'size-20 rounded-2xl',
  xl: 'size-40 rounded-3xl',
}

export default function PetAvatar({ species, size = 'md', isLost = false, className = '' }) {
  return (
    <span
      style={{ '--pet': SPECIES_COLORS[species] ?? SPECIES_COLORS.other }}
      className={cn(
        'block shrink-0 overflow-hidden',
        SIZES[size],
        isLost && 'ring-4 ring-alert',
        className,
      )}
    >
      <PetArt species={species} className="size-full" />
    </span>
  )
}