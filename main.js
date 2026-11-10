/* =========================================================
   CONFIGURACIÓN — editar estos datos antes de publicar
   ========================================================= */
const CONFIG = {
  // Número de WhatsApp en formato internacional, sin "+", espacios ni guiones.
  // Ejemplo Argentina (San Juan): 549264XXXXXXX
  whatsapp: "5492640000000",
  whatsappDisplay: "+54 9 264 000-0000",
  email: "contacto@escribaniamartineztorcivia.com.ar",
  linkedin: "https://www.linkedin.com/",
  address: "San Juan, Argentina",
};

/* ---------- Enlaces dinámicos ---------- */
document.querySelectorAll("[data-whatsapp]").forEach((el) => {
  const text = encodeURIComponent(el.dataset.whatsapp || "");
  el.href = `https://wa.me/${CONFIG.whatsapp}${text ? `?text=${text}` : ""}`;
  el.target = "_blank";
  el.rel = "noopener";
});

document.querySelectorAll("[data-mailto]").forEach((el) => {
  el.href = `mailto:${CONFIG.email}`;
});

document.querySelectorAll("[data-linkedin]").forEach((el) => {
  el.href = CONFIG.linkedin;
});

document.querySelectorAll("[data-fill]").forEach((el) => {
  const value = CONFIG[el.dataset.fill];
  if (value) el.textContent = value;
});

document.getElementById("year").textContent = new Date().getFullYear();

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
  const email = form.email.value.trim();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  form.nombre.setAttribute("aria-invalid", String(!nombre));
  form.email.setAttribute("aria-invalid", String(!emailOk));

  if (!nombre || !emailOk) {
    errorBox.hidden = false;
    (!nombre ? form.nombre : form.email).focus();
    return;
  }
  errorBox.hidden = true;

  const subject = `Quiero participar — Asociación Voces (${form.eje.value})`;
  const body = [
    `Nombre: ${nombre}`,
    `Correo: ${email}`,
    `Eje de interés: ${form.eje.value}`,
    "",
    form.mensaje.value.trim(),
  ].join("\n");

  window.location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
