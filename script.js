const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
menuButton.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
}));
document.getElementById("year").textContent = new Date().getFullYear();

const toast = document.getElementById("toast");
let toastTimer;
document.querySelectorAll(".copy-btn").forEach(button => {
  button.addEventListener("click", async () => {
    const value = button.dataset.copy;
    try {
      await navigator.clipboard.writeText(value);
      toast.textContent = "ගිණුම් අංකය copy කළා: " + value;
    } catch {
      toast.textContent = "ගිණුම් අංකය: " + value;
    }
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  });
});

document.getElementById("registerForm").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const clean = key => String(data.get(key) || "").trim();
  const grade = clean("grade");
  const contacts = {
    "Grade 09": "94786280985",
    "Grade 10": "94771977491",
    "Grade 11": "94711435689"
  };
  const message = [
    "*ICT With Niroshan සර්ගෙ පන්තියට ලියාපදිංචි වීමට අවශ්‍යයි*",
    "",
    "👤 *නම:* " + clean("name"),
    "🎓 *වසර / ශ්‍රේණිය:* " + grade,
    "📍 *දුරකතන අංකය:* " + clean("phone"),
    "🗣️ *අමතර පණිවුඩ:* " + (clean("message") || "-")
  ].join("\n");
  const url = "https://wa.me/" + contacts[grade] + "?text=" + encodeURIComponent(message);
  const win = window.open(url, "_blank", "noopener");
  if (!win) window.location.href = url; // popup blocked (some phones) -> open in same tab
});

// Inline YouTube player: loads only when the visitor clicks play.
// YouTube refuses to embed (Error 153) when the page is opened straight from disk (file://),
// because no Referer/origin is sent. In that case open YouTube in a new tab instead.
(() => {
  const box = document.getElementById("videoBox");
  const btn = document.getElementById("videoPlay");
  if (!box || !btn) return;
  const watchUrl = `https://www.youtube.com/watch?v=${box.dataset.video}&t=${box.dataset.start}s`;
  btn.addEventListener("click", () => {
    if (location.protocol === "file:") { window.open(watchUrl, "_blank", "noopener"); return; }
    const params = new URLSearchParams({ start: box.dataset.start, autoplay: "1", rel: "0", modestbranding: "1", playsinline: "1", origin: location.origin });
    const frame = document.createElement("iframe");
    frame.src = `https://www.youtube.com/embed/${box.dataset.video}?${params}`;
    frame.title = "ICT with Niroshan Sir — Introduction video";
    frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    box.classList.remove("anim", "a-zoom");
    box.classList.add("is-playing");
    box.appendChild(frame);
    btn.remove();
  });
})();

