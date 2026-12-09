/* =========================================================
   CONFIGURACIÓN — editar estos datos antes de publicar
   ========================================================= */
const CONFIG = {
  // Número de WhatsApp en formato internacional, sin "+", espacios ni guiones.
  // Ejemplo Argentina (San Juan): 549264XXXXXXX
  whatsapp: "5492645054911",
  whatsappDisplay: "+54 9 2645 05-4911",
  address: "Jujuy 599 Sur, esquina Gral. Paz — San Juan",
};

const whatsappUrl = (text = "") =>
  `https://wa.me/${CONFIG.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/* ---------- Enlaces dinámicos ---------- */
document.querySelectorAll("[data-whatsapp]").forEach((el) => {
  el.href = whatsappUrl(el.dataset.whatsapp);
  el.target = "_blank";
  el.rel = "noopener";
});

document.querySelectorAll("[data-fill]").forEach((el) => {
  const value = CONFIG[el.dataset.fill];
  if (value) el.textContent = value;
});

document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Carrusel de fotos de la portada ---------- */
(() => {
  const root = document.querySelector("[data-hero-slides]");
  if (!root) return;
  const slides = [...root.querySelectorAll(".hero-slide")];
  const caption = document.querySelector("[data-hero-caption]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (slides.length < 2 || reduceMotion) return;

  // Cargar las demás fotos después de que la página terminó de cargar.
  const loadRest = () =>
    slides.forEach((s) => {
      const img = s.querySelector("img[data-src]");
      if (img) {
        img.src = img.dataset.src;
        img.removeAttribute("data-src");
      }
    });
  if (document.readyState === "complete") loadRest();
  else window.addEventListener("load", loadRest, { once: true });

  let current = 0;
  const show = (i) => {
    const img = slides[i].querySelector("img");
    if (!img.complete || !img.naturalWidth) return false; // todavía no cargó: saltear este turno
    slides[current].classList.remove("is-active");
    slides[i].classList.add("is-active");
    current = i;
    if (caption) {
      caption.style.opacity = "0";
      setTimeout(() => {
        caption.textContent = slides[i].dataset.place;
        caption.style.opacity = "1";
      }, 600);
    }
    return true;
  };

  setInterval(() => {
    if (document.hidden) return;
    let next = (current + 1) % slides.length;
    for (let tries = 0; tries < slides.length - 1 && !show(next); tries++) {
      next = (next + 1) % slides.length;
    }
  }, 6000);
})();

/* ---------- Encabezado al hacer scroll ---------- */
const header = document.querySelector(".site-header");
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Menú móvil ---------- */
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("nav-menu");

const setMenu = (open) => {
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  nav.classList.toggle("is-open", open);
};

toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") setMenu(false);
});

/* ---------- Pestañas de Ejes Temáticos ---------- */
document.querySelectorAll("[data-tabs]").forEach((tabsRoot) => {
  const tabs = [...tabsRoot.querySelectorAll('[role="tab"]')];

  const select = (tab, focus = true) => {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute("aria-selected", String(selected));
      t.tabIndex = selected ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !selected;
    });
    if (focus) tab.focus();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab, false));
    tab.addEventListener("keydown", (e) => {
      let next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        select(next);
      }
    });
  });
});

/* ---------- Sección activa en la navegación ---------- */
const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
const sections = navLinks
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) =>
          a.classList.toggle("is-active", a.getAttribute("href") === `#${entry.target.id}`)
        );
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((s) => navObserver.observe(s));

  /* Animación de aparición */
  const revealTargets = document.querySelectorAll(
    ".section-head, .split-text, .split-aside, .research-card, .voces-intro, .tabs, .voces-cta, .mv-card, .value, .form"
  );
  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  revealTargets.forEach((el) => {
    el.classList.add("reveal");
    revealObserver.observe(el);
  });
}

/* ---------- Formulario de participación (Asociación Voces) ---------- */
const form = document.getElementById("participar");
const errorBox = form.querySelector(".form-error");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const nombre = form.nombre.value.trim();
  form.nombre.setAttribute("aria-invalid", String(!nombre));

  if (!nombre) {
    errorBox.hidden = false;
    form.nombre.focus();
    return;
  }
  errorBox.hidden = true;

  const aporte = form.mensaje.value.trim();
  const text = [
    `Hola, soy ${nombre}. Quiero sumarme a los debates y talleres de Asociación Voces.`,
    `Eje de interés: ${form.eje.value}`,
    aporte ? `Me gustaría aportar desde: ${aporte}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  window.open(whatsappUrl(text), "_blank", "noopener");
});
