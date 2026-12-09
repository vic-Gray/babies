/* =========================================================
   OUR 2026 WRAPPED — love story player
   Plain HTML + CSS + vanilla JS. No build step.

   Serve the folder over http (npx serve . or
   python3 -m http.server 3000). Canvas export and audio
   capture need http:// — file:// will break them.

   EDIT HERE: CONFIG + the SLIDES manifest (one place for
   every photo path and every song path).
   ========================================================= */

const CONFIG = {
  herName: "My Love",                 // <- put her name
  yourName: "Me",                     // <- put your name
  startDate: "2024-01-01",            // <- the day you became a couple
  slideSeconds: 8,                    // time per slide
  songStartFraction: 0.45,            // default: start each song at 45% (the chorus)
  crossfadeMs: 1000,                  // fade between songs
  exportSeconds: 12,                  // length of each downloaded video
  stats: [
    { label: "Days of us", value: "auto" },
    { label: "Late-night calls", value: 220 },
    { label: "Times you made me laugh", value: 9999 },
    { label: "Reasons I'd do it all again", value: 1000 }
  ]
};

/* ---- MEDIA MANIFEST -------------------------------------
   One entry per slide:
     { img, tag, poem[], song, songTitle, songStart }
   songStart: null  -> start at 45% of the song (CONFIG.songStartFraction)
   songStart: 62    -> start at exactly 62 seconds
   song: null       -> keep playing the previous slide's song
   Photo 1..8 -> music/01..08.mp3, photo 9 (Us) -> 09.mp3,
   finale -> 10.mp3, the numbers slide keeps the previous song.
   ---------------------------------------------------------- */

const SLIDES = [
  {
    type: "photo",
    img: "photos/01.jpg",           // black & white, hand under chin
    tag: "Chapter 01 · The glow",
    poem: [
      "Even in black and white,",
      "you are the brightest thing I own.",
      "Colour is just the world's way",
      "of trying to keep up with your glow."
    ],
    song: "music/01.mp3", songTitle: "All The Love — Ayra Starr", songStart: null
  },
  {
    type: "photo",
    img: "photos/02.jpg",           // pink tee, hand in hair
    tag: "Chapter 02 · Soft mornings",
    poem: [
      "remember the first day we said i love you to each other,",
      "and the whole day forgets to hurry.",
      "and now i dont just want to say i love you but want to be with you forever,",
      "and i never want to let go."
    ],
    song: "music/02.mp3", songTitle: "If You Like — Bnxn", songStart: null
  },
  {
    type: "photo",
    img: "photos/03.jpg",           // green-tinted
    tag: "Chapter 03 · Quiet nights",
    poem: [
      "even in days where love is hard to express all i want is you,",
      "and even when everything gets dark i will still know your face veeee.",
      "well i love the fact that i am your favouriteword ",
      "without saying a single word."
    ],
    song: "music/03.mp3", songTitle: "Love Nwantinti — CKay", songStart: null
  },
  {
    type: "photo",
    img: "photos/04.jpg",           // teal dress, black headwrap
    tag: "Chapter 04 · Calm",
    poem: [
      "You don't have to smile for me to fall.",
      "That look, calm, certain, unbothered,",
      "is the one that taught my heart",
      "what it means to finally stand still."
    ],
    song: "music/04.mp3", songTitle: "Song 04", songStart: null
  },
  {
    type: "photo",
    img: "photos/05.jpg",           // dog filter
    tag: "Chapter 05 · Silly",
    poem: [
      "Give you ears, give you glasses,",
      "you're still my favourite person to be silly with.",
      "and my heart."
    ],
    song: "music/05.mp3", songTitle: "Shakara — Ice Prince, CKay", songStart: null
  },
  {
    type: "photo",
    img: "photos/06.jpg",           // blue print dress, hand over smile
    tag: "Chapter 06 · That smile",
    poem: [
      "You hide your smile behind your hand,",
      "but your eyes tell on you every time.",
      "Hide it all you want, my love,",
      "I've memorised exactly where it lives."
    ],
    song: "music/06.mp3", songTitle: "Song 06", songStart: null
  },
  {
    type: "photo",
    img: "photos/07.jpg",           // him, white shirt
    tag: "Chapter 07 · Becoming",
    poem: [
      "Before you, I was code without a purpose.",
      "Now every line I write",
      "compiles to one thing:",
      "a better man for you."
    ],
    song: "music/07.mp3", songTitle: "Song 07", songStart: null
  },
  {
    type: "photo",
    img: "photos/08.jpg",           // hackathon
    tag: "Chapter 08 · Built with you",
    poem: [
      "I built, I shipped, I stayed up late,",
      "and through every bug and every crash,",
      "the one thing that never broke",
      "was you believing in me."
    ],
    song: "music/08.mp3", songTitle: "uValo — Thukuthela", songStart: null
  },
  {
    type: "photo",
    img: "photos/09.jpg",           // BOTH of us — the couple photo
    tag: "Chapter 09 · Us",
    poem: [
      "Out of 365 days,",
      "every ordinary, extraordinary one of them,",
      "the best frame is the one with your arm in mine.",
      "Here's to 2027: same us, more of everything."
    ],
    // The couple photo plays "Love Me Jeje" by Tems.
    song: "music/09.mp3", songTitle: "Love Me Jeje — Tems", songStart: null
  },
  {
    type: "stats",
    img: null, tag: null, poem: [],
    song: null,                     // keeps playing Love Me Jeje (previous slide)
    songTitle: null, songStart: null
  },
  {
    type: "finale",
    img: null,
    tag: "Chapter 10 · Forever",
    poem: [
      "for every laugh, every late night,",
      "every ordinary day you made",
      "feel like a celebration."
    ],
    song: "music/10.mp3", songTitle: "Ihunanyam — Ugoccie", songStart: null
  }
];

