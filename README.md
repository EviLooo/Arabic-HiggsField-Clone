# وَهَج · Wahaj | Arabic HiggsField Clone

> **Beta — Development paused**
>
> Development is currently paused due to other commitments.

**من فكرة إلى مشهد** · صمّم إعلانًا عموديًا بالعربية، وأضف عرضك وتعليقك الصوتي، ثم صدّر الفيديو من المتصفح.

Wahaj is an Arabic-first creative studio inspired by Higgsfield. Switch between Arabic and English while keeping your draft. Try the local editor without an account, or connect your own services for AI generation.

[Quick start](#start-here) · [Create an ad](#create-a-local-ad) · [Live AI setup](#connected-setup-for-live-ai) · [Brand guide](docs/wahaj.md)

![Wahaj desktop studio in Arabic](docs/desktop.png)

[Mobile preview](docs/mobile.png) · [Visual identity](docs/wahaj-brand.png)

## What you can make

- **Vertical ads** — Combine a photo or clip with Arabic headlines, an offer and a call to action. Export a 720 × 1280 video in your browser.
- **Captioned videos** — Add narration, preview timed captions and download a UTF-8 SRT file.
- **AI images and video** — Connect the generation services below to run background jobs and track credits by organization.

## Technology

Next.js 16 and TypeScript power the interface. Clerk manages organizations and billing. Drizzle connects to PostgreSQL, and private S3-compatible storage holds media. Trigger.dev runs generation tasks through AI Gateway.

## Start here

[Download the beta ZIP](https://github.com/EviLooo/Arabic-HiggsField-Clone/archive/refs/tags/v0.1.0-beta.zip) and extract it, or clone the repository.

```sh
git clone https://github.com/EviLooo/Arabic-HiggsField-Clone.git
cd Arabic-HiggsField-Clone
```

Install [Node.js](https://nodejs.org/) with npm. Tested with Node 24 and npm 11 on Windows. Internet access is needed for packages and fonts. Open a terminal inside the folder containing package.json.

## Local preview

Leave .env.local absent. Run these commands in order.

```sh
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3041
```

Keep the terminal open. Open [the studio](http://127.0.0.1:3041/) and use **English** or **العربية** to switch language. Arabic is the default. The app stores the language in the studio-locale cookie. A language change preserves an open draft. A page reload does not save a draft.

Without a Clerk publishable key, the development server previews the UI and serves no application API requests. Generation is disabled and reference files stay local. Production has no preview bypass.

## Create a local ad

Open [Marketing Studio](http://127.0.0.1:3041/studios/marketing) and choose **تحرير محلي** or **Local editor**. Select a photo or video up to 60 seconds, or use the included sample. The vertical 720 × 1280 export center-crops the source. Enter a headline, offer and call to action. Optional narration replaces any existing audio. Enter one caption per line. Lines get equal time slots, without automatic speech recognition. Scrub through the preview before exporting.

Keep the tab visible during real-time recording. Export uses MediaRecorder in the browser, preferring MP4 with WebM as a fallback. Chrome on Windows is the tested target. Subtitle files use UTF-8 SRT. Local exports require no AI credits and do not enter organization history. To edit an existing generation, download it and choose the file here.

## Verification

Run `npm test`, `npm run typecheck`, `npm run lint` and `npm run build`. With the local preview running, use `npm run test:preview` for Playwright tests in Chrome. Set PREVIEW_URL for a different local port. These tests are designed for a credential-free development instance.

## Connected setup for live AI

Live services require your own credentials. This path has not been verified with live accounts. AI Gateway usage can cost real money even with test billing.

1. Stop preview with Ctrl+C. Copy [.env.example](.env.example) to .env.local next to package.json. In PowerShell use `Copy-Item .env.example .env.local`. Never share the resulting file.
2. **Clerk** — Enable Organizations and require users to join or create one. For generation credits, enable organization billing and create plans with the slugs `studio` and `scale`. Use Clerk's test mode for local subscriptions.
3. **Railway** — Create a PostgreSQL database and a private S3-compatible bucket. Use a database URL reachable from your machine and your worker.
4. **Trigger.dev** — Create a project and replace the `project` value in [trigger.config.ts](trigger.config.ts) with your project reference.
5. **AI Gateway** — Create a Vercel AI Gateway key. Generating media can incur real costs, even when Clerk billing is in test mode.

Fill all matching fields in .env.local. Use the private bucket endpoint, name, region and access keys. Both the worker and app need access to PostgreSQL and storage. The webhook secret is optional locally. Restart both processes after environment changes.

Use the Trigger.dev development key locally. The worker also needs access to `DATABASE_URL`, the `AWS_*` variables and `AI_GATEWAY_API_KEY`. Configure them in Trigger.dev for deployed runs.

### Start the app and worker

Apply the migrations and start Next.js.

```sh
npm run db:migrate
npm run dev -- --hostname 127.0.0.1 --port 3041
```

In a second terminal, start the Trigger.dev worker from the same directory.

```sh
npx trigger.dev@4.9.3 login
npx trigger.dev@4.9.3 dev --env-file .env.local
```

Open [127.0.0.1:3041](http://127.0.0.1:3041), sign in and create an organization. If your balance is zero, choose a test plan on the [pricing page](http://127.0.0.1:3041/pricing). Generate a clip from the Video tab and follow the run in Trigger.dev.

### Troubleshooting

- Still in preview? Check NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY and restart the web server.
- Zero credits? Check the active organization, test subscription and exact plan slug. Reopen [Credits](http://127.0.0.1:3041/credits) to sync billing.
- Pending jobs? Check the worker terminal and matching project reference and keys.

## Deployment

- Deploy the web app and the Trigger.dev tasks separately. Use the production Trigger.dev key on the web server and run the migrations against your production database.
- Point Clerk's billing webhook at `/api/webhooks/clerk` and set `CLERK_WEBHOOK_SIGNING_SECRET` on the web server. Enable subscription.created, subscription.updated, subscription.active, subscriptionItem.active and subscriptionItem.updated.
- For optional Sentry monitoring, set `NEXT_PUBLIC_SENTRY_DSN` and `SENTRY_DSN`. Set `SENTRY_ORG` and `SENTRY_PROJECT` before configuring `SENTRY_AUTH_TOKEN` for source maps.

## 📄 License

[MIT](LICENSE) © 2026 Antonio Erdeljac

Derived from the [original MIT-licensed source](https://github.com/code-with-antonio/open-studio), with Arabic localization and Wahaj branding.
