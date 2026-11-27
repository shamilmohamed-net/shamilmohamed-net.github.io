// Mohamed Shamil — portfolio scripts: theme toggle, mobile menu, contact form

// ── Contact form endpoint ────────────────────────────────────────────
// Replace YOUR_FORM_ID with the ID Formspree gives you (e.g. "xyzabcde").
const FORMSPREE_ENDPOINT = "https://formspree.io/f/YOUR_FORM_ID";

(function () {
  const root = document.documentElement;

  // Theme: saved choice → system preference → light
  function savedTheme() {
    try { return localStorage.getItem("theme"); } catch (e) { return null; }
  }
  function applyTheme(t) {
    root.setAttribute("data-theme", t);
    const btn = document.getElementById("themeBtn");
    if (btn) {
      btn.textContent = t === "dark" ? "☀" : "☾";
      btn.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
    }
  }
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme() || (prefersDark ? "dark" : "light"));

  document.addEventListener("DOMContentLoaded", function () {
    applyTheme(root.getAttribute("data-theme"));

    const themeBtn = document.getElementById("themeBtn");
    if (themeBtn) themeBtn.addEventListener("click", function () {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem("theme", next); } catch (e) { /* storage unavailable */ }
    });

    // Mobile menu
    const menuBtn = document.getElementById("menuBtn");
    const menu = document.getElementById("menu");
    if (menuBtn && menu) {
      menuBtn.addEventListener("click", function () { menu.classList.toggle("open"); });
      menu.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () { menu.classList.remove("open"); });
      });
    }

    // Footer year
    const yr = document.getElementById("year");
    if (yr) yr.textContent = new Date().getFullYear();

    // Contact form
    const form = document.getElementById("contactForm");
    if (!form) return;
    const status = document.getElementById("formStatus");
    const submitBtn = form.querySelector("button[type=submit]");

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      status.className = ""; status.textContent = "";

      if (FORMSPREE_ENDPOINT.includes("YOUR_FORM_ID")) {
        status.className = "err";
        status.textContent = "The contact form isn't connected yet. Please email me directly.";
        return;
      }
      if (!form.checkValidity()) { form.reportValidity(); return; }

      submitBtn.disabled = true; submitBtn.textContent = "Sending…";
      try {
        const res = await fetch(FORMSPREE_ENDPOINT, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" }
        });
        if (res.ok) {
          form.reset();
          status.className = "ok";
          status.textContent = "Thank you! Your message has been sent. I'll reply as soon as I can.";
        } else {
          const data = await res.json().catch(function () { return {}; });
          status.className = "err";
          status.textContent = (data.errors && data.errors.map(function (x) { return x.message; }).join(", "))
            || "Sorry, something went wrong. Please email me directly.";
        }
      } catch (err) {
        status.className = "err";
        status.textContent = "Network error. Please check your connection or email me directly.";
      } finally {
        submitBtn.disabled = false; submitBtn.textContent = "Send Message";
      }
    });
  });
})();
