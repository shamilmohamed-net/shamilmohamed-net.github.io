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

    // Network map: highlight a device and its links, and show it in the router console
    const map = document.getElementById("netmap");
    const term = document.getElementById("netmapCaption");
    if (map && term) {
      const fig = map.closest(".topo") || map;
      const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const defaultConsole = term.innerHTML;
      let typing = null;
      let current = null;

      const highlight = function (node) {
        map.querySelectorAll(".on").forEach(function (el) { el.classList.remove("on"); });
        if (!node) return;
        node.classList.add("on");
        (node.getAttribute("data-link") || "").split(" ").forEach(function (id) {
          const el = id && document.getElementById(id);
          if (el) el.classList.add("on");
        });
      };
      const para = function (cls, text) {
        const p = document.createElement("p");
        p.className = cls;
        p.textContent = text;
        return p;
      };
      const showDevice = function (node) {
        if (current === node) return;
        current = node;
        highlight(node);
        clearInterval(typing);
        const command = "show project " + node.getAttribute("data-key");
        const line = document.createElement("p");
        const prompt = document.createElement("span");
        prompt.className = "prompt";
        prompt.textContent = "ms-core#";
        const cmd = document.createElement("span");
        const cursor = document.createElement("span");
        cursor.className = "cursor";
        line.append(prompt, cmd, cursor);
        const meta = para("t-meta", "status ");
        const up = document.createElement("span");
        up.className = "ok";
        up.textContent = "up";
        meta.append(up, " · click the device to open the case study");
        const output = [para("t-title", node.getAttribute("data-title")), para("t-desc", node.getAttribute("data-desc")), meta];
        term.replaceChildren(line);
        if (reduceMotion) { cmd.textContent = command; term.append(...output); return; }
        let i = 0;
        typing = setInterval(function () {
          i += 1;
          cmd.textContent = command.slice(0, i);
          if (i >= command.length) { clearInterval(typing); term.append(...output); }
        }, 18);
      };
      const reset = function () {
        clearInterval(typing);
        current = null;
        highlight(null);
        term.innerHTML = defaultConsole;
      };

      map.querySelectorAll(".node").forEach(function (node) {
        node.addEventListener("mouseenter", function () { showDevice(node); });
        node.addEventListener("focus", function () { showDevice(node); });
      });
      // Rows in the console's neighbour table light up their device on the map
      const rowTarget = function (e) {
        const row = e.target.closest && e.target.closest(".trow[data-node]");
        if (row) highlight(document.getElementById(row.getAttribute("data-node")));
      };
      term.addEventListener("mouseover", rowTarget);
      term.addEventListener("focusin", rowTarget);
      term.addEventListener("mouseleave", function () { if (!current) highlight(null); });
      fig.addEventListener("mouseleave", reset);
      fig.addEventListener("focusout", function (e) { if (!fig.contains(e.relatedTarget)) reset(); });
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
