export const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz'
export const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
export const NUMBERS = '0123456789'
export const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?'

export const MIN_LENGTH = 5
export const MAX_LENGTH = 50

export type PasswordOptions = {
  length: number
  uppercase: boolean
  numbers: boolean
  symbols: boolean
  allowEdgeSymbols: boolean
}

/** Unbiased integer in [0, maxExclusive). Uses rejection sampling. */
export function randomInt(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
    throw new Error('maxExclusive must be a positive integer')
  }

  const maxUint32 = 0x1_0000_0000
  const limit = maxUint32 - (maxUint32 % maxExclusive)
  const buf = new Uint32Array(1)
  let value: number

  do {
    crypto.getRandomValues(buf)
    value = buf[0]!
  } while (value >= limit)

  return value % maxExclusive
}

function pickChar(charset: string): string {
  if (charset.length === 0) {
    throw new Error('charset must not be empty')
  }
  return charset[randomInt(charset.length)]!
}

function shuffleInPlace(chars: string[]): void {
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    const current = chars[i]!
    chars[i] = chars[j]!
    chars[j] = current
  }
}

export function generatePassword(options: PasswordOptions): string {
  const { length, uppercase, numbers, symbols, allowEdgeSymbols } = options

  if (!Number.isInteger(length) || length < MIN_LENGTH || length > MAX_LENGTH) {
    throw new Error(`length must be an integer from ${MIN_LENGTH} to ${MAX_LENGTH}`)
  }

  const edgeSets: string[] = [LOWERCASE]
  if (uppercase) edgeSets.push(UPPERCASE)
  if (numbers) edgeSets.push(NUMBERS)

  if (length < edgeSets.length + (symbols ? 1 : 0)) {
    throw new Error('length is shorter than the number of selected character sets')
  }

  const edgePool = edgeSets.join('')

  if (!symbols) {
    const chars = edgeSets.map((set) => pickChar(set))
    while (chars.length < length) {
      chars.push(pickChar(edgePool))
    }
    shuffleInPlace(chars)
    return chars.join('')
  }

  const fullPool = edgePool + SYMBOLS

  if (allowEdgeSymbols) {
    const chars = [...edgeSets.map((set) => pickChar(set)), pickChar(SYMBOLS)]
    while (chars.length < length) {
      chars.push(pickChar(fullPool))
    }
    shuffleInPlace(chars)
    return chars.join('')
  }

  // Ends must be non-symbols, so keep at least two edge-safe characters
  // and place every required symbol in the interior.
  const requiredEdgeChars = edgeSets.map((set) => pickChar(set))
  while (requiredEdgeChars.length < 2) {
    requiredEdgeChars.push(pickChar(edgePool))
  }

  const remaining = length - requiredEdgeChars.length - 1
  const ends = [requiredEdgeChars[0]!, requiredEdgeChars[1]!]
  const interior = [...requiredEdgeChars.slice(2), pickChar(SYMBOLS)]

  for (let i = 0; i < remaining; i++) {
    interior.push(pickChar(fullPool))
  }

  shuffleInPlace(ends)
  shuffleInPlace(interior)
  return `${ends[0]}${interior.join('')}${ends[1]}`
}
