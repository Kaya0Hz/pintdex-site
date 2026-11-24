/* ==========================================================================
   Plausible Analytics (cookie-free, no personal data, no consent banner needed)

   SET YOUR SITE HERE. Until PLAUSIBLE_DOMAIN is changed from the placeholder,
   nothing is loaded and nothing is sent anywhere.

   - PLAUSIBLE_DOMAIN: the site domain exactly as you add it in Plausible
     (e.g. "pintdex.app", no https://, no trailing slash).
   - PLAUSIBLE_HOST: leave as is for Plausible Cloud. If you self-host Plausible,
     put your instance origin here (e.g. "https://stats.example.com").

   This is the classic Plausible snippet with two extensions switched on:
     tagged-events   -> clicks on elements with a class like "plausible-event-name=Download+APK"
     outbound-links  -> clicks on links that leave the site (GitHub, Releases, ...)
   If Plausible's dashboard shows you a newer per-site snippet (script URL ending
   in a site id), you can use that instead: delete this file and paste your
   snippet into the <head> of index.html, download.html and docs.html.
   ========================================================================== */
(function () {
  "use strict";

  var PLAUSIBLE_DOMAIN = "pintdex.example"; // <-- CHANGE ME
  var PLAUSIBLE_HOST = "https://plausible.io";

  if (!PLAUSIBLE_DOMAIN || PLAUSIBLE_DOMAIN === "pintdex.example") {
    return; // not configured yet: stay completely silent
  }

  // Queue for events fired before the script has loaded
  window.plausible =
    window.plausible ||
    function () {
      (window.plausible.q = window.plausible.q || []).push(arguments);
    };

  var s = document.createElement("script");
  s.defer = true;
  s.setAttribute("data-domain", PLAUSIBLE_DOMAIN);
  s.src = PLAUSIBLE_HOST + "/js/script.tagged-events.outbound-links.js";
  document.head.appendChild(s);
})();
