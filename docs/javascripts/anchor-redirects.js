// Old deep links into pages that were split into folders keep working:
// /ai/tool_tip/claude_code/#hooks  ->  /ai/tool_tip/claude_code/loops/#hooks
// The page URL itself did not change (claude_code.md became claude_code/index.md),
// so only the #anchor needs a new home. Map: page path suffix -> { anchor: "subpage/" }.
(function () {
  var MAP = window.__ANCHOR_REDIRECTS__ || {};

  function redirect() {
    var hash = decodeURIComponent((location.hash || "").slice(1));
    if (!hash) return;
    if (document.getElementById(hash)) return; // anchor still exists here
    for (var suffix in MAP) {
      if (!location.pathname.endsWith(suffix)) continue;
      var target = MAP[suffix][hash];
      if (target) {
        location.replace(location.pathname + target + "#" + hash);
      }
      return;
    }
  }

  if (window.document$ && typeof window.document$.subscribe === "function") {
    window.document$.subscribe(redirect); // Material instant navigation
  } else {
    document.addEventListener("DOMContentLoaded", redirect);
  }
  window.addEventListener("hashchange", redirect);
})();
