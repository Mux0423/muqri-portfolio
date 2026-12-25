document.addEventListener("DOMContentLoaded", () => {
  // =====================================================
  // 1. AUTO-INJECT THEME & COLOR SWITCHER (SEMUA 6 PAGE)
  // =====================================================
  const ACCENTS = [
    { name: "Crimson", hex: "#FF3B1F", glow: "rgba(255, 59, 31, 0.45)" },
    { name: "Cyber Cyan", hex: "#00C8FF", glow: "rgba(0, 200, 255, 0.45)" },
    { name: "Emerald", hex: "#10B981", glow: "rgba(16, 185, 129, 0.45)" },
    { name: "Purple", hex: "#A855F7", glow: "rgba(168, 85, 247, 0.45)" }
  ];

  function applyTheme(mode, accentHex) {
    if (mode === "light") {
      document.body.classList.add("light-mode");
    } else {
      document.body.classList.remove("light-mode");
    }
    const chosen = ACCENTS.find((a) => a.hex === accentHex) || ACCENTS[0];
    document.documentElement.style.setProperty("--accent", chosen.hex);
    document.documentElement.style.setProperty("--accent-glow", chosen.glow);

    localStorage.setItem("muqri_mode", mode);
    localStorage.setItem("muqri_accent", chosen.hex);
  }

  const savedMode = localStorage.getItem("muqri_mode") || "dark";
  const savedAccent = localStorage.getItem("muqri_accent") || ACCENTS[0].hex;
  applyTheme(savedMode, savedAccent);

  // Bina widget Theme Dock secara automatik
  const dock = document.createElement("div");
  dock.className = "theme-dock";
  dock.innerHTML = `
    <div class="theme-panel" id="theme-panel">
      <div class="tp-title">DISPLAY MODE</div>
      <div class="mode-toggle-row">
        <button type="button" class="mode-btn ${savedMode === "dark" ? "active" : ""}" data-mode="dark">DARK</button>
        <button type="button" class="mode-btn ${savedMode === "light" ? "active" : ""}" data-mode="light">LIGHT</button>
      </div>
      <div class="tp-title">ACCENT COLOR</div>
      <div class="swatch-row">
        ${ACCENTS.map(
          (a) =>
            `<button type="button" class="color-swatch ${a.hex === savedAccent ? "active" : ""}" data-hex="${a.hex}" title="${a.name}" style="background:${a.hex};"></button>`
        ).join("")}
      </div>
    </div>
    <button type="button" class="theme-fab" id="theme-fab" title="Tukar Mode & Warna">🎨</button>
  `;
  document.body.appendChild(dock);

  const fab = document.getElementById("theme-fab");
  const panel = document.getElementById("theme-panel");
  fab.addEventListener("click", (e) => {
    e.stopPropagation();
    panel.classList.toggle("open");
  });
  document.addEventListener("click", (e) => {
    if (!dock.contains(e.target)) panel.classList.remove("open");
  });

  panel.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      panel.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const currentAccent = localStorage.getItem("muqri_accent") || ACCENTS[0].hex;
      applyTheme(btn.dataset.mode, currentAccent);
    });
  });

  panel.querySelectorAll(".color-swatch").forEach((sw) => {
    sw.addEventListener("click", () => {
      panel.querySelectorAll(".color-swatch").forEach((s) => s.classList.remove("active"));
      sw.classList.add("active");
      const currentMode = localStorage.getItem("muqri_mode") || "dark";
      applyTheme(currentMode, sw.dataset.hex);
    });
  });

  // =====================================================
  // 2. CUSTOM GLOW CURSOR (DESKTOP SAHAJA)
  // =====================================================
  const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  if (!isTouch) {
    const dot = document.createElement("div");
    const ring = document.createElement("div");
    dot.className = "cursor-dot";
    ring.className = "cursor-ring";
    document.body.append(dot, ring);

    let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0;

    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = mouseX + "px";
      dot.style.top = mouseY + "px";
    });

    function animateRing() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      ring.style.left = ringX + "px";
      ring.style.top = ringY + "px";
      requestAnimationFrame(animateRing);
    }
    animateRing();

    document.querySelectorAll("a, button, .media-card, .deck-card, .proj-card, .mm-card, .polaroid-card").forEach((el) => {
      el.addEventListener("mouseenter", () => ring.classList.add("hover"));
      el.addEventListener("mouseleave", () => ring.classList.remove("hover"));
    });
  }

  // =====================================================
  // 3. SCROLL PROGRESS BAR & REVEAL
  // =====================================================
  const progressBar = document.createElement("div");
  progressBar.id = "scroll-progress";
  document.body.prepend(progressBar);

  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = (docHeight > 0 ? (scrollTop / docHeight) * 100 : 0) + "%";
  });

  const revealTargets = document.querySelectorAll(
    ".timeline-item, .split-project, .media-card, .quality-card, .video-showcase, .v-node-card, .exp-hud-card, .proj-card, .mm-card, .polaroid-card"
  );
  revealTargets.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("visible");
      });
    },
    { threshold: 0.1 }
  );
  revealTargets.forEach((el) => observer.observe(el));

  // =====================================================
  // 4. PRELOADER & MOBILE NAVBAR
  // =====================================================
  const preloader = document.getElementById("preloader");
  if (preloader) {
    if (sessionStorage.getItem("visitedHome")) {
      preloader.style.display = "none";
    } else {
      setTimeout(() => {
        preloader.classList.add("hidden");
        sessionStorage.setItem("visitedHome", "true");
      }, 1150);
    }
  }

  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => navLinks.classList.toggle("open"));
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => navLinks.classList.remove("open"));
    });
  }

  // =====================================================
  // 5. LANGUAGE TOGGLE, COPY EMAIL & CONTACT FORM
  // =====================================================
  const langBtns = document.querySelectorAll(".lang-btn");
  const langBlocks = document.querySelectorAll("[data-lang]");
  langBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.target;
      langBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      langBlocks.forEach((block) => {
        block.style.display = block.dataset.lang === target ? "block" : "none";
      });
    });
  });

  const copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      navigator.clipboard.writeText("muhammadmuqri05@gmail.com");
      copyBtn.textContent = "COPIED!";
      setTimeout(() => (copyBtn.textContent = "COPY"), 1800);
    });
  }

  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");
  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      formStatus.textContent = "Terima kasih! Mesej anda telah direkodkan. Saya akan balas secepat mungkin.";
      formStatus.style.color = "var(--accent)";
      contactForm.reset();
    });
  }
});