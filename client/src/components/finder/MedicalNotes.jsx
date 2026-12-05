import { HeartPulse } from 'lucide-react'

export default function MedicalNotes({ notes }) {
  if (!notes) return null

  return (
    <section aria-labelledby="medical-heading" className="rounded-2xl bg-surface p-4 shadow-card">
      <h2 id="medical-heading" className="mb-2 flex items-center gap-2 font-semibold">
        <HeartPulse size={18} className="text-alert" aria-hidden="true" />
        Notatki medyczne
      </h2>
      <p className="whitespace-pre-line">{notes}</p>
    </section>
  )
}