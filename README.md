# phaser-typescript-webpack

Phaser 2 + TypeScript + Webpack template.

Use Node.js 26.15.1 (see `.node-version`) and npm:

```sh
npm ci
npm run typecheck
npm run build
npm start
```

The development server listens on `127.0.0.1:9000`. The game loads
`src/assets/images/logo.png` and moves the logo with the arrow keys.

To check rendering and keyboard input in headless Chromium, install Playwright's
browser (`npx playwright install chromium-headless-shell`) and run
`npm run test:smoke`. Linux may also require the Playwright system libraries.
