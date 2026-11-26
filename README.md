# PintDex website (static)

The site for https://pintdex.com. Plain HTML, CSS and a little JavaScript.
No build step, no dependencies, no frameworks. Hosted on GitHub Pages.

    index.html      landing page
    download.html   Android APK, Linux Docker, F-Droid (coming soon), build from source
    docs.html       install, cards, adding beers, stats, backups, settings, app privacy
    privacy.html    website privacy (Plausible, GitHub Pages)
    404.html        "page not found" (uses root-absolute /paths, because GitHub Pages
                    serves it for missing pages at any depth)
    css/style.css   all styling (dark mode only)
    js/main.js      mobile menu, card-flip demo, copy button, docs contents highlight
    js/analytics.js Plausible setup (see below)
    assets/         images (webp), fonts (woff2, + their licenses), screenshots
    CNAME           custom domain for GitHub Pages (pintdex.com)
    .nojekyll       tells GitHub Pages to serve the files as they are
    robots.txt, sitemap.xml

Preview locally: `python3 -m http.server` in this folder, then open http://localhost:8000
(the 404 page only shows up like that on GitHub Pages; locally open /404.html directly).

## GitHub Pages setup

1. Push this folder to its own **public** GitHub repository (Pages on a free account needs a public repo).
   Keep it separate from the app repo.
2. Repo > Settings > Pages: Source "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Custom domain: `pintdex.com` (matches the `CNAME` file). Tick **Enforce HTTPS** once the
   certificate is ready (it can take a while after the DNS change).
4. Verify the domain: your GitHub account Settings > Pages > Add a domain. This stops anyone
   else's repository from taking pintdex.com over.
5. DNS at Namecheap (Advanced DNS): delete the parking records (the `@` URL redirect and the
   `www` CNAME to parkingpage), then add:

   | Type  | Host | Value                |
   |-------|------|----------------------|
   | A     | @    | 185.199.108.153      |
   | A     | @    | 185.199.109.153      |
   | A     | @    | 185.199.110.153      |
   | A     | @    | 185.199.111.153      |
   | AAAA  | @    | 2606:50c0:8000::153  |
   | AAAA  | @    | 2606:50c0:8001::153  |
   | AAAA  | @    | 2606:50c0:8002::153  |
   | AAAA  | @    | 2606:50c0:8003::153  |
   | CNAME | www  | kaya0hz.github.io.   |

   No wildcard (`*`) records: GitHub warns they allow domain takeovers. www then redirects to pintdex.com.

## Plausible analytics

1. Add `pintdex.com` as a site in Plausible.
2. `js/analytics.js` already has `PLAUSIBLE_DOMAIN = "pintdex.com"` and loads the classic script
   with the tagged-events and outbound-links extensions. If Plausible shows you a newer per-site
   snippet (a script URL ending in `pa-....js`), paste that URL into `PLAUSIBLE_SCRIPT_URL`, and
   switch on outbound links in Plausible: Site settings > General > Site installation.
3. Plausible ignores localhost, so local previews send nothing. Set `PLAUSIBLE_DOMAIN = ""` to turn it off.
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

   Also add the **Outbound link clicks** goal: clicks to GitHub Releases are outbound links.
   The events work through CSS classes such as `plausible-event-name=Download+APK`, so you can
   add more by adding a class to any link or button.

If you change what the site collects or where it is hosted, update `privacy.html` and its date.

## When something changes

- **New release:** the version and date on download.html ("Current release") and docs.html
  ("Written for version") are typed by hand. The download buttons link to
  https://github.com/Kaya0Hz/PintDex/releases/latest, so they always point to the newest release.
- **F-Droid listing goes live:** turn the "Coming soon" card on download.html into a real button
  to the F-Droid page, and update the "coming soon" text on index.html and in the download page
  description. Keep the signature warning.
- **Page added or removed:** update sitemap.xml and the footer links on every page (including 404.html).

## Notes

- Colors are from the app's code: neon green #BCF40E, neon purple #983AEC, cream #F4E2BF.
- Fonts: Black Ops One (SIL OFL 1.1) and Special Elite (Apache 2.0), same as the app, converted
  losslessly to woff2. Licenses are in assets/fonts/.
- The six app screenshots are the ones from the app repo's README (sample data).
