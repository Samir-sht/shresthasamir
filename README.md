# Samir Shrestha — Portfolio

Personal portfolio for Samir Shrestha, Technical Support Engineer. Live at https://shresthasamir.name.np

Plain HTML, CSS and JavaScript. No build step, no server, no dependencies.

## Run locally

Open `index.html` in a browser, or use VS Code's Live Server extension.

## Files

| Path | What it holds |
| --- | --- |
| `index.html` | All page content, SEO meta tags and structured data |
| `styles.css` | Design, layout, animations and responsive rules |
| `script.js` | Loading screen, reveal animations, counters, nav, cursor effects |
| `chat.js` | Chat assistant: answers visitors' questions from the facts written in this file, entirely in the browser |
| `robots.txt`, `sitemap.xml`, `site.webmanifest`, `og-image.png` | SEO and sharing |
| `CNAME` | Custom domain for GitHub Pages |

## Updating the chat assistant

All answers live in the `INTENTS` list at the top of `chat.js`. Each entry has:

- `keywords` / `phrases`: words that trigger it
- `answer`: the reply (supports `**bold**`, links and `- ` bullet lists)
- `next`: follow-up questions shown as buttons

When you change something on the site (a new job, a new result), update the matching answer in `chat.js` too.

## Deployment

GitHub Pages serves the `main` branch. Every push to `main` updates the live site.

**After changing `styles.css`, `script.js` or `chat.js`,** bump the `?v=` number on their links at the top and bottom of `index.html` (for example `?v=20261208b` → `?v=20261209a`). Cloudflare and browsers cache these files for hours; a new number makes everyone get the new version immediately.
