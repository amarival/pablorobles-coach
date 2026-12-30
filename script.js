(() => {
  "use strict";

  // Persist explicit user language choice in a SameSite=Lax cookie for functions/index.js
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-lang]");
    if (!link) return;
    const lang = link.getAttribute("data-lang");
    if (lang === "es" || lang === "en") {
      document.cookie = `lang=${lang}; Path=/; Max-Age=31536000; SameSite=Lax`;
    }
  });
})();
