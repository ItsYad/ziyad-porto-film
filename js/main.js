window.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const isDesktop = window.innerWidth >= 768;

  // Toggle menu mobile (berjalan meski CDN gagal dimuat)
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

  // Buka dan tutup detail studi kasus proyek
  document.querySelectorAll(".case-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const targetId = button.getAttribute("aria-controls");
      const detailEl = targetId ? document.getElementById(targetId) : null;
      if (!detailEl) return;

      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      button.textContent = expanded ? "Buka detail" : "Tutup detail";
      detailEl.hidden = expanded;
    });
  });

  // Fallback jika GSAP tidak termuat atau reduced-motion aktif
  if (prefersReducedMotion || typeof window.gsap === "undefined") {
    const sceneThree = document.getElementById("panggung");
    if (sceneThree) sceneThree.classList.add("is-accent");
    return;
  }

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  // Smooth scroll Lenis (desktop saja agar mobile tetap responsif alami)
  let lenis = null;
  if (isDesktop && typeof window.Lenis !== "undefined") {
    lenis = new window.Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    if (ScrollTrigger) {
      lenis.on("scroll", ScrollTrigger.update);
    }
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  // 1 & 2. Pembuka tirai (<= 1.1 detik, bisa dilewati) + Judul per kata + Foto tersingkap
  const curtain = document.getElementById("curtain");
  const curtainSkip = document.getElementById("curtain-skip");

  const buildOpeningTimeline = () => {
    const openTl = gsap.timeline();
    openTl.fromTo(
      "#hero-headline .word",
      { yPercent: 85, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.45,
        stagger: 0.035,
        ease: "power3.out",
        clearProps: "transform,opacity",
      },
      0
    );

    if (isDesktop) {
      openTl.fromTo(
        "#hero-portrait",
        { clipPath: "inset(100% 0% 0% 0%)", opacity: 0, y: 18 },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: "power3.out",
          clearProps: "clipPath,opacity",
        },
        0.05
      );
    } else {
      openTl.fromTo(
        "#hero-portrait",
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
        0.05
      );
    }
    return openTl;
  };

  if (isDesktop && curtain) {
    document.documentElement.classList.add("gsap-curtain");
    const tl = gsap.timeline({
      onComplete: () => {
        curtain.style.display = "none";
      },
    });
    tl.to(".curtain-title", { opacity: 0, y: -10, duration: 0.22, delay: 0.1 })
      .to(curtain, { yPercent: -100, duration: 0.45, ease: "power3.inOut" })
      .add(buildOpeningTimeline(), "-=0.2");

    if (curtainSkip) {
      curtainSkip.addEventListener("click", () => {
        tl.progress(1);
      });
    }
  } else if (isDesktop) {
    buildOpeningTimeline();
  }

  if (!ScrollTrigger) return;

  // 3. Parallax halus pada foto Opening (desktop)
  if (isDesktop) {
    gsap.to("#hero-portrait", {
      y: 48,
      ease: "none",
      scrollTrigger: {
        trigger: "#opening",
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  }

  // Progress bar film di bawah header
  gsap.to("#film-progress-bar", {
    scaleX: 1,
    ease: "none",
    scrollTrigger: {
      trigger: document.body,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
    },
  });

  // 5. Scene 2: Garis timeline tergambar mengikuti scroll + Count-up Rp15.000.000 sekali
  gsap.fromTo(
    "#timeline-fill",
    { scaleY: 0 },
    {
      scaleY: 1,
      ease: "none",
      scrollTrigger: {
        trigger: ".timeline-wrap",
        start: "top 75%",
        end: "bottom 75%",
        scrub: true,
      },
    }
  );

  const sponsorEl = document.getElementById("sponsor-count");
  if (sponsorEl) {
    const counter = { val: 0 };
    ScrollTrigger.create({
      trigger: sponsorEl,
      start: "top 85%",
      once: true,
      onEnter: () => {
        gsap.to(counter, {
          val: 15000000,
          duration: 1.2,
          ease: "power2.out",
          onUpdate: () => {
            sponsorEl.textContent =
              "Rp" + Math.round(counter.val).toLocaleString("id-ID");
          },
        });
      },
    });
  }

  // 6. Scene 3: Warna latar berubah mulus menjadi aksen saat di-scroll
  gsap.fromTo(
    "#panggung",
    { backgroundColor: "#222633", color: "#E9E6DF" },
    {
      backgroundColor: "#F2A65A",
      color: "#12151D",
      ease: "none",
      scrollTrigger: {
        trigger: "#panggung",
        start: "top 85%",
        end: "top 40%",
        scrub: true,
      },
    }
  );

  // Indikator scene aktif
  const sceneLabel = document.getElementById("scene-label");
  document.querySelectorAll("[data-scene]").forEach((sec) => {
    ScrollTrigger.create({
      trigger: sec,
      start: "top 55%",
      end: "bottom 55%",
      onEnter: () => {
        if (sceneLabel) sceneLabel.textContent = sec.getAttribute("data-scene") || "";
      },
      onEnterBack: () => {
        if (sceneLabel) sceneLabel.textContent = sec.getAttribute("data-scene") || "";
      },
    });
  });

  // 7. Tombol magnetik (desktop pointer fine)
  if (isDesktop && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.16;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.16;
        gsap.to(btn, { x: dx, y: dy, duration: 0.25, ease: "power2.out" });
      });
      btn.addEventListener("mouseleave", () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.35, ease: "power2.out" });
      });
    });
  }
});
