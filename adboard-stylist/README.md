# AdBoard · AI personal stylist

The Mirror marketing site plus a working Studio where a visitor uploads a photo,
gets an AI style profile, personalised recommendations, a colour palette,
complete outfits and a virtual try-on.

- **client/** React 18, Vite, Tailwind CSS, GSAP, Framer Motion, Lucide React
- **server/** Node.js, Express, SQLite, with adapters for two AI services

## The three AI capabilities

| Capability | Provider | Key in `server/.env` | Used in |
|---|---|---|---|
| Photo analysis | Claude API or Gemini API (vision) | `ANTHROPIC_API_KEY` or `GEMINI_API_KEY` | Step 2 |
| Recommendations, palette, outfits | Claude API or Gemini API (text) | same key | Steps 3 to 5 |
| Virtual try-on | FASHN API | `FASHN_API_KEY` | Step 6 |

Without a key, that feature is switched off and the Studio says "not connected".
Nothing is simulated.

## Trying it for free

Set one of these in `server/.env`, then restart the server:

| Option | Setting | What you get |
|---|---|---|
| Test mode | `TEST_MODE=true` | Every screen works with fixed sample data, labelled "Test data" throughout. No AI is called and nothing is sent. The try-on step returns your own photo unchanged. Use it to test the interface, not the AI. |
| Gemini free tier | `GEMINI_API_KEY=...` from https://aistudio.google.com/apikey | Real photo analysis and recommendations within Google's free limits. On the free tier Google may use submitted content to improve its products, so use photos you are comfortable sharing. Try-on stays off. |
| Anthropic starter credit | `ANTHROPIC_API_KEY=...` | Real analysis with Claude, paid from the one-time credit new Console accounts can claim. |

If both an Anthropic and a Gemini key are set, Claude is used unless `AI_PROVIDER=gemini`.
`TEST_MODE=true` overrides everything; turn it off before real use.

The Gemini adapter was tested against a stand-in endpoint, not Google's live API.
If Google rejects a request, check `GEMINI_MODEL` against the free-tier models on
https://ai.google.dev/gemini-api/docs/pricing and look at the `[gemini]` line in
the server log.

## Run it locally

You need Node.js 22.13 or newer. The database uses Node's built-in SQLite, so no
compiler or build tools are required.

On Windows, if an earlier install failed, delete `server/node_modules` first.

```bash
npm run setup                      # installs server and client packages
cp server/.env.example server/.env # then add your API keys to server/.env
npm run dev:server                 # terminal 1, http://localhost:8787
npm run dev:client                 # terminal 2, http://localhost:5173
```

Open http://localhost:5173 for the site and http://localhost:5173/studio for the app.

Production: `npm run build` then `npm start`. The Express server serves the built
client and the API together on one port. Put it behind HTTPS and set
`NODE_ENV=production` so the session cookie is marked secure.

## Photography and the sample catalogue

- Every image is real stock photography from Unsplash, loaded from its image CDN.
  Photographers are listed in `CREDITS.md`.
- `server/src/catalogue.js` holds 41 **sample products** (name, type, range, colour,
  photo). They are not real inventory and have no prices. The stylist can only
  recommend products from this file, so every recommendation has a matching photo.
- `client/src/data/photos.js` holds the marketing page's model photos, style tiles
  and trending items.
- To use your own products, replace the catalogue entries and point `photo` at
  your own image URLs (adjust `Photo.jsx` and the server's image security header,
  which currently allows only `images.unsplash.com`).

## Deploying free on Render

`render.yaml` sets everything up. Push the project to GitHub, then in Render choose
**New > Blueprint** and select the repository. It starts in test mode; add a
`GEMINI_API_KEY` (or another key) in the Render dashboard and set `TEST_MODE` to
`false` for real AI results.

Free-plan limits: the service sleeps after 15 minutes without visitors and takes
about a minute to wake, and all stored files (photos, profiles, saved outfits) are
lost on every restart. Use a paid instance with a disk mounted at `server/data`
for real users.

## Before you go live

1. **Verify model names.** `CLAUDE_MODEL` and `FASHN_MODEL` in `.env` must match
   what your accounts offer. Check https://docs.claude.com and https://docs.fashn.ai.
2. **Run one real request through each provider.** This code was tested end to end
   against stand-in endpoints that mimic both APIs, not against the live services.
3. **Publish a privacy policy** that names Anthropic and FASHN as processors, and
   check each provider's data-retention terms. Photos of people are personal data.
4. **Replace the stock photography.** Check the Unsplash License for your use, and
   swap in your own model and product photos; stock photos of people should not
   be presented as your customers or as AI results.
5. **Garment images.** Try-on needs a picture of the garment. Today the visitor
   uploads one; connect your product catalogue to offer one-tap try-on.

## How photos are protected

- Uploads are checked by file signature, re-encoded as JPEG, resized, and stripped
  of metadata (including GPS) before being stored.
- Files live in `server/data/uploads`, outside any public folder, and are served
  only to the browser session that uploaded them.
- A photo goes to an AI provider only when the visitor presses Analyse or Generate
  try-on. Recommendations are generated from text; the photo is not sent again.
- Visitors can delete the photo, or everything, at any time. Idle sessions and
  their files are deleted after `DATA_TTL_HOURS` (24 by default).
- No accounts: an anonymous, httpOnly session cookie ties data to one browser.
- The upload step asks for consent and confirmation that the visitor is 18 or older.
- AI routes are rate-limited per session to control cost.

## How the analysis behaves

The analysis prompt (`server/src/ai/claude.js`) asks for four styling attributes
only: apparent skin depth, estimated undertone, face shape and shoulder-to-hip
balance, each with a confidence level and a note. It is told to answer
"uncertain" or "not assessable" when lighting or framing does not support a call,
to refuse photos with no person, several people or a child, and never to infer
ethnicity, age, health, weight or identity. Visitors can correct or skip every
attribute, and their own preferences outrank the photo.

## Project structure

```
server/src/
  index.js            Express app, security headers, error handling
  config.js           Environment settings
  db.js               SQLite schema (sessions, photos, profiles,
                      recommendations, outfits, tryons)
  session.js          Anonymous cookie session
  storage.js          Image validation, clean-up, private file storage, expiry
  profile.js          Merges AI analysis with visitor corrections
  routes/api.js       All /api routes
  ai/schemas.js       Structured-output schemas and shared vocabularies
  ai/stylist.js       Prompts, provider choice, photo analysis and recommendations
  ai/claude.js        Claude transport
  ai/gemini.js        Gemini transport
  ai/testdata.js      Fixed sample data for TEST_MODE
  catalogue.js        Sample product catalogue
  ai/fashn.js         Virtual try-on

client/src/
  App.jsx             Chooses the marketing page or the Studio
  pages/              Landing.jsx, Studio.jsx
  components/         Marketing sections and shared UI
  studio/             StudioContext, step screens, Studio components
  api/client.js       Calls to the Express API
```

## API routes

| Route | Purpose |
|---|---|
| `GET /api/me` | Everything saved for this browser, plus which AI services are connected |
| `POST /api/photo`, `GET /api/photo/file`, `DELETE /api/photo` | Upload, view, delete the photo |
| `POST /api/analyze` | Run photo analysis |
| `PUT /api/profile` | Save corrections, skips and preferences |
| `POST /api/recommendations`, `PUT /api/recommendations` | Generate, or save manual edits |
| `POST /api/outfits`, `DELETE /api/outfits/:id` | Saved outfits |
| `POST /api/tryon`, `GET /api/tryon/:id`, `GET /api/tryon/:id/image` | Start, poll and view a try-on |
| `DELETE /api/me` | Delete everything for this browser |

## Swapping providers

Each provider sits behind one file. To add another vision model, copy
`ai/gemini.js`, keep its `callStructured` export, and register it in `ai/stylist.js`. To use a
different try-on service, replace `ai/fashn.js` and keep `startTryOn`,
`checkTryOn` and `downloadResult`.