/* ============================ DOM ============================ */

const $ = (s) => document.querySelector(s);
const intro = $("#intro"), story = $("#story");
const slidesEl = $("#slides"), barsEl = $("#bars"), muteBtn = $("#muteBtn");
const soundHint = $("#soundHint");

$("#introName").textContent = CONFIG.herName;
document.title = `${CONFIG.herName} · Our 2026`;

/* floating hearts background */
(function hearts() {
  const box = $("#hearts");
  if (!box) return;
  for (let i = 0; i < 22; i++) {
    const h = document.createElement("span");
    h.textContent = "♥";
    h.style.left = Math.random() * 100 + "%";
    h.style.fontSize = 10 + Math.random() * 22 + "px";
    h.style.animationDuration = 9 + Math.random() * 12 + "s";
    h.style.animationDelay = Math.random() * 12 + "s";
    box.appendChild(h);
  }
})();

/* ============================ AUDIO ENGINE ============================ */

let ac = null, master = null;
const players = [];                 // two <audio> players for crossfading
let activePlayer = 0, playingSrc = null, playToken = 0;
const durations = new Map();

function ensureAudio() {
  if (ac) return ac;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) {
    console.error("[audio] Web Audio API is not available in this browser.");
    return null;
  }
  ac = new AC();
  master = ac.createGain();
  master.gain.value = muted ? 0 : 1;
  master.connect(ac.destination);

  for (let i = 0; i < 2; i++) {
    const el = new Audio();
    el.preload = "auto";
    el.crossOrigin = "anonymous";
    el.setAttribute("playsinline", "");
    el.addEventListener("error", () => {
      console.error("[audio] cannot load", el.dataset.src || el.src, "error code", el.error && el.error.code);
      showSoundHint();
    });
    const node = ac.createMediaElementSource(el);
    const gain = ac.createGain();
    gain.gain.value = 0;
    node.connect(gain);
    gain.connect(master);
    players.push({ el, gain });
  }
  return ac;
}

/* load a src into a player and get its duration */
function loadAudio(player, src) {
  return new Promise((resolve, reject) => {
    if (player.el.dataset.src === src && player.el.readyState >= 1 && isFinite(player.el.duration)) {
      durations.set(src, player.el.duration);
      resolve(player.el.duration);
      return;
    }
    const ok = () => {
      cleanup();
      const d = player.el.duration;
      if (isFinite(d)) durations.set(src, d);
      resolve(d);
    };
    const bad = () => {
      cleanup();
      reject(new Error("Cannot load " + src));
    };
    function cleanup() {
      player.el.removeEventListener("loadedmetadata", ok);
      player.el.removeEventListener("error", bad);
    }
    player.el.addEventListener("loadedmetadata", ok);
    player.el.addEventListener("error", bad);
    if (player.el.dataset.src !== src) {
      player.el.dataset.src = src;
      player.el.src = src;
      player.el.load();
    } else if (player.el.readyState >= 1) {
      ok();
    }
  });
}

function songFor(slide) {
  if (!slide) return null;
  if (slide.song) return slide.song;
  const i = SLIDES.indexOf(slide);
  for (let k = i - 1; k >= 0; k--) if (SLIDES[k].song) return SLIDES[k].song;
  return null;
}

