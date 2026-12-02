import {
  generatePassword,
  LOWERCASE,
  MAX_LENGTH,
  MIN_LENGTH,
  NUMBERS,
  SYMBOLS,
  UPPERCASE,
  randomInt,
} from '../src/generatePassword.ts'

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message)
  }
}

function hasAny(password: string, charset: string): boolean {
  return [...password].some((char) => charset.includes(char))
}

function onlyFrom(password: string, charset: string): boolean {
  return [...password].every((char) => charset.includes(char))
}

function isSymbol(char: string | undefined): boolean {
  return Boolean(char && SYMBOLS.includes(char))
}

function endsAreNotSymbols(password: string): boolean {
  return !isSymbol(password[0]) && !isSymbol(password[password.length - 1])
}

function assertSets(
  password: string,
  options: {
    uppercase: boolean
    numbers: boolean
    symbols: boolean
  },
): void {
  const { uppercase, numbers, symbols } = options
  assert(hasAny(password, LOWERCASE), `missing lowercase: ${password}`)
  if (uppercase) {
    assert(hasAny(password, UPPERCASE), `missing uppercase: ${password}`)
  } else {
    assert(!hasAny(password, UPPERCASE), `unexpected uppercase: ${password}`)
  }
  if (numbers) {
    assert(hasAny(password, NUMBERS), `missing number: ${password}`)
  } else {
    assert(!hasAny(password, NUMBERS), `unexpected number: ${password}`)
  }
  if (symbols) {
    assert(hasAny(password, SYMBOLS), `missing symbol: ${password}`)
  } else {
    assert(!hasAny(password, SYMBOLS), `unexpected symbol: ${password}`)
  }

  const allowed =
    LOWERCASE +
    (uppercase ? UPPERCASE : '') +
    (numbers ? NUMBERS : '') +
    (symbols ? SYMBOLS : '')
  assert(onlyFrom(password, allowed), `unexpected character in: ${password}`)
}

const samples = 400

for (let i = 0; i < samples; i++) {
  const length = MIN_LENGTH + (i % (MAX_LENGTH - MIN_LENGTH + 1))
  const uppercase = i % 2 === 0
  const numbers = i % 3 !== 0
  const symbols = i % 5 !== 0
  const password = generatePassword({
    length,
    uppercase,
    numbers,
    symbols,
    allowEdgeSymbols: false,
  })

  assert(password.length === length, `expected length ${length}, got ${password.length}`)
  assert(endsAreNotSymbols(password), `symbol at start or end: ${password}`)
  assertSets(password, { uppercase, numbers, symbols })
}

const endChecks = 2000
for (let i = 0; i < endChecks; i++) {
  const length = i % 4 === 0 ? MIN_LENGTH : 9 + (i % 10)
  const password = generatePassword({
    length,
    uppercase: i % 2 === 0,
    numbers: i % 3 !== 0,
    symbols: true,
    allowEdgeSymbols: false,
  })
  assert(
    endsAreNotSymbols(password),
    `symbol at start or end after ${i + 1} runs: ${password}`,
  )
  assert(hasAny(password.slice(1, -1), SYMBOLS), `missing interior symbol: ${password}`)
}

const edgeOnChecks = 2000
let firstWasSymbol = false
let lastWasSymbol = false
for (let i = 0; i < edgeOnChecks; i++) {
  const length = i % 4 === 0 ? MIN_LENGTH : 9 + (i % 10)
  const uppercase = i % 2 === 0
  const numbers = i % 3 !== 0
  const password = generatePassword({
    length,
    uppercase,
    numbers,
    symbols: true,
    allowEdgeSymbols: true,
  })
  assert(password.length === length, `expected length ${length}, got ${password.length}`)
  assertSets(password, { uppercase, numbers, symbols: true })
  if (isSymbol(password[0])) firstWasSymbol = true
  if (isSymbol(password[password.length - 1])) lastWasSymbol = true
}

assert(firstWasSymbol, `expected a symbol at the start at least once in ${edgeOnChecks} runs`)
assert(lastWasSymbol, `expected a symbol at the end at least once in ${edgeOnChecks} runs`)

const seen = new Set<number>()
for (let i = 0; i < 2000; i++) {
  const value = randomInt(10)
  assert(value >= 0 && value < 10, `randomInt out of range: ${value}`)
  seen.add(value)
}
assert(seen.size === 10, `randomInt did not cover 0-9, got ${[...seen].sort().join(',')}`)

const unique = new Set(
  Array.from({ length: 20 }, () =>
    generatePassword({
      length: 16,
      uppercase: true,
      numbers: true,
      symbols: true,
      allowEdgeSymbols: false,
    }),
  ),
)
assert(unique.size === 20, 'generated passwords were not unique enough')

console.log(
  `ok: ${samples} generated passwords, ${endChecks} no-edge-symbol checks, ${edgeOnChecks} edge-symbol checks, and randomInt coverage passed`,
)
