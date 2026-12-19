# PulseMind landing page

This React and Vite site introduces the PulseMind research prototype in English and Vietnamese. It builds on the [original landing page](https://github.com/baorfvm/W_PulseMind). It runs independently of the dashboard and API, with no credentials or patient records.

## Local preview

Use Node.js 22.12 or later and npm. From the repository root, run

```sh
cd landing-page
npm ci
npm run dev
```

Open the local URL printed by Vite. Use the EN / VI switch to change languages. On narrow screens, open the menu to reach each section. Select a question in the FAQ to expand the answer.

## Production build

Run `npm run build` in this directory to check TypeScript and write the static site to `dist/`. Run `npm run preview` to serve that build locally. The animated lungs are an illustration and receive no live measurements.