/* exact second if you set songStart, else 45% of the song */
function startSecondFor(slide, duration) {
  if (!isFinite(duration) || duration <= 0) return 0;
  const t = typeof slide.songStart === "number" ? slide.songStart : duration * CONFIG.songStartFraction;
  return Math.max(0, Math.min(t, Math.max(0, duration - 1)));
}

async function playSlideSound(slide) {
  const src = songFor(slide);
  if (!src) return;
  if (!ac) { showSoundHint(); return; }

  const token = ++playToken;
  const current = players[activePlayer];

  if (playingSrc === src && !current.el.paused) return;   // song already running

  const next = players[1 - activePlayer];
  let duration = 0;
  try {
    duration = await loadAudio(next, src);
  } catch (err) {
    console.error("[audio]", err.message + " — check the file name and the http server.");
    showSoundHint();
    return;
  }
  if (token !== playToken) return;                        // a newer tap won

  const at = startSecondFor(slide, duration);
  try { next.el.currentTime = at; } catch (e) { console.warn("[audio] seek failed", e); }

  const now = ac.currentTime;
  const fade = CONFIG.crossfadeMs / 1000;

  next.gain.gain.cancelScheduledValues(now);
  next.gain.gain.setValueAtTime(0, now);
  next.gain.gain.linearRampToValueAtTime(1, now + fade);

  const old = current;
  old.gain.gain.cancelScheduledValues(now);
  old.gain.gain.setValueAtTime(old.gain.gain.value, now);
  old.gain.gain.linearRampToValueAtTime(0, now + fade);
  setTimeout(() => {
    if (old !== players[activePlayer] && !old.el.paused) old.el.pause();
  }, fade * 1000 + 150);

  next.el.play().then(() => {
    hideSoundHint();
    console.log(`[audio] ${src} from ${at.toFixed(1)}s (${duration.toFixed(1)}s total)`);
  }).catch((err) => {
    console.error("[audio] play() rejected:", err.name, err.message);
    showSoundHint();
  });

  activePlayer = 1 - activePlayer;
  playingSrc = src;
}

/* mute works for every track (master gain) */
let muted = false;
function setMuted(value) {
  muted = value;
  muteBtn.classList.toggle("off", muted);
  muteBtn.setAttribute("aria-pressed", String(muted));
  if (master) {
    const t = ac.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(muted ? 0 : 1, t + 0.15);
  }
}
muteBtn.addEventListener("click", () => setMuted(!muted));

function showSoundHint() { soundHint.classList.remove("hidden"); }
function hideSoundHint() { soundHint.classList.add("hidden"); }

soundHint.addEventListener("click", async () => {
  if (ac && ac.state !== "running") {
    try { await ac.resume(); } catch (e) { console.error("[audio] resume failed", e); }
  }
  hideSoundHint();
  playingSrc = null;
  if (SLIDES[current]) playSlideSound(SLIDES[current]);
});

/* ============================ BUILD SLIDES ============================ */

const daysTogether = () => {
  const ms = Date.now() - new Date(CONFIG.startDate).getTime();
  return Math.max(0, Math.floor(ms / 86400000));
};

function makeTools(idx) {
  const wrap = document.createElement("div");
  wrap.className = "tools";
  wrap.innerHTML =
    `<button type="button" class="tool" data-export="video" data-slide="${idx}">Download</button>` +
    `<button type="button" class="tool" data-export="png" data-slide="${idx}">Save picture</button>`;
  if (SLIDES[idx].type === "finale") {
    wrap.insertAdjacentHTML("beforeend",
      `<button type="button" class="tool" data-export="all" data-slide="${idx}">Download all</button>`);
  }
  return wrap;
}

