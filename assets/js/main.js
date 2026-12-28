/* Amara Nutrition — comportamiento del sitio */
(function () {
  "use strict";

  /* ID de medición de Google Analytics. PENDIENTE: pegar el G-XXXXXXX de la propiedad del cliente. */
  var GA_ID = "";
  var CK_KEY = "amara-cookies";

  var doc = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Menú fijo: línea inferior al bajar */
  var hdr = document.querySelector(".hdr");
  function onScroll() { if (hdr) hdr.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Menú del celular */
  var mnav = document.getElementById("mnav");
  var openBtn = document.querySelector("[data-menu-open]");
  var closeBtn = document.querySelector("[data-menu-close]");
  function setMenu(open) {
    if (!mnav) return;
    mnav.classList.toggle("open", open);
    mnav.setAttribute("aria-hidden", open ? "false" : "true");
    if (open) { mnav.removeAttribute("inert"); } else { mnav.setAttribute("inert", ""); }
    document.body.classList.toggle("no-scroll", open);
    if (openBtn) openBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open && closeBtn) closeBtn.focus();
    if (!open && openBtn) openBtn.focus();
  }
  if (openBtn) openBtn.addEventListener("click", function () { setMenu(true); });
  if (closeBtn) closeBtn.addEventListener("click", function () { setMenu(false); });
  if (mnav) {
    mnav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    mnav.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  /* Desplegable de Servicios (escritorio) */
  document.querySelectorAll(".dd").forEach(function (dd) {
    var btn = dd.querySelector(".ddb");
    var t;
    function set(open) { dd.classList.toggle("open", open); btn.setAttribute("aria-expanded", open ? "true" : "false"); }
    btn.addEventListener("click", function () { set(!dd.classList.contains("open")); });
    if (window.matchMedia("(hover: hover)").matches) {
      dd.addEventListener("mouseenter", function () { clearTimeout(t); set(true); });
      dd.addEventListener("mouseleave", function () { t = setTimeout(function () { set(false); }, 180); });
    }
    dd.addEventListener("keydown", function (e) { if (e.key === "Escape") { set(false); btn.focus(); } });
    dd.addEventListener("focusout", function (e) { if (!dd.contains(e.relatedTarget)) set(false); });
    document.addEventListener("click", function (e) { if (!dd.contains(e.target)) set(false); });
  });

  /* Cookies y Google Analytics (solo carga tras "Aceptar") */
  var ck = document.getElementById("ck");
  function getChoice() { try { return localStorage.getItem(CK_KEY); } catch (e) { return null; } }
  function setChoice(v) { try { localStorage.setItem(CK_KEY, v); } catch (e) {} }
  var gaLoaded = false;
  function loadGA() {
    if (gaLoaded || !GA_ID) return;
    gaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { anonymize_ip: true });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_ID);
    document.head.appendChild(s);
  }
  function track(name, params) {
    if (getChoice() === "si" && typeof window.gtag === "function") window.gtag("event", name, params || {});
  }
  function syncCookieOffset() {
    var h = ck && ck.classList.contains("show") ? ck.offsetHeight : 0;
    document.body.style.setProperty("--cookie-h", h + "px");
    document.body.classList.toggle("has-cookie", h > 0);
  }
  function showBanner() { if (ck) { ck.classList.add("show"); syncCookieOffset(); } }
  function hideBanner() { if (ck) { ck.classList.remove("show"); syncCookieOffset(); } }
  if (ck) {
    ck.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ck]");
      if (!b) return;
      var v = b.getAttribute("data-ck");
      setChoice(v);
      hideBanner();
      if (v === "si") loadGA();
    });
    window.addEventListener("resize", syncCookieOffset);
  }
  document.querySelectorAll("[data-ck-open]").forEach(function (b) {
    b.addEventListener("click", function () { showBanner(); var f = ck && ck.querySelector("[data-ck]"); if (f) f.focus(); });
  });
  var choice = getChoice();
  if (choice === "si") loadGA(); else if (choice !== "no") showBanner();

  /* Barra fija de WhatsApp en celular: aparece cuando el botón principal sale de pantalla */
  var mbar = document.getElementById("mbar");
  var firstCta = document.querySelector(".hero .btn-p, .hero2 .btn-p, .phero .btn-p");
  if (mbar) {
    if (firstCta && "IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        mbar.classList.toggle("show", !en[0].isIntersecting && en[0].boundingClientRect.top < 0);
      }).observe(firstCta);
    } else {
      mbar.classList.add("show");
    }
  }

  /* Eventos: clics en WhatsApp */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[href*='wa.me']");
    if (a) track("click_whatsapp", { ubicacion: a.getAttribute("data-where") || "general" });
  });

  /* Animaciones de entrada */
  if (window.gsap && !reduce.matches) {
    doc.classList.add("js");
    var gsap = window.gsap;
    if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

    /* Símbolo del inicio: el gancho (equipo) se dibuja alrededor del círculo (tú) */
    var hook = document.querySelector(".sym .hook");
    if (hook && hook.getTotalLength) {
      var len = hook.getTotalLength();
      gsap.set(hook, { strokeDasharray: len, strokeDashoffset: len });
      var tl = gsap.timeline({ delay: 0.2 });
      tl.from(".sym .dot-you", { scale: 0.6, opacity: 0, transformOrigin: "50% 50%", duration: 0.7, ease: "power2.out" })
        .to(hook, { strokeDashoffset: 0, duration: 1.3, ease: "power2.inOut" }, "-=0.25")
        .from(".sym .lab", { opacity: 0, y: 8, duration: 0.45, stagger: 0.12, ease: "power2.out" }, "-=0.5");
    }

    if (window.ScrollTrigger) {
      window.ScrollTrigger.batch("[data-r]", {
        start: "top 88%",
        once: true,
        onEnter: function (els) {
          gsap.to(els, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", stagger: 0.08, overwrite: true });
        }
      });
    } else {
      gsap.set("[data-r]", { opacity: 1, y: 0 });
    }
    /* Si el usuario activa "reducir movimiento" a mitad de visita, mostrar todo */
    reduce.addEventListener && reduce.addEventListener("change", function (ev) {
      if (ev.matches) { gsap.set("[data-r]", { opacity: 1, y: 0 }); }
    });
  }
})();
