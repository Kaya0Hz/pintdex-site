# PintDex website (static)

Plain HTML, CSS and a little JavaScript. No build step, no dependencies, no frameworks.
Upload the contents of this folder to any static host (GitHub Pages, Netlify, Cloudflare Pages, nginx...).

    index.html      landing page
    download.html   Android APK, Linux Docker, F-Droid (coming soon), build from source
    docs.html       install, cards, adding beers, stats, backups, settings, privacy
    css/style.css   all styling (dark mode only)
    js/main.js      mobile menu, card-flip demo, copy button, docs contents highlight
    js/analytics.js Plausible setup (see below)
    assets/         images (webp), fonts (+ their licenses), screenshots

Preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000

## Plausible analytics

1. Add your site in Plausible (cloud, or your own self-hosted instance).
2. Open `js/analytics.js` and set `PLAUSIBLE_DOMAIN` to that domain (e.g. `pintdex.app`, no https://).
   Self-hosting? Also set `PLAUSIBLE_HOST` to your instance, e.g. `https://stats.example.com`.
3. Until you change the placeholder, the script loads nothing and sends nothing.
4. In Plausible: Site settings > Goals > add these **custom events** to see them in the dashboard:

| Event name              | Fires when                                   |
|-------------------------|----------------------------------------------|
| Download APK            | "Download APK" on the Download page          |
| Download APK hero       | "Get the Android app" in the home hero       |
| Download APK footer-cta | "Get the Android app" in the home bottom CTA |
| Copy Docker command     | Copy button on the Docker commands           |
| Flip card demo          | Flip button or tapping the card, home tour   |
| Tour dot                | A step dot in the home page app tour         |
| GitHub header           | GitHub link in the top nav                   |
| GitHub watch fdroid     | "PintDex on GitHub" in the F-Droid card      |
| README link             | README link on the Download page             |

   Also turn on the **Outbound link clicks** goal: clicks to GitHub Releases are outbound links.
   The events work through CSS classes such as `plausible-event-name=Download+APK` (the "tagged events"
   feature), so you can add more by adding a class to any link or button.
5. If Plausible gives you a newer per-site snippet, you can paste it into the `<head>` of the three pages instead
   and delete `js/analytics.js` (and its `<script>` tag).

The footer says the site uses Plausible; the app itself never goes online.

## Still to fill in once you have a domain

- `<link rel="canonical">`, and absolute URLs for `og:image` / `og:url` (marked with a TODO comment in each page's head)
- A sitemap.xml if you want one
- Contact details in the footer

## Notes

- Colors are from the app's code: neon green #BCF40E, neon purple #983AEC, cream #F4E2BF.
- Fonts: Black Ops One (SIL OFL 1.1) and Special Elite (Apache 2.0), same as the app. Licenses are in assets/fonts/.
- The Android button links to https://github.com/Kaya0Hz/PintDex/releases/latest, so it never goes stale.
  The version number on the Download page (1.0.0) is typed by hand: update it when you release.
- The six app screenshots are the ones from the repo/README.
