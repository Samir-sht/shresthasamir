# Samir Shrestha — Portfolio

Personal portfolio for Samir Shrestha, Technical Support Engineer. Live at https://shresthasamir.name.np

Plain HTML, CSS and JavaScript, plus one Cloudflare Worker for the AI chat assistant (Google Gemini).

## Run locally

Needs Node.js 18 or newer. No `npm install` required.

1. Copy `.env.example` to `.env` and put your Gemini API key in it.
2. Run:

   ```bash
   npm run dev
   ```

3. Open http://localhost:3000

You can also preview with VS Code Live Server; the chat will use the local server from `npm run dev` if it is running.

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | All page content, SEO meta tags and structured data |
| `styles.css` | Design, layout, animations and responsive rules |
| `script.js` | Loading screen, reveal animations, counters, nav, cursor effects |
| `chat.js` | Chat widget in the browser (talks only to `/api/chat`) |
| `api/chat.js` | Cloudflare Worker: holds the assistant's instructions and Samir's facts, calls Gemini with the key from `GEMINI_API_KEY` |
| `dev-server.js` | Local server for development (serves the site and `/api/chat`) |
| `robots.txt`, `sitemap.xml`, `site.webmanifest`, `og-image.png` | SEO and sharing |

To change what the chatbot knows, edit the facts in `api/chat.js`.

## Deployment

- **Site:** GitHub Pages serves the files from the `main` branch (the `CNAME` file keeps the custom domain). Every push to `main` updates the live site.
- **Chat assistant:** a Cloudflare Worker runs `api/chat.js` on the route `shresthasamir.name.np/api/*`, so the chat calls `/api/chat` on the same domain. The domain's DNS is proxied through Cloudflare (orange cloud), which is what lets the Worker route take effect.

To update the Worker after changing `api/chat.js`: Cloudflare dashboard → Workers & Pages → the chat worker → Edit code → paste the new file → Deploy.

Worker settings:

| Setting | Value |
| --- | --- |
| Secret `GEMINI_API_KEY` | Your Gemini API key (Settings → Variables and Secrets, type: Secret) |
| Route | `shresthasamir.name.np/api/*` (Settings → Domains & Routes) |
| Optional variable `GEMINI_MODEL` | Comma-separated models to try in order, default `gemini-flash-latest,gemini-flash-lite-latest` |

## Secrets

The API key lives only in `.env` locally (ignored by git) and as a Cloudflare Worker secret. Never commit it.
