// Tandai bahwa JavaScript aktif agar konten tetap tampil jika JS dimatikan
document.documentElement.classList.add("js-ready");

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

// Toggle menu mobile
const navToggle = document.querySelector(".nav-toggle");
const primaryNav = document.getElementById("primary-nav");

if (navToggle && primaryNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = primaryNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      primaryNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Buka dan tutup detail studi kasus proyek dengan transisi halus
document.querySelectorAll(".case-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const targetId = button.getAttribute("aria-controls");
    const detailEl = targetId ? document.getElementById(targetId) : null;
    if (!detailEl) return;

    const expanded = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!expanded));
    button.textContent = expanded ? "Buka detail" : "Tutup detail";
    detailEl.hidden = expanded;
    detailEl.classList.toggle("is-open", !expanded);
  });
});

// Animasi scroll dengan IntersectionObserver
const revealEls = document.querySelectorAll(".reveal");

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealEls.forEach((el) => el.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealEls.forEach((el) => revealObserver.observe(el));
}

// Indikator scene aktif saat scroll
const sceneLabel = document.getElementById("scene-label");
const scenes = document.querySelectorAll("[data-scene]");

if (sceneLabel && scenes.length > 0 && "IntersectionObserver" in window) {
  const sceneObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const name = entry.target.getAttribute("data-scene");
        if (!name || sceneLabel.textContent === name) return;

        if (prefersReducedMotion) {
          sceneLabel.textContent = name;
          return;
        }
        sceneLabel.classList.add("is-switching");
        window.setTimeout(() => {
          sceneLabel.textContent = name;
          sceneLabel.classList.remove("is-switching");
        }, 140);
      });
    },
    { rootMargin: "-40% 0px -45% 0px" }
  );

  scenes.forEach((section) => sceneObserver.observe(section));
}

// Film progress bar + parallax halus pada potret Opening
const progressBar = document.getElementById("film-progress-bar");
const portrait = document.querySelector(".portrait-arch");

if (!prefersReducedMotion) {
  let ticking = false;

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;

      if (progressBar) {
        progressBar.style.transform = `scaleX(${ratio})`;
      }
      if (portrait && window.scrollY < window.innerHeight) {
        portrait.style.transform = `translateY(${window.scrollY * 0.08}px)`;
      }
      ticking = false;
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });

  // Efek magnetik ringan pada tombol utama di desktop
  if (window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".btn-primary, .btn-cv, .case-toggle").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.14;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.14;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });
  }
}
