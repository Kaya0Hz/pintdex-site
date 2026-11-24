/* ==========================================================================
   Plausible Analytics (cookie-free, stores no personal data, no consent banner)

   The site is set up for pintdex.com. Two ways to load Plausible:

   1. Classic script (used now): PLAUSIBLE_DOMAIN must match the site exactly
      as you added it in Plausible ("pintdex.com", no https://, no slash).
      It loads the classic script with two extensions switched on:
        tagged-events   -> clicks on elements with a class like
                           "plausible-event-name=Download+APK"
        outbound-links  -> clicks on links that leave the site (GitHub, ...)

   2. Newer per-site script: Plausible may show you a snippet whose script URL
      ends in your own site id, like https://plausible.io/js/pa-XXXXXXXX.js.
      To use it, paste that URL into PLAUSIBLE_SCRIPT_URL below. It then
      replaces the classic script. Outbound link clicks for that script are
      switched on in Plausible: Site settings > General > Site installation.

   Plausible ignores visits from localhost, so previewing locally sends nothing.
   Set PLAUSIBLE_DOMAIN to "" to switch analytics off completely.
   ========================================================================== */
(function () {
  "use strict";

  var PLAUSIBLE_DOMAIN = "pintdex.com";
  var PLAUSIBLE_HOST = "https://plausible.io";
  var PLAUSIBLE_SCRIPT_URL = ""; // optional: the pa-....js URL from your Plausible snippet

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
    window.plausible.init();
    s.async = true;
    s.src = PLAUSIBLE_SCRIPT_URL;
  } else {
    s.defer = true;
    s.setAttribute("data-domain", PLAUSIBLE_DOMAIN);
    s.src = PLAUSIBLE_HOST + "/js/script.tagged-events.outbound-links.js";
  }
  document.head.appendChild(s);
})();