SLIDES.forEach((s, idx) => {
  const el = document.createElement("div");
  el.className = "slide " + (s.type === "photo" ? "photo-slide" : s.type);

  if (s.type === "photo") {
    el.innerHTML = `
      <div class="photo"><img src="${s.img}" alt="" decoding="async"></div>
      <div class="shade"></div>
      <div class="caption">
        <span class="now-playing">♪ ${s.songTitle}</span>
        <span class="tag">${s.tag}</span>
        <p class="poem">${s.poem.map((l, i) => `<span style="--i:${i}">${l}</span>`).join("")}</p>
      </div>`;

    const img = el.querySelector("img");
    img.addEventListener("error", () => {
      console.error("[media] photo not found:", s.img);
      img.remove();
      const ph = document.createElement("div");
      ph.className = "photo-missing";
      ph.textContent = "Missing photo: " + s.img;
      el.querySelector(".photo").appendChild(ph);
    });
  }

  if (s.type === "stats") {
    el.innerHTML = `<h2>Our year, in numbers</h2>` + CONFIG.stats.map((st, i) => `
      <div class="stat" style="--i:${i}">
        <b data-target="${st.value === "auto" ? daysTogether() : st.value}">0</b>
        <em>${st.label}</em>
      </div>`).join("");
  }

  if (s.type === "finale") {
    el.innerHTML = `
      <h2>Thank you</h2>
      <p class="big">for every laugh, every late night,<br>every ordinary day you made<br><i>feel like a celebration.</i></p>
      <p class="sig">I love you, ${CONFIG.herName} <span class="pulse">♥</span></p>
      <p class="hint">— ${CONFIG.yourName}, 2026</p>
      <button class="btn" id="replayBtn" type="button">Watch again</button>`;
  }

  el.appendChild(makeTools(idx));
  slidesEl.appendChild(el);

  const bar = document.createElement("div");
  bar.className = "bar";
  bar.innerHTML = "<i></i>";
  barsEl.appendChild(bar);
});

const slideEls = [...document.querySelectorAll(".slide")];
const barEls = [...document.querySelectorAll(".bar")];

let current = -1, elapsed = 0, paused = false, last = 0, raf = null;

function countUp(slide) {
  slide.querySelectorAll("b[data-target]").forEach((b, i) => {
    const target = +b.dataset.target, dur = 1400, delay = 300 + i * 500;
    const t0 = performance.now() + delay;
    (function tick(now) {
      const p = Math.min(1, Math.max(0, (now - t0) / dur));
      b.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString();
      if (p < 1) requestAnimationFrame(tick);
    })(performance.now());
  });
}

function show(i) {
  if (i < 0) i = 0;
  if (i >= SLIDES.length) i = SLIDES.length - 1;
  current = i;
  elapsed = 0;
  last = performance.now();   // no stale time gap on the next frame
  slideEls.forEach((el, k) => {
    el.classList.toggle("active", k === i);
    if (k === i) void el.offsetWidth; // restart animations
  });
  barEls.forEach((b, k) => {
    b.classList.toggle("done", k < i);
    b.firstElementChild.style.width = k < i ? "100%" : "0";
  });
  if (SLIDES[i].type === "stats") countUp(slideEls[i]);
  playSlideSound(SLIDES[i]);
}

function loop(now) {
  // clamp: a long busy moment (e.g. during an export) must not skip slides
  const dt = Math.min(now - last, 100); last = now;
  const isLast = current === SLIDES.length - 1;
  if (!paused && !isLast && current >= 0) {
    elapsed += dt;
    const p = Math.min(1, elapsed / (CONFIG.slideSeconds * 1000));
    barEls[current].firstElementChild.style.width = p * 100 + "%";
    if (p >= 1) show(current + 1);
  } else if (isLast && current >= 0) {
    barEls[current].firstElementChild.style.width = "100%";
  }
  raf = requestAnimationFrame(loop);
}

/* tap left = back, tap right = next, hold = pause */
let downAt = 0;
story.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button")) return;
  downAt = performance.now();
  paused = true;
});
story.addEventListener("pointerup", (e) => {
  if (e.target.closest("button")) return;
  const held = performance.now() - downAt;
  paused = false;
  if (held < 250) {
    const x = e.clientX - story.getBoundingClientRect().left;
    show(x < story.clientWidth * 0.3 ? current - 1 : current + 1);
  }
});
story.addEventListener("pointercancel", () => (paused = false));
story.addEventListener("pointerleave", () => (paused = false));
document.addEventListener("keydown", (e) => {
  if (story.classList.contains("hidden")) return;
  if (e.key === "ArrowRight" || e.key === " ") show(current + 1);
  if (e.key === "ArrowLeft") show(current - 1);
});

/* ============================ START ============================ */

$("#startBtn").addEventListener("click", async () => {
  ensureAudio();
  if (ac && ac.state !== "running") {
    try { await ac.resume(); } catch (e) { console.warn("[audio] resume", e); }
  }
  intro.classList.add("hidden");
  story.classList.remove("hidden");
  show(0);
  last = performance.now();
  if (!raf) raf = requestAnimationFrame(loop);
});

document.addEventListener("click", (e) => {
  if (e.target.id === "replayBtn") {
    playingSrc = null;
    show(0);
  }
});

/* ============================ SLIDE EXPORT ============================ */

const EXPORT = { w: 1080, h: 1920, fps: 30, seconds: () => CONFIG.exportSeconds };
const imgCache = new Map();

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Missing photo: " + src));
    img.src = src;
  });
}

