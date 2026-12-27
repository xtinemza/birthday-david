(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const audio = document.getElementById("bgAudio");
  const player = document.getElementById("player");
  const playBtn = document.getElementById("playBtn");
  const iconPlay = document.getElementById("iconPlay");
  const iconPause = document.getElementById("iconPause");
  const gate = document.getElementById("gate");
  const envelope = document.getElementById("openEnvelope");
  const silentBtn = document.getElementById("openSilent");

  const memories = [
    { src: "memories/mem-01.jpg", alt: "David drinking from a blue tumbler beside turquoise water, green mountains, and a bright cloudy sky.", caption: "blue sky, cold drink" },
    { src: "memories/mem-02.jpg", alt: "David and Christine in a jungle pool beneath a small waterfall, with water spilling over dark rocks.", caption: "under the falls" },
    { src: "memories/mem-03.jpg", alt: "David sitting on a riverside rock while children play nearby in a shaded forest stream.", caption: "river rocks" },
    { src: "memories/mem-04.jpg", alt: "David smiling in sunglasses and a white Camotes Island shirt in front of a pastel pagoda.", caption: "Camotes Island" },
    { src: "memories/mem-05.jpg", alt: "David posing with peace signs in front of a large historical battle mural inside a gallery.", caption: "gallery day" },
    { src: "memories/mem-06.jpg", alt: "David and Christine at a restaurant table with friends, plates of food, and a vintage airplane hanging from the ceiling.", caption: "dinner with friends" },
    { src: "memories/mem-07.jpg", alt: "David and Christine smiling with friends around a restaurant table filled with pasta, drinks, and shared plates.", caption: "the long table" },
    { src: "memories/mem-08.jpg", alt: "David walking away down a path through a dense grove of tall green bamboo.", caption: "bamboo path" },
    { src: "memories/mem-09.jpg", alt: "David and Christine standing together on a sandy beach at sunset, with calm water and a boat behind them.", caption: "sunset shore" },
    { src: "memories/mem-10.jpg", alt: "David sitting on the sand helping a child in a yellow life vest play with beach toys by the water.", caption: "low tide play" },
    { src: "memories/mem-11.jpg", alt: "David and Christine swimming in a green pool in front of a tall waterfall, with a person climbing the rocks beside the falls.", caption: "waterfall swim" },
    { src: "memories/mem-12.jpg", alt: "David leaning on a rustic wooden railing surrounded by thick tropical trees and leaves.", caption: "among the trees" },
    { src: "memories/mem-13.jpg", alt: "Christine and David smiling in a selfie beside the sea and a pool, framed by tropical leaves.", caption: "by the water" },
    { src: "memories/mem-14.jpg", alt: "Christine and David in a pool under a pink sunset sky, with trees and the sea behind them.", caption: "sunset swim" }
  ];

  function setPlaying(on) {
    player.classList.toggle("playing", on);
    iconPlay.style.display = on ? "none" : "block";
    iconPause.style.display = on ? "block" : "none";
    playBtn.setAttribute("aria-label", on ? "Pause music" : "Play music");
  }

  function startMusic() {
    return audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
  }

  playBtn.addEventListener("click", () => {
    if (audio.paused) startMusic();
    else {
      audio.pause();
      setPlaying(false);
    }
  });
  audio.addEventListener("play", () => setPlaying(true));
  audio.addEventListener("pause", () => setPlaying(false));

  function revealPage({ withSound }) {
    const finish = () => {
      gate.classList.add("is-open");
      document.querySelector(".hero").classList.add("is-open");
      document.documentElement.classList.remove("locked");
      player.classList.add("is-ready");
      envelope.setAttribute("aria-expanded", "true");
      window.setTimeout(() => gate.setAttribute("hidden", ""), reduceMotion ? 0 : 700);
    };
    envelope.classList.add("is-opening");
    if (withSound) startMusic();
    window.setTimeout(finish, reduceMotion ? 0 : 780);
  }

  document.documentElement.classList.add("locked");
  envelope.addEventListener("click", () => revealPage({ withSound: true }));
  silentBtn.addEventListener("click", () => revealPage({ withSound: false }));

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16, rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  const chapters = [...document.querySelectorAll(".chapter-card")];
  const pins = [...document.querySelectorAll(".map-pin")];
  const routeDraw = document.getElementById("routeDraw");
  const routeStops = [0.08, 0.36, 0.68, 1];
  let pinLockUntil = 0;

  function focusChapter(index) {
    chapters.forEach((card, i) => card.classList.toggle("is-active", i === index));
    pins.forEach((pin, i) => pin.classList.toggle("is-active", i === index));
    if (routeDraw) {
      const length = 1000;
      routeDraw.style.strokeDashoffset = String(length * (1 - routeStops[index]));
    }
  }

  pins.forEach((pin) => {
    pin.addEventListener("click", () => {
      const index = Number(pin.dataset.stop);
      pinLockUntil = Date.now() + 1200;
      focusChapter(index);
      chapters[index].scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    });
    pin.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        pin.click();
      }
    });
  });
  chapters.forEach((card) => {
    card.addEventListener("click", () => focusChapter(Number(card.dataset.stop)));
  });

  const chapterObserver = new IntersectionObserver((entries) => {
    if (Date.now() < pinLockUntil) return;
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) focusChapter(Number(visible.target.dataset.stop));
  }, { threshold: [0.45, 0.7] });
  chapters.forEach((card) => chapterObserver.observe(card));
  focusChapter(0);

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  let current = 0;
  let lastFocus = null;
  let lockedScrollY = 0;
  let touchX = null;

  function showMemory(index) {
    current = (index + memories.length) % memories.length;
    const item = memories[current];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxCaption.textContent = item.caption;
  }

  function openLightbox(index) {
    lastFocus = document.activeElement;
    lockedScrollY = window.scrollY;
    showMemory(index);
    lightbox.classList.add("is-open");
    lightbox.removeAttribute("hidden");
    document.getElementById("lightboxClose").focus();
    document.documentElement.classList.add("locked");
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("hidden", "");
    document.documentElement.classList.remove("locked");
    window.scrollTo(0, lockedScrollY);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }

  document.querySelectorAll("[data-memory]").forEach((btn) => {
    btn.addEventListener("click", () => openLightbox(Number(btn.dataset.memory)));
  });
  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  document.getElementById("lightboxPrev").addEventListener("click", () => showMemory(current - 1));
  document.getElementById("lightboxNext").addEventListener("click", () => showMemory(current + 1));
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (event) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") showMemory(current - 1);
    if (event.key === "ArrowRight") showMemory(current + 1);
  });
  let swipeLockUntil = 0;
  function swipeStart(x) { touchX = x; }
  function swipeEnd(x) {
    if (touchX == null || Date.now() < swipeLockUntil) return;
    const dx = x - touchX;
    touchX = null;
    if (Math.abs(dx) > 40) {
      swipeLockUntil = Date.now() + 280;
      showMemory(current + (dx < 0 ? 1 : -1));
    }
  }
  lightbox.addEventListener("touchstart", (event) => {
    swipeStart(event.changedTouches[0].clientX);
  }, { passive: true });
  lightbox.addEventListener("touchend", (event) => {
    swipeEnd(event.changedTouches[0].clientX);
  }, { passive: true });
  lightbox.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch" || event.pointerType === "pen") swipeStart(event.clientX);
  });
  lightbox.addEventListener("pointerup", (event) => {
    if (event.pointerType === "touch" || event.pointerType === "pen") swipeEnd(event.clientX);
  });

  const canvas = document.getElementById("confetti");
  const ctx = canvas.getContext("2d");
  let pieces = [];
  let confettiFrame = 0;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function burstConfetti() {
    if (reduceMotion) return;
    const colors = ["#E8B547", "#F5EEE0", "#88A2C0", "#fff4c8", "#2D4A77"];
    for (let i = 0; i < 90; i += 1) {
      pieces.push({
        x: canvas.width / 2 + (Math.random() - 0.5) * 80,
        y: canvas.height * 0.62,
        vx: (Math.random() - 0.5) * 9,
        vy: -Math.random() * 9 - 4,
        g: 0.16 + Math.random() * 0.08,
        size: 4 + Math.random() * 5,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        life: 90 + Math.random() * 30
      });
    }
    if (!confettiFrame) tickConfetti();
  }

  function tickConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces = pieces.filter((p) => p.life > 0 && p.y < canvas.height + 20);
    pieces.forEach((p) => {
      p.vy += p.g;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= 1;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    });
    if (pieces.length) confettiFrame = requestAnimationFrame(tickConfetti);
    else {
      confettiFrame = 0;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  const candles = [...document.querySelectorAll(".candle")];
  const wishLine = document.getElementById("wishLine");
  candles.forEach((candle) => {
    candle.addEventListener("click", () => {
      candle.classList.add("is-out");
      candle.setAttribute("aria-pressed", "true");
      const remaining = candles.filter((c) => !c.classList.contains("is-out")).length;
      if (remaining === 0) {
        wishLine.textContent = "Make a wish, David.";
        burstConfetti();
      } else {
        wishLine.textContent = remaining === 1 ? "One candle left." : `${remaining} candles still glowing.`;
      }
    });
  });
})();
