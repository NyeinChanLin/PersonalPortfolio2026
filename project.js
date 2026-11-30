/* Project pages: the shared menu, contact links and the one looping clip */
(() => {
  "use strict";

  // Fill these in to switch on the contact buttons and the Behance card.
  const LINKS = {
    email: "",       // e.g. "hello@example.com"
    linkedin: "",    // e.g. "https://www.linkedin.com/in/your-handle/"
    behance: "",     // e.g. "https://www.behance.net/your-handle"
    instagram: "",   // e.g. "https://www.instagram.com/your-handle/"
    resume: "",      // e.g. a Dropbox or Google Drive link to your résumé PDF
  };

  const $ = (s, r = document) => r.querySelector(s);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (a = 1) => Math.random() * a;

  /* ---------- Links ---------- */
  const setLink = (id, url) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (url) { el.href = url; if (url.startsWith("http")) { el.target = "_blank"; el.rel = "noopener"; } }
    else { el.removeAttribute("target"); el.title = "Link coming soon"; }
  };
  setLink("mailLink", LINKS.email && "mailto:" + LINKS.email);
  setLink("linkedinLink", LINKS.linkedin);
  setLink("behanceLink", LINKS.behance);
  setLink("instagramLink", LINKS.instagram);
  setLink("navLinkedin", LINKS.linkedin);
  setLink("navBehance", LINKS.behance);
  setLink("navInstagram", LINKS.instagram);
  setLink("navResume", LINKS.resume);

  /* ---------- Menu ---------- */
  (() => {
    const btn = $("#menuBtn"), nav = $("#nav"), close = $("#navClose");
    let timer;
    const set = (open) => {
      clearTimeout(timer);
      btn.setAttribute("aria-expanded", open);
      document.documentElement.classList.toggle("menu-open", open);
      if (open) { nav.hidden = false; requestAnimationFrame(() => nav.classList.add("open")); close.focus(); }
      else { nav.classList.remove("open"); timer = setTimeout(() => (nav.hidden = true), reduced ? 0 : 560); btn.focus({ preventScroll: true }); }
    };
    btn.addEventListener("click", () => set(true));
    close.addEventListener("click", () => set(false));
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
    addEventListener("keydown", (e) => {
      if (nav.hidden) return;
      if (e.key === "Escape") set(false);
      if (e.key === "Tab") { // keep focus inside the open menu
        const f = [...nav.querySelectorAll("button, a")], first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  })();

  if (reduced) document.querySelectorAll("video").forEach((v) => { v.removeAttribute("autoplay"); v.pause(); v.controls = true; });
})();
