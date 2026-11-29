# SDET Portfolio

A responsive, single-page portfolio for a Software Development Engineer in Test. The resume content is stored in `src/data/resume.json` so it can be updated without changing the layout.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
npm run start
```

## Deploy to Vercel

1. Push this project to a Git provider supported by Vercel.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Keep the detected Next.js framework settings and deploy.

No environment variables are required. Deployment has not been performed.

## Downloadable CV

The generated PDF is available at `/Benedict-Ian-D-Branda-CV.pdf`. After updating `src/data/resume.json`, regenerate it with:

```bash
npm run generate:cv
```