// Student comments slider: auto-advances every 5s, can be paused / stepped manually.
(() => {
  const root = document.getElementById("rvSlider");
  if (!root) return;
  const INTERVAL = 5000;
  const slides = [...root.querySelectorAll(".rv-slide")];
  const dots = [...document.querySelectorAll(".rv-dot")];
  const track = document.getElementById("rvTrack");
  const bar = document.getElementById("rvBar");
  const toggle = document.getElementById("rvToggle");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = 0, userPaused = false, hoverPaused = false, timer = null;

  const show = i => {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(${-index * 100}%)`;
    slides.forEach((s, n) => s.setAttribute("aria-hidden", String(n !== index)));
    dots.forEach((d, n) => d.setAttribute("aria-current", String(n === index)));
    restartBar();
  };
  const restartBar = () => {
    bar.style.transition = "none"; bar.style.width = "0%";
    if (!running()) return;
    void bar.offsetWidth;
    bar.style.transition = `width ${INTERVAL}ms linear`; bar.style.width = "100%";
  };
  const running = () => !userPaused && !hoverPaused && !document.hidden;
  const schedule = () => {
    clearTimeout(timer);
    if (running()) timer = setTimeout(() => { show(index + 1); schedule(); }, INTERVAL);
    restartBar();
  };
  const manual = i => { show(i); schedule(); };

  root.querySelector(".rv-prev").addEventListener("click", () => manual(index - 1));
  root.querySelector(".rv-next").addEventListener("click", () => manual(index + 1));
  dots.forEach((d, n) => d.addEventListener("click", () => manual(n)));

  toggle.addEventListener("click", () => {
    userPaused = !userPaused;
    toggle.setAttribute("aria-pressed", String(userPaused));
    toggle.classList.toggle("is-paused", userPaused);
    toggle.querySelector(".rv-ico").textContent = userPaused ? "▶" : "❚❚";
    toggle.querySelector(".rv-label").textContent = userPaused ? "ඉදිරියට යවන්න" : "නවත්වන්න";
    schedule();
  });

  // Pause while the mouse is over the slider (desktop) so a screenshot can be read.
  if (window.matchMedia("(hover: hover)").matches) {
    root.addEventListener("mouseenter", () => { hoverPaused = true; schedule(); });
    root.addEventListener("mouseleave", () => { hoverPaused = false; schedule(); });
  }
  root.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") manual(index - 1);
    if (e.key === "ArrowRight") manual(index + 1);
  });

  // Swipe on touch screens
  let startX = null;
  root.addEventListener("touchstart", e => { startX = e.touches[0].clientX; }, { passive: true });
  root.addEventListener("touchend", e => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX; startX = null;
    if (Math.abs(dx) > 40) manual(index + (dx < 0 ? 1 : -1));
  });

  document.addEventListener("visibilitychange", schedule);
  if (reduce) toggle.click(); // reduced-motion users start paused
  schedule();
})();

// Contact tabs: WhatsApp numbers | WhatsApp Community
(() => {
  const tabs = [...document.querySelectorAll(".contact-tab")];
  const select = tab => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", e => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      select(next); next.focus();
    });
  });
})();

// Premium motion: each section gets its own signature animation.
// Elements are revealed when they enter the viewport (and replay on scroll-back).
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);

  const header = document.querySelector(".header");
  const navLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
  const sections = [...document.querySelectorAll("main section[id]")];
  const items = [];

  // add(selector, animation, firstDelay, stepDelay)
  const add = (selector, anim, base = 0, step = 0) => {
    document.querySelectorAll(selector).forEach((el, i) => {
      el.classList.add("anim", "a-" + anim);
      el.style.setProperty("--d", (base + i * step) + "ms");
      items.push(el);
    });
  };

  // 1 · HERO — cinematic staggered load-in
  add(".hero .pill", "rise", 100);
  add(".hero-overline", "rise", 230);
  add(".hero h1", "wipe-up", 360);
  add(".hero-sinhala", "rise", 640);
  add(".hero-copy", "rise", 740);
  add(".hero-actions", "rise", 840);
  add(".hero-bottom-note", "fade", 980);
  add(".hero-glass", "slide-r", 900);
  add(".scroll-indicator", "fade", 1200);

  // 2 · ABOUT — curtain wipe portrait, text glides in from the right, chips pop
  add(".intro-photo-wrap", "wipe-right", 0);
  add(".intro-copy .section-kicker", "track", 200);
  add(".intro-copy h2", "slide-r", 300);
  add(".intro-copy > p", "slide-r", 450, 120);
  add(".mini-points span", "pop", 800, 110);

  // 3 · VIDEO — soft rise heading, frame zooms into focus
  add(".video-section .section-kicker", "track", 0);
  add(".video-section h2", "rise", 100);
  add(".video-section .section-heading p", "rise", 220);
  add(".video-placeholder", "zoom", 260);

  // 4 · CLASSES — heading wipe, 3D flip-up cards in cascade
  add(".classes .section-kicker", "track", 0);
  add(".classes h2", "wipe-up", 100);
  add(".classes .section-heading p", "rise", 300);
  add(".class-card", "flip", 150, 160);
  add(".class-note", "rise", 300);
  add(".record-banner", "zoom", 520);

  // 4b · REVIEWS — heading rise, slider zooms in
  add(".reviews .section-kicker", "track", 0);
  add(".reviews h2", "rise", 100);
  add(".reviews .section-heading p", "rise", 220);
  add(".rv-slider", "zoom", 260);
  add(".rv-controls", "fade", 420);

  // 5 · FEES — heading from left, bank cards glide in from alternating sides
  add(".fees .section-kicker", "track", 0);
  add(".fees h2", "slide-l", 100);
  add(".fees .section-heading p", "slide-l", 220);
  document.querySelectorAll(".bank-card").forEach((card, i) => {
    card.classList.add("anim", i % 2 === 0 ? "a-slide-l" : "a-slide-r");
    card.style.setProperty("--d", (Math.floor(i / 2) * 140) + "ms");
    items.push(card);
  });
  add(".bank-note", "fade", 300);

  // 6 · CONTACT — heading zoom, cards lift in, WhatsApp buttons pop + pulse
  add(".contact .section-kicker", "track", 0);
  add(".contact h2", "zoom", 100);
  add(".contact .section-heading p", "rise", 260);
  add(".contact-tabs", "rise", 340);
  add("#tab-numbers .wa-card", "lift", 150, 150);
  add(".community-card", "lift", 100);
  document.querySelectorAll("#tab-numbers .wa-card").forEach((card, i) => {
    const btn = card.querySelector(".wa-btn");
    if (!btn) return;
    btn.classList.add("anim", "a-pop");
    btn.style.setProperty("--d", (650 + i * 150) + "ms");
    items.push(btn);
  });

  add("#tab-community .wa-btn", "pop", 500);

  // 7 · REGISTER — intro from the left, form from the right, fields cascade
  add(".register-intro", "slide-l", 0);
  add(".register-form", "slide-r", 150);
  document.querySelectorAll(".register-form > *").forEach((el, i) => el.style.setProperty("--i", i));

  if (!reduceMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.12) {
          entry.target.classList.add("is-visible");
        } else if (!entry.isIntersecting) {
          // reset only once fully out of view, so nothing pops while still visible
          entry.target.classList.remove("is-visible");
        }
      });
    }, { threshold: [0, 0.12], rootMargin: "0px 0px -6% 0px" });
    items.forEach(el => observer.observe(el));
  } else {
    items.forEach(el => el.classList.add("is-visible"));
  }

  // Gentle 3D tilt that follows the pointer (desktop only)
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".class-card, .bank-card, .wa-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty("--tilt-x", `${(0.5 - y) * 3.2}deg`);
        card.style.setProperty("--tilt-y", `${(x - 0.5) * 3.2}deg`);
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--tilt-x", "0deg");
        card.style.setProperty("--tilt-y", "0deg");
      });
    });
  }

  let ticking = false;
  const updateScrollEffects = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = `${maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0}%`;
    if (header) header.classList.toggle("scrolled", scrollTop > 24);

    const heroPhoto = document.querySelector(".hero-photo");
    if (heroPhoto && !reduceMotion) {
      heroPhoto.style.setProperty("--hero-shift", `${Math.min(scrollTop, window.innerHeight) * 0.11}px`);
    }
    document.documentElement.style.setProperty("--ambient-shift", `${scrollTop * -0.035}px`);

    let currentId = "home";
    const markerY = scrollTop + window.innerHeight * 0.34;
    sections.forEach(section => { if (section.offsetTop <= markerY) currentId = section.id; });
    navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`));
    ticking = false;
  };

  window.addEventListener("scroll", () => {
    if (!ticking) { window.requestAnimationFrame(updateScrollEffects); ticking = true; }
  }, { passive: true });
  window.addEventListener("resize", updateScrollEffects, { passive: true });
  updateScrollEffects();
})();
