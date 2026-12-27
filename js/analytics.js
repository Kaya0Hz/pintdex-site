/* ==========================================================================
   Plausible Analytics (no cookies, stores no personal data)

   The site is set up for pintdex.com. Two ways to load Plausible:

   1. Classic script (fallback, only used if PLAUSIBLE_SCRIPT_URL is empty):
      PLAUSIBLE_DOMAIN must match the site exactly
      as you added it in Plausible ("pintdex.com", no https://, no slash).
      It loads the classic script with two extensions switched on:
        tagged-events   -> clicks on elements with a class like
                           "plausible-event-name=Download+APK"
        outbound-links  -> clicks on links that leave the site (GitHub, ...)

   2. Per-site script (used now): the snippet Plausible gave for pintdex.com,
      with its script URL in PLAUSIBLE_SCRIPT_URL below. It replaces the
      classic script. Outbound link clicks for that script are
      switched on in Plausible: Site settings > General > Site installation.

   It only runs on pintdex.com, so previewing anywhere else sends nothing.
   Set PLAUSIBLE_DOMAIN to "" to switch analytics off completely.
   ========================================================================== */
(function () {
  "use strict";

  var PLAUSIBLE_DOMAIN = "pintdex.com";
  var PLAUSIBLE_HOST = "https://plausible.io";
  var PLAUSIBLE_SCRIPT_URL = "https://plausible.io/js/pa-gZeWjdoPtb4KD2O1xDlZ6.js"; // per-site script from the Plausible snippet

  // Count real visits only: previews on another address load nothing
  if (!/^(www\.)?pintdex\.com$/.test(location.hostname)) return;

  if (!PLAUSIBLE_DOMAIN && !PLAUSIBLE_SCRIPT_URL) {
    return; // analytics off: load nothing, send nothing
  }

  // Queue for events fired before the script has loaded
  window.plausible =
    window.plausible ||
    function () {
      (window.plausible.q = window.plausible.q || []).push(arguments);
    };

  var s = document.createElement("script");
  if (PLAUSIBLE_SCRIPT_URL) {
    // Newer per-site script: same queue, plus the init() call from Plausible's snippet
    window.plausible.init =
      window.plausible.init ||
      function (options) {
        window.plausible.o = options || {};
      };
    window.plausible.init({ formSubmissions: false }); // "Make a card" is a demo, so its form is not counted
    s.async = true;
    s.src = PLAUSIBLE_SCRIPT_URL;
  } else {
    s.defer = true;
    s.setAttribute("data-domain", PLAUSIBLE_DOMAIN);
    s.src = PLAUSIBLE_HOST + "/js/script.tagged-events.outbound-links.js";
  }
  document.head.appendChild(s);
})();