function getImage(src) {
  if (!imgCache.has(src)) {
    imgCache.set(src, loadImage(src).catch((err) => {
      console.error("[export]", err.message);
      return null;
    }));
  }
  return imgCache.get(src);
}

async function readyFonts() {
  if (!document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load('italic 58px "Playfair Display"'),
      document.fonts.load('600 58px "Playfair Display"'),
      document.fonts.load('400 96px "Great Vibes"'),
      document.fonts.load('500 26px "Poppins"'),
      document.fonts.load('300 26px "Poppins"')
    ]);
    await document.fonts.ready;
  } catch (err) {
    console.warn("[export] fonts not ready yet:", err);
  }
}

function pickMimeType() {
  if (!window.MediaRecorder) return null;
  const list = [
    "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
    "video/mp4",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm"
  ];
  for (const m of list) {
    try { if (MediaRecorder.isTypeSupported(m)) return m; } catch (e) { /* ignore */ }
  }
  return null;
}

function setSpacing(c, value) {
  try { c.letterSpacing = value; } catch (e) { /* older Safari ignores this */ }
}

function wrapText(c, text, maxWidth) {
  const words = text.split(" ");
  const out = [];
  let line = "";
  for (const w of words) {
    const test = line ? line + " " + w : w;
    if (c.measureText(test).width > maxWidth && line) { out.push(line); line = w; }
    else line = test;
  }
  if (line) out.push(line);
  return out;
}

function clamp01(v) { return Math.max(0, Math.min(1, v)); }

function drawCover(c, img, W, H, zoom) {
  const s = Math.max(W / img.width, H / img.height) * zoom;
  const w = img.width * s, h = img.height * s;
  c.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
}

function drawShade(c, W, H) {
  const bottom = c.createLinearGradient(0, H * 0.34, 0, H);
  bottom.addColorStop(0, "rgba(10,10,12,0)");
  bottom.addColorStop(0.55, "rgba(10,10,12,0.74)");
  bottom.addColorStop(1, "rgba(10,10,12,0.95)");
  c.fillStyle = bottom;
  c.fillRect(0, 0, W, H);

  const top = c.createLinearGradient(0, 0, 0, H * 0.24);
  top.addColorStop(0, "rgba(10,10,12,0.55)");
  top.addColorStop(1, "rgba(10,10,12,0)");
  c.fillStyle = top;
  c.fillRect(0, 0, W, H * 0.24);
}

function drawScrimTint(c, W, H) {
  const g = c.createRadialGradient(W / 2, H * 0.08, 40, W / 2, H * 0.08, H * 0.9);
  g.addColorStop(0, "#ff2e7e88");
  g.addColorStop(0.55, "#ff2e7e14");
  g.addColorStop(1, "rgba(10,10,12,1)");
  c.fillStyle = "#0a0a0c";
  c.fillRect(0, 0, W, H);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}

function drawPhotoCaption(c, slide, t, W, H, still) {
  const left = 90, maxW = W - left * 2;

  c.textAlign = "left";
  c.textBaseline = "alphabetic";

  // poem lines, wrapped, each logical line fades in
  c.font = 'italic 58px "Playfair Display", Georgia, serif';
  setSpacing(c, "0px");
  const flat = [];
  slide.poem.forEach((line, li) => {
    wrapText(c, line, maxW).forEach((part) => flat.push({ text: part, li }));
  });

  const lh = 84;
  const baseline = H - 180;
  const startY = baseline - (flat.length - 1) * lh;

  // chapter tag pill
  const tagY = startY - 112;
  c.font = '500 26px Poppins, sans-serif';
  setSpacing(c, "7px");
  const tagText = (slide.tag || "").toUpperCase();
  const tw = c.measureText(tagText).width;
  const pillH = 58, pillW = tw + 56;
  const tagAlpha = still ? 1 : clamp01((t - 0.1) / 0.7);
  c.globalAlpha = tagAlpha;
  c.fillStyle = "rgba(0,0,0,0.55)";
  c.strokeStyle = "rgba(255,77,141,0.55)";
  c.lineWidth = 2;
  const r = pillH / 2;
  c.beginPath();
  c.moveTo(left + r, tagY - pillH + 14);
  c.arcTo(left + pillW, tagY - pillH + 14, left + pillW, tagY + 14, r);
  c.arcTo(left + pillW, tagY + 14, left, tagY + 14, r);
  c.arcTo(left, tagY + 14, left, tagY - pillH + 14, r);
  c.arcTo(left, tagY - pillH + 14, left + pillW, tagY - pillH + 14, r);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = "#ff4d8d";
  c.fillText(tagText, left + 28, tagY - 6);

  // now playing
  if (slide.songTitle) {
    c.globalAlpha = tagAlpha * 0.85;
    c.font = '300 24px Poppins, sans-serif';
    setSpacing(c, "3px");
    c.fillStyle = "#ffb3d1";
    c.fillText("♪ now playing: " + slide.songTitle, left, tagY - pillH - 18);
  }

  // poem
  c.font = 'italic 58px "Playfair Display", Georgia, serif';
  setSpacing(c, "0px");
  c.fillStyle = "#ffffff";
  c.shadowColor = "rgba(0,0,0,0.85)";
  c.shadowBlur = 18;
  c.shadowOffsetY = 3;
  flat.forEach((ln, i) => {
    const a = still ? 1 : clamp01((t - (0.4 + ln.li * 0.9)) / 0.8);
    if (a <= 0) return;
    c.globalAlpha = a;
    c.fillText(ln.text, left, startY + i * lh + (1 - a) * 16);
  });
  c.shadowColor = "transparent";
  c.shadowBlur = 0;
  c.shadowOffsetY = 0;
  c.globalAlpha = 1;
}

