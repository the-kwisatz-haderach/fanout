This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Browser tests

Playwright drives a production build (`next build && next start` on port 3100) in Chromium, at a desktop and a phone viewport. The page's Concerts come from a stub api on port 3101 that serves the fixture in `e2e/support/fixture.ts`; the real api and its database aren't needed.

Install the browser once per machine:

```bash
pnpm --filter @fanout/web exec playwright install chromium
```

Playwright doesn't support Chromium on macOS 13. There, prefix both commands with `PLAYWRIGHT_HOST_PLATFORM_OVERRIDE=mac14` (or `mac14-arm64` on Apple silicon) to use the macOS 14 build (confirmed to run on Intel macOS 13).

Then run the suite from the repo root:

```bash
pnpm test:e2e
```

Playwright starts both servers and stops them when the run ends. Locally it reuses servers already running on those ports, so you can keep them up between runs to skip the build. Restart them after changing app code, or they serve the old build, and at least daily, since the stub's Concert Days count from when it started. The build is written to `.next`, replacing whatever was built there before.

Tests live in `e2e/`. Find elements by role and accessible name, and assert on what a Visitor sees.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
