import { useEffect, useRef, useState } from 'react'
import { Check, Nfc, X } from 'lucide-react'
import Button from '../ui/Button.jsx'
import Notice from '../ui/Notice.jsx'

export default function NfcWriter({ tagUrl }) {
  // Chrome na Androidzie udostępnia NDEFReader tylko na HTTPS lub localhost.
  const isNfcSupported = typeof window !== 'undefined' && 'NDEFReader' in window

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