function drawStats(c, slide, t, W, H, still) {
  drawScrimTint(c, W, H);
  c.textAlign = "center";
  c.textBaseline = "alphabetic";

  c.font = '400 100px "Great Vibes", cursive';
  c.fillStyle = "#ff4d8d";
  c.globalAlpha = still ? 1 : clamp01(t / 0.7);
  c.fillText("Our year, in numbers", W / 2, 470);
  c.globalAlpha = 1;

  const days = daysTogether();
  let y = 640;
  CONFIG.stats.forEach((st, i) => {
    const a = still ? 1 : clamp01((t - (0.3 + i * 0.6)) / 0.7);
    c.globalAlpha = a;
    c.font = '600 84px "Playfair Display", Georgia, serif';
    c.fillStyle = "#ffffff";
    const value = st.value === "auto" ? days : st.value;
    c.fillText(Number(value).toLocaleString(), W / 2, y);
    c.font = '300 28px Poppins, sans-serif';
    setSpacing(c, "5px");
    c.fillStyle = "#ffb3d1";
    c.fillText(String(st.label).toUpperCase(), W / 2, y + 48);
    setSpacing(c, "0px");
    y += 190;
    c.globalAlpha = 1;
  });
}

function drawFinale(c, slide, t, W, H, still) {
  drawScrimTint(c, W, H);
  c.textAlign = "center";
  c.textBaseline = "alphabetic";

  c.font = '400 112px "Great Vibes", cursive';
  c.fillStyle = "#ff4d8d";
  c.globalAlpha = still ? 1 : clamp01(t / 0.7);
  c.fillText("Thank you", W / 2, 560);
  c.globalAlpha = 1;

  c.font = 'italic 56px "Playfair Display", Georgia, serif';
  c.fillStyle = "#ffffff";
  slide.poem.forEach((line, i) => {
    const a = still ? 1 : clamp01((t - (0.5 + i * 0.6)) / 0.8);
    if (a <= 0) return;
    c.globalAlpha = a;
    c.fillText(line, W / 2, 740 + i * 86 + (1 - a) * 14);
  });
  c.globalAlpha = 1;

  c.font = '400 96px "Great Vibes", cursive';
  c.fillStyle = "#ff4d8d";
  const a2 = still ? 1 : clamp01((t - 2.4) / 0.8);
  c.globalAlpha = a2;
  c.fillText("I love you, " + CONFIG.herName, W / 2, 1140);

  c.globalAlpha = 1;
  c.font = '300 30px Poppins, sans-serif';
  setSpacing(c, "4px");
  c.fillStyle = "#ffe3ee";
  c.globalAlpha = still ? 1 : clamp01((t - 2.8) / 0.8);
  c.fillText("— " + CONFIG.yourName + ", 2026", W / 2, 1230);
  setSpacing(c, "0px");
  c.globalAlpha = 1;
}

