import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { QRCodeSVG } from 'qrcode.react'
import { Check, Copy, Download, ExternalLink, Nfc, QrCode, X } from 'lucide-react'
import { getPetById } from '../../api/pets.js'

import PageHeader from '../../components/layout/PageHeader.jsx'

import Button from '../../components/ui/Button.jsx'
import Card from '../../components/ui/Card.jsx'
import ErrorState from '../../components/ui/ErrorState.jsx'
import Notice from '../../components/ui/Notice.jsx'
import Spinner from '../../components/ui/Spinner.jsx'
import { useAsync } from '../../hooks/useAsync.js'
import { useAuth } from '../../hooks/useAuth.js'
import { createTag } from '../../api/tags.js'
/*
  /zwierzeta/:id/tag — zawieszka zwierzęcia (UC3, UC8, decyzja D9):
  wygenerowanie kodu, kod QR do wydruku, adres do zapisania na tagu NFC i historia skanowań.
*/

export default function PetTagPage() {
  const { id } = useParams()
  const { data, error, isLoading, reload } = useAsync(() => getPetById(id), [id])
  // Po utworzeniu tagu API zwraca zwierzę z nowym kodem — pokazujemy je bez ponownego ładowania.
  const [updatedPet, setUpdatedPet] = useState(null)
  const pet = updatedPet?.id === data?.id ? updatedPet : data

  if (isLoading) return <Spinner showLabel label="Wczytuję zawieszkę…" />
  if (error)
    return <ErrorState title="Nie udało się wczytać zwierzęcia" error={error} onRetry={reload} />

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Zawieszka: ${pet.name}`}
        description={
          <Link
            to={`/zwierzeta/${pet.id}`}
            className="font-semibold text-pine underline-offset-4 hover:underline"
          >
            Wróc do profilu
          </Link>
        }
      />
      {pet.tagCode ? <TagDetails pet={pet} /> : <CreateTag pet={pet} onCreated={setUpdatedPet} />}
    </div>
  )
}

function CreateTag({ pet, onCreated }) {
  const { user } = useAuth()
  const [isCreating, setIsCreating] = useState(null)
  const [error, setError] = useState(null)

  async function handleCreate() {
    setIsCreating(true)
    setError(null)
    try {
      onCreated(await createTag(pet.id))
    } catch (createError) {
      setError(createError.message)
      setIsCreating(false)
    }
  }

  // UC3, warunek początkowy: bez numeru telefonu znalazca nie miałby jak się skontaktować.
  if (!user.phone) {
    return (
      <Notice
        tone="warring"
        title="Najpierw podaj numer telefonu"
        action={
          <Button to="/ustawienia" variant="secondary" size="sm">
            Przejdź do ustawień
          </Button>
        }
      >
        Zawieszka prowadzi znalazcę do przycisku „Zadzwoń do opiekuna” — bez numeru nie zadziała.
      </Notice>
    )
  }

  return (
    <Card className="space-y-4 text-center">
      <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-pine-soft text-pine">
        <QrCode size={28} aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <h2 className="text-xl font-bold">{pet.name} nie ma jeszcze zawieszki</h2>
        <p className="mx-auto max-w-md text-ink-muted">
          Wygenerujemy unikalny kod. Dostaniesz kod QR do wydruku i adres do zapisania na tagu NFC.
        </p>
      </div>
      {error && (
        <p role="alert" className="font-medium text-alert">
          {error}
        </p>
      )}
      <Button size="lg" icon={QrCode} onClick={handleCreate} disabled={isCreating}>
        {isCreating ? 'Tworzę...' : 'Utwórz zawieszkę'}
      </Button>
    </Card>
  )
}

function TagDetails({ pet }) {
  // Adres zawieszki budujemy z adresu, pod którym działa aplikacja (w produkcji: https://petracker.pl).
  const tagUrl = `${window.location.origin}/t/${pet.tagCode}`
  const qrWrapperRed = useRef(null)
  const [isCopied, setIsCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(tagUrl)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 2000)
    } catch {
      // Schowek bywa zablokowany (np. strona bez HTTPS) — adres i tak jest widoczny do zaznaczenia.
    }
  }

  // Kod QR to element <svg> na stronie. Zamieniamy go na tekst, pakujemy w plik (Blob)
  // i „klikamy” tymczasowy link do pobrania. Plik SVG można wydrukować w dowolnym rozmiarze bez utraty jakości.
  function handleDownload() {
    const svg = qrWrapperRed.current.querySelector('svg')
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `zawieszka-${pet.tagCode}.svg`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
      <Card className="flex flex-col items-center gap-4">
        <div className="founded-xl bg-surface p-2" ref={qrWrapperRed}>
          {/* Poziom korekcji „M” — kod da się odczytać, nawet gdy ok. 15% nadruku jest zabrudzone. */}
          <QRCodeSVG
            value={tagUrl}
            size={208}
            level="M"
            marginSize={2}
            title={`Kod QR zawieszki ${pet.tagCode}`}
          />
        </div>
        <p className="font-mono text-2xl font-bold tracking-wider">{pet.tagCode}</p>
        <Button variant="secondary" icon={Download} onClick={handleDownload}>
          Pobierz QR (SVG)
        </Button>
      </Card>

      <Card className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Adres zawieszki</h2>
          <p className="text-sm text-ink-muted">
            Ten adres zapisz na tagu NFC. Kod QR prowadzi dokładnie tutaj.
          </p>
        </div>
        <NfcWriter tagUrl={tagUrl} />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <code className="min-w-0 flex-1 rounded-xl bg-paper px-3 py-2.5 font-mono text-sm break-all">
            {tagUrl}
          </code>
          <Button
            variant="secondary"
            icon={isCopied ? Check : Copy}
            onClick={handleCopy}
            className="shrink-0"
          >
            {isCopied ? 'Skopiowano' : 'Kopiuj'}
          </Button>
        </div>
        <ol className="list-decimal space-y-1 pl-5 text-sm text-ink-muted">
          <li>Zainstaluj na telefonie aplikację do zapisu tagów, np. NFC Tools.</li>
          <li>Wybierz „Zapisz” → „Dodaj rekord” → „URL / URI” i wklej adres.</li>
          <li>
            Przyłóż tag do telefonu. Nie blokuj tagu — zablokowanego nie da się później zmienić.
          </li>
          <li>Zeskanuj zawieszkę swoim telefonem: zobaczysz szybki zapis, czyli tag działa.</li>
        </ol>
        <Button to={`/t/${pet.tagCode}`} variant="ghost" icon={ExternalLink}>
          Sprawdź, co zobaczy znalazca
        </Button>
      </Card>
    </div>
  )
}

// Chrome na Androidzie udostępnia NDEFReader tylko na HTTPS lub localhost.
const isNfcSupported = typeof window !== 'undefined' && 'NDEFReader' in window

function NfcWriter({ tagUrl }) {
  // idle → waiting (czekamy na przyłożenie tagu) → success | error
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState(null)
  const abortRef = useRef(null)

  // Bez tego po wyjściu ze strony telefon dalej czekałby na tag w tle.
  useEffect(() => () => abortRef.current?.abort(), [])

  async function handleWrite() {
    const controller = new AbortController()
    abortRef.current = controller
    setStatus('waiting')
    setError(null)

    try {
      const ndef = new window.NDEFReader()
      await ndef.write(
        { records: [{ recordType: 'url', data: tagUrl }] },
        { signal: controller.signal, overwrite: true },
      )
      setStatus('success')
    } catch (writeError) {
      if (writeError.name === 'AbortError') {
        setStatus('idle')
        return
      }
      setError(describeNfcError(writeError))
      setStatus('error')
    }
  }

  function handleCancel() {
    abortRef.current?.abort()
  }

  if (!isNfcSupported) {
    return (
      <Notice tone="info" title="Zapis z przeglądarki niedostępny">
        Zapis tagu jednym kliknieciem działa tylko w Chrome na Androidzie. Na tym urządzeniu użyj
        instrukcji poniżej.
      </Notice>
    )
  }

  return (
    <div className="space-y-3">
      {status === 'waiting' ? (
        <div className="flex flex-col gap-3 rounded-xl bg-pine-soft p-4 sm:flex-row sm:items-center">
          <Nfc size={24} aria-hidden="true" className="shrink-0 animate-pulse text-pine" />
          <p className="flex-1 font-medium" role="status">
            Przyłóż tag do tyłu telefonu i trzymaj, aż zobaczysz potwierdzenie.
          </p>
          <Button variant="secondary" size="sm" icon={X} onClick={handleCancel}>
            Anuluj
          </Button>
        </div>
      ) : (
        <Button icon={Nfc} onClick={handleWrite} fullWidth>
          {status === 'success' ? 'Zapisz na kolejnym tagu' : 'Zapisz na tagu NFC'}
        </Button>
      )}
      {status === 'success' && (
        <p role="status" className="flex items-center gap-2 font-medium text-pine">
          <Check size={18} aria-hidden="true" /> Zapisano. Zeskanuj tag, żeby sprawdzić.
        </p>
      )}
      {status === 'error' && (
        <p role="alert" className="font-medium text-alert">
          {error}
        </p>
      )}
    </div>
  )
}

function describeNfcError(error) {
  switch (error.name) {
    case 'NotAllowedError':
      return 'Brak zgody na NFC. Zezwól stronie na NFC w ustawieniach Chrome i spróbuj ponownie.'
    case 'NotReadableError':
      return 'NFC jest wyłączone. Włącz je w ustawieniach telefonu.'
    case 'NotSupportedError':
      return 'Ten tag nie obsługuje formatu NDEF albo telefon nie ma NFC.'
    case 'NetworkError':
      return 'Zapis przerwany, tag odsunął się za wcześnie. Przyłóż go ponownie i przytrzymaj.'
    default:
      return 'Nie udało się zapisać tagu. Spróbuj jeszcze raz.'
  }
}
