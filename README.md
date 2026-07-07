# Flow

Flow is a personal AI chat assistant, branded as your own product and powered
by the Pollinations.ai API behind the scenes. Visitors never see Pollinations,
never need an account, and never touch an API key — you control everything
from one config file.

```
flow/
├── backend/
│   ├── server.js        # Express API: /api/config, /api/chat (streaming proxy)
│   ├── config.js         # Branding, models, system prompt, rate limits
│   ├── .env.example       # Copy to .env and fill in your key
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx        # State, streaming logic, local storage
│   │   └── components/    # Sidebar, ChatWindow, Message, Settings, etc.
│   └── package.json
└── README.md
```

## 1. Install

```bash
# Backend
cd backend
npm install
cp .env.example .env   # then edit .env if you have a Pollinations API key

# Frontend
cd ../frontend
npm install
```

## 2. Run locally

```bash
# Terminal 1
cd backend
npm run dev        # http://localhost:8787

# Terminal 2
cd frontend
npm run dev         # http://localhost:5173
```

The frontend dev server proxies `/api/*` to the backend automatically (see
`frontend/vite.config.js`).

## 3. Configure the API key

Open `backend/.env` and set:

```
POLLINATIONS_API_KEY=your-key-here
```

Pollinations works without a key on its free tier, so this is optional. The
key is read only on the server in `backend/config.js` and is never sent to
the browser — the frontend only ever calls your own `/api/chat` endpoint.

## 4. Add, remove, or rename models

Edit `backend/models` in `backend/config.js`:

```js
models: {
  available: [
    { id: 'openai', label: 'Flow (Balanced)' },
    { id: 'openai-large', label: 'Flow Pro (Advanced)' },
  ],
  default: 'openai',
},
```

- `id` is the model name sent to Pollinations.
- `label` is what shows up in the dropdown — brand it however you like.
- The frontend fetches this list from `/api/config` at startup, so the
  dropdown and settings panel update automatically. No frontend code changes
  needed.

## 5. Change branding

Also in `backend/config.js`:

```js
appName: 'Flow',
poweredBy: '05 AI',
systemPrompt: '...',
```

`appName` and `poweredBy` flow through to the sidebar, empty-state screen,
settings panel, and the assistant's own self-description, since the system
prompt tells it to always identify as `appName`. Edit `systemPrompt` to
change personality, tone, or add house rules — no other file needs touching.

## 6. How it works

- **Chat**: The frontend POSTs the conversation to `backend`'s `/api/chat`.
  The backend prepends the system prompt, forwards the request to
  Pollinations' OpenAI-compatible endpoint with `stream: true`, and pipes the
  Server-Sent-Events response straight back to the browser. `App.jsx` reads
  the stream chunk by chunk and appends text to the assistant's message as it
  arrives.
- **History**: Conversations are stored as JSON in `localStorage` under the
  key `flow.conversations` — nothing is stored server-side, so there's no
  database to run or pay for.
- **Security**: `backend/server.js` validates every incoming message
  (role, length, count), rejects unknown model ids, and rate-limits `/api/chat`
  to 30 requests/minute/IP by default (`config.rateLimit`). The API key never
  leaves the server process.
- **Design**: Tailwind config in `frontend/tailwind.config.js` defines the
  glass/blur/rounded-corner tokens used throughout; `dark` mode is a class
  toggled on `<html>` and persisted in `localStorage`.

## 7. Deploy for free

**Backend — Render (free tier)**
1. Push this repo to GitHub.
2. On Render: New → Web Service → connect the repo, root directory
   `backend`.
3. Build command: `npm install`. Start command: `npm start`.
4. Add environment variables from `.env.example` (at least `PORT` is set
   automatically by Render; add `POLLINATIONS_API_KEY` and set
   `CORS_ORIGIN` to your frontend's URL once you have it).
5. Deploy. Note the public URL, e.g. `https://flow-backend.onrender.com`.

**Frontend — Vercel**
1. On Vercel: New Project → import the repo, root directory `frontend`.
2. Framework preset: Vite. Build command: `npm run build`. Output dir: `dist`.
3. Add a rewrite so `/api/*` reaches your backend — in
   `frontend/vercel.json`:
   ```json
   { "rewrites": [{ "source": "/api/:path*", "destination": "https://flow-backend.onrender.com/api/:path*" }] }
   ```
4. Deploy. Then go back to Render and set `CORS_ORIGIN` to your Vercel URL.

**Alternative**: Cloudflare Pages (frontend) + Railway free tier (backend)
work the same way — build the frontend with `npm run build` and point its
API calls at the backend's public URL.

No database or paid storage is required; everything a user sees is either
static (frontend) or held in their own browser (conversation history).