function renderFrame(c, slide, t, img, still) {
  const W = EXPORT.w, H = EXPORT.h;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.textAlign = "left";

  if (slide.type === "photo" && img) {
    const zoom = still ? 1.02 : 1.02 + 0.1 * clamp01(t / EXPORT.seconds());
    c.save();
    c.translate(W / 2, H / 2);
    c.scale(zoom, zoom);
    c.translate(-W / 2, -H / 2);
    drawCover(c, img, W, H, 1);
    c.restore();
    drawShade(c, W, H);
    drawPhotoCaption(c, slide, t, W, H, still);
  } else if (slide.type === "photo") {
    c.fillStyle = "#1a0a12";
    c.fillRect(0, 0, W, H);
    drawShade(c, W, H);
    c.textAlign = "left";
    c.fillStyle = "#ffb3d1";
    c.font = '500 34px Poppins, sans-serif';
    c.fillText("Missing photo: " + slide.img, 90, 300);
    drawPhotoCaption(c, slide, t, W, H, still);
  } else if (slide.type === "stats") {
    drawStats(c, slide, t, W, H, still);
  } else {
    drawFinale(c, slide, t, W, H, still);
  }
}

function makeCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = EXPORT.w;
  canvas.height = EXPORT.h;
  return canvas;
}

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  console.log("[export] saved", name, (blob.size / 1e6).toFixed(2) + " MB");
}

function slideName(idx, ext) {
  return "our-2026-slide-" + String(idx + 1).padStart(2, "0") + "." + ext;
}

function setBtnLabel(btn, text) {
  if (btn) btn.textContent = text;
}

async function exportPng(slide, idx, btn) {
  const canvas = makeCanvas();
  const c = canvas.getContext("2d");
  const img = slide.type === "photo" ? await getImage(slide.img) : null;
  if (btn) btn.disabled = true;
  setBtnLabel(btn, "Saving…");
  await readyFonts();
  renderFrame(c, slide, 0, img, true);
  const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
  if (blob) download(blob, slideName(idx, "png"));
  else console.error("[export] canvas.toBlob returned null (tainted canvas?)");
  setBtnLabel(btn, "Saved ✓");
  setTimeout(() => { setBtnLabel(btn, "Save picture"); if (btn) btn.disabled = false; }, 2200);
}

/* build an offscreen, silent audio input for the recorder */
async function prepareExportAudio(src, slide) {
  const el = new Audio();
  el.preload = "auto";
  el.crossOrigin = "anonymous";
  el.src = src;

  const duration = await new Promise((resolve, reject) => {
    el.addEventListener("loadedmetadata", () => resolve(el.duration), { once: true });
    el.addEventListener("error", () => reject(new Error("Cannot load " + src)), { once: true });
  });

  const node = ac.createMediaElementSource(el);
  const dest = ac.createMediaStreamDestination();
  node.connect(dest);

  const startAt = startSecondFor(slide, duration);
  el.currentTime = startAt;
  await new Promise((resolve) => {
    let settled = false;
    const finish = () => { if (!settled) { settled = true; resolve(); } };
    el.addEventListener("seeked", finish, { once: true });
    setTimeout(finish, 800);          // seeked may not fire if the seek is instant
  });
  console.log(`[export] audio ${src} from ${startAt.toFixed(1)}s of ${duration.toFixed(1)}s`);
  return { el, node, dest, duration, startAt };
}

