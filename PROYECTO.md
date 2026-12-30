# PROYECTO.md — `pabloroblescoach.com`

Rules for maintaining this repository consistently across all stages:

1. **Zero Frameworks / Static First:** Plain semantic HTML, CSS custom properties (design tokens), and vanilla JS (`script.js`). Deploy directly on Cloudflare Pages from GitHub (`main`).
2. **Strict Two-Path Architecture & Service Color Palettes:**
   - Homepage (`/es/`, `/en/`) is a 5-second router — never mix full sales copy for both services on the homepage.
   - Service A (Nutrition): `/es/nutricion/` ↔ `/en/nutrition/` — **Light green + white surfaces, black text, orange pop accent** (WCAG AA compliant).
   - Service B (Habit & Mindset Change / Wellness — **The CONTROL System**, 7-step conscious method, **no hypnosis**): `/es/cambio/` ↔ `/en/change/` — **Light blue + white surfaces, black text, dark blue or orange pop accent** (WCAG AA compliant).
   - Discreet bridge to the other service appears **only after** each landing page's final CTA.
3. **Bilingual Parity (`/es/` & `/en/`):**
   - Every content change updates both Spanish and English twin pages with culturally adapted copy (no browser JS translation).
   - Every page declares `<html lang="es|en">`, `canonical`, reciprocal `hreflang` (`es`, `en`, `x-default`), and a text-only `ES | EN` twin-page switcher (no country flags).
   - Root `/` redirects via `functions/index.js` (cookie + `Accept-Language`, defaulting to `/es/`); inner pages never auto-redirect.
4. **Scope-of-Practice & Trust Guardrails:**
   - Frame Service B strictly as **habit & mindset coaching**, never therapy or psychotherapy.
   - Include a clear scope-of-practice disclaimer (*does not replace medical or psychological care*) in both languages.
   - Use real client-supplied photos of Pablo (zero stock photos of people); declare explicit `width`, `height`, and descriptive `alt` on every image.
5. **Security & CSP Hygiene:**
   - Zero inline `<script>` tags, zero inline `on*=` event handlers, zero `javascript:` URLs, zero `innerHTML`/`eval()`.
   - Keep `_headers` CSP restricted strictly to verified origins actually loaded by the site.
   - Never commit secrets, tokens, or `.env` files to Git.
