# Password Generator

A single-page React app that generates random passwords in the browser. There is no backend, no environment variables, and no network calls, so it is safe to publish as a public repository.

Lowercase letters are always included. You can optionally add capital letters, symbols, and numbers, and set the length from 5 to 50 with a slider.

Passwords are generated with `crypto.getRandomValues`, using rejection sampling so character picks stay unbiased. Each selected character set appears at least once.

## Live demo

[pass.stun5.com](https://pass.stun5.com)

## Local setup

You need [Node.js](https://nodejs.org/) 20 or later.

```sh
git clone https://github.com/kojuzz/password-generator.git
cd password-generator
npm install
npm run dev
```

Then open the local URL printed by Vite (usually `http://localhost:5173`).

- `npm run build` — typecheck and build for production
- `npm run preview` — preview the production build
- `npm run lint` — run Oxlint

## License

MIT