async function exportVideo(slide, idx, btn) {
  const mime = pickMimeType();
  if (!mime || !HTMLCanvasElement.prototype.captureStream) {
    console.error("[export] Video recording is not supported in this browser.");
    setBtnLabel(btn, "Not supported");
    setTimeout(() => setBtnLabel(btn, "Download"), 3000);
    return;
  }

  if (btn) btn.disabled = true;
  setBtnLabel(btn, "Preparing…");

  await readyFonts();
  const img = slide.type === "photo" ? await getImage(slide.img) : null;

  const canvas = makeCanvas();
  const c = canvas.getContext("2d", { alpha: false });
  renderFrame(c, slide, 0, img, false);

  const src = songFor(slide);
  let prep = null;
  if (src && ac) {
    try {
      if (ac.state !== "running") { try { await ac.resume(); } catch (e) { /* ignore */ } }
      prep = await prepareExportAudio(src, slide);
    } catch (err) {
      console.error("[export] audio will be missing:", err.message);
      prep = null;
    }
  } else if (src) {
    console.warn("[export] no audio context — exporting video without sound.");
  }

  const videoStream = canvas.captureStream(EXPORT.fps);
  const tracks = [...videoStream.getVideoTracks()];
  if (prep) tracks.push(...prep.dest.stream.getAudioTracks());

  const recorder = new MediaRecorder(new MediaStream(tracks), {
    mimeType: mime,
    videoBitsPerSecond: 6000000,
    audioBitsPerSecond: 128000
  });

  const chunks = [];
  recorder.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
  const stopped = new Promise((resolve) => { recorder.onstop = () => resolve(); });

  recorder.start(500);
  renderFrame(c, slide, 0, img, false);

  // The capture track needs a moment before the first frame lands, so draw a
  // still frame during the warm-up and only then start the clock and the song.
  // A timer loop (not requestAnimationFrame) keeps frame timing steady.
  const warm = setInterval(() => renderFrame(c, slide, 0, img, false), 1000 / EXPORT.fps);
  await new Promise((resolve) => setTimeout(resolve, 650));
  clearInterval(warm);

  const t0 = performance.now();
  if (prep) {
    prep.el.play().catch((err) => console.error("[export] audio play failed:", err.name));
  }

  const total = EXPORT.seconds();
  const progress = setInterval(() => {
    const left = Math.max(0, Math.ceil(total - (performance.now() - t0) / 1000));
    setBtnLabel(btn, "Recording… " + left + "s");
  }, 250);

  const frames = setInterval(() => {
    renderFrame(c, slide, (performance.now() - t0) / 1000, img, false);
  }, 1000 / EXPORT.fps);

  await new Promise((resolve) => setTimeout(resolve, total * 1000));
  clearInterval(frames);
  clearInterval(progress);
  renderFrame(c, slide, total, img, false);
  await new Promise((resolve) => setTimeout(resolve, 250));

  recorder.stop();
  await stopped;

  if (prep) {
    prep.el.pause();
    try { prep.node.disconnect(); } catch (e) { /* ignore */ }
    prep.dest.stream.getTracks().forEach((tr) => tr.stop());
    prep.el.src = "";
  }
  videoStream.getTracks().forEach((tr) => tr.stop());

  const cleanMime = mime.split(";")[0];
  const blob = new Blob(chunks, { type: cleanMime });
  if (!blob.size) {
    console.error("[export] recorder produced an empty file.");
    setBtnLabel(btn, "Failed");
    setTimeout(() => { setBtnLabel(btn, "Download"); if (btn) btn.disabled = false; }, 2500);
    return;
  }
  const ext = cleanMime.includes("mp4") ? "mp4" : "webm";
  download(blob, slideName(idx, ext));

  setBtnLabel(btn, "Saved ✓");
  setTimeout(() => { setBtnLabel(btn, "Download"); if (btn) btn.disabled = false; }, 2500);
}

async function exportAll(btn) {
  btn.disabled = true;
  for (let i = 0; i < SLIDES.length; i++) {
    setBtnLabel(btn, "Exporting " + (i + 1) + "/" + SLIDES.length + "…");
    await exportVideo(SLIDES[i], i, null);
  }
  setBtnLabel(btn, "All saved ✓");
  setTimeout(() => { setBtnLabel(btn, "Download all"); btn.disabled = false; }, 3000);
}

slidesEl.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-export]");
  if (!btn) return;
  e.stopPropagation();
  const idx = Number(btn.dataset.slide);
  const slide = SLIDES[idx];
  if (!slide) return;
  const kind = btn.dataset.export;
  console.log("[export] requested", kind, "slide", idx + 1);
  if (kind === "video") exportVideo(slide, idx, btn);
  else if (kind === "png") exportPng(slide, idx, btn);
  else if (kind === "all") exportAll(btn);
});

/* ============================ MEDIA PREFLIGHT ============================ */
/* Logs every missing file in the console instead of failing silently. */
window.__wrappedMedia = { images: {}, songs: {} };

async function preflight() {
  const photos = SLIDES.filter((s) => s.img).map((s) => s.img);
  const songs = [...new Set(SLIDES.map((s) => s.song).filter(Boolean))];

  await Promise.all(photos.map((src) => new Promise((resolve) => {
    const im = new Image();
    im.onload = () => {
      const ok = im.naturalWidth > 0;
      window.__wrappedMedia.images[src] = ok ? im.naturalWidth : 0;
      if (!ok) console.error("[media] broken image:", src);
      resolve();
    };
    im.onerror = () => {
      window.__wrappedMedia.images[src] = 0;
      console.error("[media] image not found:", src);
      resolve();
    };
    im.src = src;
  })));

  songs.forEach((src) => {
    const a = document.createElement("audio");
    a.preload = "metadata";
    a.onloadedmetadata = () => {
      window.__wrappedMedia.songs[src] = a.duration;
      console.log("[media] song ok:", src, a.duration.toFixed(1) + "s");
    };
    a.onerror = () => {
      window.__wrappedMedia.songs[src] = 0;
      console.error("[media] song not found or not playable:", src);
    };
    a.src = src;
  });
  console.log("[media] preflight started for", photos.length, "photos and", songs.length, "songs");
}

preflight();
