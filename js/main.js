/* =========================================================
   Anokhi Shah · site scripts
   ========================================================= */

// ---- Fill in real contact details here ----
const CONFIG = {
  whatsapp: "919075696000",
  phoneDisplay: "+91 90756 96000",
  email: "hello@example.com",    // TODO
};

document.documentElement.classList.remove("no-js");

/* ---------- Contact details from CONFIG ---------- */
document.querySelectorAll(".js-phone").forEach((a) => {
  a.href = "tel:+" + CONFIG.whatsapp;
  a.textContent = CONFIG.phoneDisplay;
});
document.querySelectorAll(".js-email").forEach((a) => {
  a.href = "mailto:" + CONFIG.email;
  a.textContent = CONFIG.email;
});
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Header: shadow on scroll, floating button ---------- */
const header = document.querySelector(".site-header");
const fab = document.querySelector(".fab");
const consult = document.getElementById("consult");

function onScroll() {
  const y = window.scrollY;
  header.classList.toggle("is-scrolled", y > 8);
  const r = consult.getBoundingClientRect();
  const consultInView = r.top < window.innerHeight && r.bottom > 0;
  fab.classList.toggle("is-visible", y > 600 && !consultInView);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* ---------- Mobile nav ---------- */
const nav = document.getElementById("nav");
const toggle = document.getElementById("navToggle");

function setNav(open) {
  nav.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
toggle.addEventListener("click", () => setNav(!nav.classList.contains("is-open")));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) setNav(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setNav(false); });

/* ---------- Active nav link ---------- */
const navLinks = [...nav.querySelectorAll('a[href^="#"]:not(.btn)')];
const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);

const spy = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === "#" + entry.target.id));
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
sections.forEach((s) => spy.observe(s));

/* ---------- Reveal on scroll ---------- */
const revealer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        revealer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
document.querySelectorAll(".reveal").forEach((el) => revealer.observe(el));

/* ---------- Count-up stats ---------- */
const counter = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const end = Number(el.dataset.count);
      const t0 = performance.now();
      const dur = 1400;
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString("en-IN");
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      counter.unobserve(el);
    });
  },
  { threshold: 0.6 }
);
document.querySelectorAll("[data-count]").forEach((el) => counter.observe(el));

/* ---------- Generic accessible tabs ---------- */
function setupTabs(tabSelector) {
  const tabs = [...document.querySelectorAll(tabSelector)];
  const activate = (tab, focus) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute("aria-controls"));
      panel.hidden = !on;
      panel.classList.toggle("is-active", on);
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => activate(tab));
    tab.addEventListener("keydown", (e) => {
      let j = null;
      if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
      if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === "Home") j = 0;
      if (e.key === "End") j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); activate(tabs[j], true); }
    });
  });
}
setupTabs(".tabs .tab");
setupTabs(".tool-tabs .tool-tab");

/* ---------- Booking form ---------- */
const form = document.getElementById("bookForm");
const note = document.getElementById("formNote");
const fName = document.getElementById("bName");
const fPhone = document.getElementById("bPhone");
const fDate = document.getElementById("bDate");
const fMsg = document.getElementById("bMsg");
const fProgram = document.getElementById("bProgram");
const dateInput = fDate;
dateInput.min = new Date().toISOString().split("T")[0];

let via = "whatsapp";
form.querySelectorAll("button[type=submit]").forEach((b) =>
  b.addEventListener("click", () => { via = b.dataset.via; })
);

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = fName.value.trim();
  const phone = fPhone.value.trim();
  fName.classList.toggle("is-invalid", !name);
  fPhone.classList.toggle("is-invalid", phone.replace(/\D/g, "").length < 7);

  if (!name || phone.replace(/\D/g, "").length < 7) {
    note.textContent = "Please add your name and a valid phone number.";
    note.className = "form-note is-error";
    (name ? fPhone : fName).focus();
    return;
  }

  const type = document.querySelector('input[name="ctype"]:checked').value;
  const date = fDate.value
    ? new Date(fDate.value + "T00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" })
    : "Flexible";

  const lines = [
    "Hello Anokhi, I'd like to book a consultation.",
    "",
    "Name: " + name,
    "Phone: " + phone,
    "Consultation: " + type,
    "Interested in: " + fProgram.value,
    "Preferred date: " + date,
  ];
  if (fMsg.value.trim()) lines.push("Notes: " + fMsg.value.trim());
  const text = lines.join("\n");

  if (via === "email") {
    window.location.href =
      "mailto:" + CONFIG.email + "?subject=" + encodeURIComponent("Consultation request – " + name) + "&body=" + encodeURIComponent(text);
  } else {
    window.open("https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(text), "_blank", "noopener");
  }
  note.textContent = "Thank you, " + name.split(" ")[0] + "! Your request is ready to send. I'll get back to you soon.";
  note.className = "form-note is-ok";
});

/* ---------- Health tools ---------- */
const num = (id) => parseFloat(document.getElementById(id).value);
const fmt = (n) => Math.round(n).toLocaleString("en-IN");

function requireFields(ids) {
  let ok = true;
  ids.forEach((id) => {
    const el = document.getElementById(id);
    const v = parseFloat(el.value);
    const bad = isNaN(v) || (el.min && v < +el.min) || (el.max && v > +el.max);
    el.classList.toggle("is-invalid", bad);
    if (bad && ok) { el.focus(); ok = false; }
  });
  return ok;
}

