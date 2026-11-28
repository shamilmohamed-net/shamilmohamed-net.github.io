// Mohamed Shamil — portfolio scripts: theme toggle, mobile menu, contact form

// ── Contact form endpoint ────────────────────────────────────────────
// Replace YOUR_FORM_ID with the ID Formspree gives you (e.g. "xyzabcde").
const FORMSPREE_ENDPOINT = "https://formspree.io/f/xyewagld";

(function () {
  const root = document.documentElement;

  // Theme: saved choice, otherwise dark
  function savedTheme() {
    try { return localStorage.getItem("theme"); } catch (e) { return null; }
  }
  function applyTheme(t) {
    root.setAttribute("data-theme", t);
    const btn = document.getElementById("themeBtn");
    if (btn) btn.setAttribute("aria-label", t === "dark" ? "Switch to light mode" : "Switch to dark mode");
  }
  applyTheme(savedTheme() || "dark");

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
      const setMenu = function (open) {
        menu.classList.toggle("open", open);
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
        menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      };
      menuBtn.addEventListener("click", function () { setMenu(!menu.classList.contains("open")); });
      menu.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () { setMenu(false); });
      });
    }

    // Footer year
    const yr = document.getElementById("year");
    if (yr) yr.textContent = new Date().getFullYear();

    // Network map: highlight the selected node's link and describe the project
    const map = document.getElementById("netmap");
    const mapCap = document.getElementById("netmapCaption");
    if (map && mapCap) {
      const capDefault = mapCap.innerHTML;
      const clear = function () {
        map.querySelectorAll(".on").forEach(function (el) { el.classList.remove("on"); });
      };
      map.querySelectorAll(".node").forEach(function (node) {
        const show = function () {
          clear();
          node.classList.add("on");
          const link = document.getElementById(node.getAttribute("data-link"));
          if (link) link.classList.add("on");
          const title = document.createElement("b");
          title.textContent = node.getAttribute("data-title");
          mapCap.replaceChildren(title, document.createTextNode(node.getAttribute("data-desc")));
        };
        node.addEventListener("mouseenter", show);
        node.addEventListener("focus", show);
      });
      const reset = function () { clear(); mapCap.innerHTML = capDefault; };
      map.addEventListener("mouseleave", reset);
      map.addEventListener("focusout", function (e) { if (!map.contains(e.relatedTarget)) reset(); });
    }

    // Contact form
    const form = document.getElementById("contactForm");
    if (!form) return;
    const status = document.getElementById("formStatus");
    const submitBtn = form.querySelector("button[type=submit]");
    const submitLabel = submitBtn.textContent;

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
        submitBtn.disabled = false; submitBtn.textContent = submitLabel;
      }
    });
  });
})();
