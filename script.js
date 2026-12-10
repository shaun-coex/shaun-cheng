const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const header = document.querySelector("[data-header]");
const year = document.querySelector("[data-year]");

navToggle?.addEventListener("click", () => {
  const isOpen = nav?.classList.toggle("is-open") ?? false;
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

nav?.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    nav.classList.remove("is-open");
    navToggle?.setAttribute("aria-expanded", "false");
  }
});

if (year) {
  year.textContent = String(new Date().getFullYear());
}

const motion = document.documentElement.classList.contains("motion");
if (motion) document.documentElement.classList.add("motion-ready");
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

/* ---------- Reveal on scroll ---------- */

const staggerGroups = [".hero-copy", ".facts", ".contact"];

staggerGroups.forEach((selector) => {
  document.querySelectorAll(`${selector} > [data-reveal]`).forEach((el, index) => {
    el.style.setProperty("--delay", `${index * 0.09}s`);
  });
});

// Right-hand cards in the two-column project grid trail their row partner.
document.querySelectorAll(".project:not(.project-wide)").forEach((el, index) => {
  if (index % 2 === 1) el.style.setProperty("--delay", "0.12s");
});

document.querySelector(".hero-photo")?.style.setProperty("--delay", "0.2s");

const revealTargets = document.querySelectorAll("[data-reveal]");

if (motion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
  );

  revealTargets.forEach((el) => revealObserver.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add("is-in"));
}

/* ---------- Statement: split into words ---------- */

const statement = document.querySelector("[data-statement]");
const statementSection = document.querySelector("[data-statement-section]");
let words = [];

if (motion && statement) {
  const text = statement.textContent.trim().replace(/\s+/g, " ");
  statement.setAttribute("aria-label", text);
  statement.textContent = "";

  text.split(" ").forEach((word, index) => {
    if (index > 0) statement.append(" ");
    const span = document.createElement("span");
    span.className = "word";
    span.setAttribute("aria-hidden", "true");
    span.textContent = word;
    statement.append(span);
  });

  words = [...statement.querySelectorAll(".word")];
}

/* ---------- Scroll-linked effects ---------- */

const hero = document.querySelector(".hero");
const shots = [...document.querySelectorAll(".project-shot")].map((frame) => ({
  frame,
  img: frame.querySelector("img"),
  wide: frame.closest(".project-wide") !== null,
}));

const update = () => {
  const vh = window.innerHeight;
  header?.classList.toggle("is-scrolled", window.scrollY > 8);

  if (!motion) return;

  // Hero eases back and fades as you scroll past it.
  if (hero) {
    const p = clamp(window.scrollY / (hero.offsetHeight || 1));
    hero.style.transform = `translate3d(0, ${p * 80}px, 0) scale(${1 - p * 0.06})`;
    hero.style.opacity = String(1 - p * 0.9);
  }

  // Screenshots settle from a zoomed crop to full frame as they travel up the viewport.
  shots.forEach(({ frame, img, wide }) => {
    const rect = frame.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > vh) return;
    const t = clamp((vh - rect.top) / (vh * 0.85));
    if (img) img.style.transform = `scale(${1.18 - 0.18 * t})`;
    if (wide) frame.style.transform = `scale(${0.92 + 0.08 * t})`;
  });

  // Statement lights up word by word while pinned.
  if (statementSection && words.length) {
    const rect = statementSection.getBoundingClientRect();
    const distance = rect.height - vh;
    const p = clamp(-rect.top / (distance || 1));
    // Finish lighting at 80% so the full sentence holds for a beat before releasing.
    const lit = clamp(p / 0.8) * (words.length + 1);
    words.forEach((word, index) => {
      word.style.opacity = String(0.14 + 0.86 * clamp(lit - index));
    });
  }
};

let ticking = false;

const requestUpdate = () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    update();
    ticking = false;
  });
};

window.addEventListener("scroll", requestUpdate, { passive: true });
window.addEventListener("resize", requestUpdate);
update();
