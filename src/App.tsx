import { useId, useRef, useState } from 'react'
import {
  generatePassword,
  MAX_LENGTH,
  MIN_LENGTH,
} from './generatePassword.ts'
import './App.css'

const DEFAULT_LENGTH = 9

type Options = {
  length: number
  uppercase: boolean
  numbers: boolean
  symbols: boolean
  allowEdgeSymbols: boolean
}

const INITIAL_OPTIONS: Options = {
  length: DEFAULT_LENGTH,
  uppercase: true,
  numbers: true,
  symbols: true,
  allowEdgeSymbols: false,
}

export default function App() {
  const lengthId = useId()
  const uppercaseId = useId()
  const numbersId = useId()
  const symbolsId = useId()
  const allowEdgeSymbolsId = useId()
  const passwordRef = useRef<HTMLTextAreaElement>(null)

  const [options, setOptions] = useState<Options>(INITIAL_OPTIONS)
  const [password, setPassword] = useState(() => generatePassword(INITIAL_OPTIONS))
  const [copied, setCopied] = useState(false)

  const { length, uppercase, numbers, symbols, allowEdgeSymbols } = options

  function updateOptions(next: Options) {
    setOptions(next)
    setPassword(generatePassword(next))
    setCopied(false)
  }

  function regenerate() {
    setPassword(generatePassword(options))
    setCopied(false)
  }

  async function copyPassword() {
    if (!password) return

    try {
      await navigator.clipboard.writeText(password)
      setCopied(true)
    } catch {
      const input = passwordRef.current
      if (!input) return
      input.focus()
      input.select()
    }
  }

  return (
    <main className="page">
      <section className="card">
        <header className="header">
          <div className="title-row">
            <h1>Password generator</h1>
            <button
              type="button"
              className="reload-button"
              aria-label="Reload page"
              onClick={() => window.location.reload()}
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12a9 9 0 0 1-15.5 6.4L3 16" />
                <path d="M3 21v-5h5" />
                <path d="M3 12a9 9 0 0 1 15.5-6.4L21 8" />
                <path d="M21 3v5h-5" />
              </svg>
              <span className="tooltip" role="tooltip">
                Reload page
              </span>
            </button>
          </div>
          <p>Create a random password in your browser. Nothing is sent anywhere.</p>
        </header>

        <div className="password-row" data-value={password}>
          <label className="sr-only" htmlFor="password-output">
            Generated password
          </label>
          <textarea
            id="password-output"
            ref={passwordRef}
            className="password"
            value={password}
            readOnly
            rows={1}
            wrap="soft"
            spellCheck={false}
            autoComplete="off"
          />
        </div>

        <div className="actions">
          <button type="button" className="button primary" onClick={copyPassword}>
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button type="button" className="button" onClick={regenerate}>
            Regenerate
          </button>
        </div>

        <div className="field">
          <div className="field-label">
            <label htmlFor={lengthId}>Length</label>
            <span className="length-value" aria-live="polite">
              {length}
            </span>
          </div>
          <input
            id={lengthId}
            className="slider"
            type="range"
            min={MIN_LENGTH}
            max={MAX_LENGTH}
            step={1}
            value={length}
            onChange={(event) =>
              updateOptions({ ...options, length: Number(event.target.value) })
            }
          />
          <div className="slider-scale">
            <span>{MIN_LENGTH}</span>
            <span>{MAX_LENGTH}</span>
          </div>
        </div>

        <fieldset className="options">
          <legend>Include</legend>
          <p className="hint">Lowercase letters are always included.</p>
          <label className="option" htmlFor={uppercaseId}>
            <input
              id={uppercaseId}
              type="checkbox"
              checked={uppercase}
              onChange={(event) =>
                updateOptions({ ...options, uppercase: event.target.checked })
              }
            />
            <span>Capital letters</span>
          </label>
          <label className="option" htmlFor={symbolsId}>
            <input
              id={symbolsId}
              type="checkbox"
              checked={symbols}
              onChange={(event) =>
                updateOptions({ ...options, symbols: event.target.checked })
              }
            />
            <span>Symbols</span>
          </label>
          <label className="option" htmlFor={allowEdgeSymbolsId}>
            <input
              id={allowEdgeSymbolsId}
              type="checkbox"
              checked={allowEdgeSymbols}
              disabled={!symbols}
              onChange={(event) =>
                updateOptions({
                  ...options,
                  allowEdgeSymbols: event.target.checked,
                })
              }
            />
            <span>Allow symbols at start and end</span>
          </label>
          <label className="option" htmlFor={numbersId}>
            <input
              id={numbersId}
              type="checkbox"
              checked={numbers}
              onChange={(event) =>
                updateOptions({ ...options, numbers: event.target.checked })
              }
            />
            <span>Numbers</span>
          </label>
        </fieldset>
      </section>
      <footer className="footer">
        Made by{' '}
        <a
          className="footer-link"
          href="https://stun5.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          STUDIOnine5
        </a>{' '}
        with{' '}
        <span className="footer-heart" role="img" aria-label="love">
          ♥
        </span>
      </footer>
    </main>
  )
}