const tools = {
  // BMI uses WHO Asian cut-offs, which suit Indian clients better than the global ones.
  bmi() {
    if (!requireFields(["bmiH", "bmiW"])) return;
    const h = num("bmiH") / 100;
    const w = num("bmiW");
    const bmi = w / (h * h);
    let label, cls, msg;
    if (bmi < 18.5) { label = "Underweight"; cls = "lbl-under"; msg = "You may need more energy and protein. A balanced weight-gain plan can help."; }
    else if (bmi < 23) { label = "Healthy weight"; cls = "lbl-normal"; msg = "Great! Keep it up with balanced meals and regular activity."; }
    else if (bmi < 25) { label = "Overweight"; cls = "lbl-over"; msg = "Small, steady changes to diet and activity can make a real difference."; }
    else { label = "Obese"; cls = "lbl-obese"; msg = "A structured, personalised plan can help you reach a healthier weight safely."; }

    const lo = 18.5 * h * h, hi = 22.9 * h * h;
    const pos = Math.max(0, Math.min(100, ((bmi - 15) / 15) * 100));
    const tick = (v, t) => `<span style="left:${((v - 15) / 15) * 100}%">${t}</span>`;

    document.getElementById("bmiResult").innerHTML = `
      <div class="result-big">${bmi.toFixed(1)}<small>BMI</small></div>
      <div><span class="result-label ${cls}">${label}</span></div>
      <div class="bmi-scale">
        <div class="bmi-bar"><i></i><i></i><i></i><i></i></div>
        <span class="bmi-pin" style="left:0%"></span>
        <div class="bmi-ticks">${tick(15, "15")}${tick(18.5, "18.5")}${tick(23, "23")}${tick(25, "25")}${tick(30, "30+")}</div>
      </div>
      <p class="result-text">${msg}</p>
      <p class="result-text">Healthy weight range for your height: <strong>${lo.toFixed(1)} – ${hi.toFixed(1)} kg</strong>.</p>`;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.querySelector("#bmiResult .bmi-pin").style.left = pos + "%";
    }));
  },

  // Mifflin–St Jeor equation × activity factor.
  cal() {
    if (!requireFields(["calAge", "calH", "calW"])) return;
    const sex = document.querySelector('input[name="calSex"]:checked').value;
    const age = num("calAge"), h = num("calH"), w = num("calW");
    const act = parseFloat(document.getElementById("calAct").value);
    const bmr = 10 * w + 6.25 * h - 5 * age + (sex === "m" ? 5 : -161);
    const tdee = bmr * act;
    const floor = sex === "m" ? 1500 : 1200;
    const row = (label, val, main) =>
      `<div class="cal-row${main ? " is-main" : ""}"><span>${label}</span><strong>${fmt(val)} kcal</strong></div>`;

    document.getElementById("calResult").innerHTML = `
      <div class="result-big">${fmt(tdee)}<small>kcal / day</small></div>
      <p class="result-text" style="margin-top:10px">Estimated calories to <strong>maintain</strong> your current weight.</p>
      <div class="cal-rows">
        ${row("Gentle weight loss", Math.max(tdee - 250, floor))}
        ${row("Weight loss", Math.max(tdee - 500, floor), true)}
        ${row("Lean weight gain", tdee + 300)}
        ${row("Resting metabolism (BMR)", bmr)}
      </div>`;
  },

  // ~35 ml/kg, plus ~350 ml per 30 min of exercise, plus extra for hot climates.
  water() {
    if (!requireFields(["wW"])) return;
    const w = num("wW");
    const ex = Math.max(0, num("wEx") || 0);
    const clim = parseFloat(document.querySelector('input[name="wClim"]:checked').value);
    const litres = w * 0.035 + (ex / 30) * 0.35 + clim;
    const glasses = Math.round((litres * 1000) / 250);
    const icons = Array.from({ length: Math.min(glasses, 24) }, (_, i) => `<i style="animation-delay:${i * 40}ms"></i>`).join("");

    document.getElementById("waterResult").innerHTML = `
      <div class="result-big">${litres.toFixed(1)}<small>litres / day</small></div>
      <div class="glasses" aria-hidden="true">${icons}</div>
      <p class="result-text">That's about <strong>${glasses} glasses</strong> (250 ml each). Spread them through the day. Buttermilk, coconut water and soups count too!</p>`;
  },

  protein() {
    if (!requireFields(["pW"])) return;
    const w = num("pW");
    const [a, b] = document.getElementById("pGoal").value.split(",").map(Number);
    const lo = w * a, hi = w * b;
    document.getElementById("proteinResult").innerHTML = `
      <div class="result-big">${fmt(lo)}–${fmt(hi)}<small>g / day</small></div>
      <p class="result-text" style="margin-top:12px">Try to spread this over 3–4 meals, around <strong>${fmt(lo / 4)}–${fmt(hi / 3)} g</strong> each.</p>
      <p class="result-text">Good vegetarian sources: paneer, curd, dals, sprouts, soya, tofu, milk, nuts and seeds.</p>`;
  },
};

document.querySelectorAll(".tool-form").forEach((f) => {
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    tools[f.dataset.tool]();
  });
  f.addEventListener("input", (e) => e.target.classList.remove("is-invalid"));
});
form.addEventListener("input", (e) => e.target.classList.remove("is-invalid"));

/* ---------- Journal filter ---------- */
const chips = document.querySelectorAll(".journal-filter .chip");
chips.forEach((chip) =>
  chip.addEventListener("click", () => {
    chips.forEach((c) => {
      c.classList.toggle("is-active", c === chip);
      c.setAttribute("aria-pressed", String(c === chip));
    });
    const f = chip.dataset.filter;
    document.querySelectorAll(".post").forEach((p) => p.classList.toggle("is-hidden", f !== "all" && p.dataset.type !== f));
  })
);
