# Samir Shrestha — Portfolio

Personal portfolio for Samir Shrestha, Technical Support Engineer. Live at https://shresthasamir.name.np

Plain HTML, CSS and JavaScript, plus one serverless function for the AI chat assistant (Google Gemini).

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
| `api/chat.js` | Serverless function: holds the assistant's instructions and Samir's facts, calls Gemini with the key from `GEMINI_API_KEY` |
| `dev-server.js` | Local server for development (serves the site and `/api/chat`) |
| `robots.txt`, `sitemap.xml`, `site.webmanifest`, `og-image.png` | SEO and sharing |

To change what the chatbot knows, edit the facts in `api/chat.js`.

## Deployment

The chat assistant needs a host that runs serverless functions. On **Vercel**:

1. Import this repository at vercel.com (no build settings needed).
2. In Project Settings → Environment Variables add `GEMINI_API_KEY`.
3. Add the domain `shresthasamir.name.np` in Project Settings → Domains and update DNS as Vercel shows.

GitHub Pages can serve the site too (the `CNAME` file keeps the custom domain), but the chat assistant will not reply there because Pages cannot run the server function.

## Secrets

The API key lives only in `.env` locally (ignored by git) and in the host's environment variables. Never commit it.
