/* ===== Easy settings: edit these ===== */
const CONFIG = {
  name: "Hanuuuu 💍✨",      // her name
  from: "Your Ahsuu",    // your name
  password: "0304"     // gallery password
};

document.querySelectorAll("[data-name]").forEach(el => (el.textContent = CONFIG.name));
document.querySelectorAll("[data-from]").forEach(el => (el.textContent = CONFIG.from));

/* ===== Navigation ===== */
const PAGES = [
  ["index.html", "Home"], ["cake.html", "Cake"], ["gallery.html", "Gallery"],
  ["letter.html", "Letter"], ["story.html", "Story"], ["fireworks.html", "Fireworks"], ["surprise.html", "Surprise"]
];
const HERE = location.pathname.split("/").pop() || "index.html";
document.getElementById("nav").innerHTML = PAGES
  .map(([href, text]) => `<a href="${href}" data-go class="${href === HERE ? "on" : ""}">${text}</a>`)
  .join("");

/* ===== Page transition ===== */
document.querySelectorAll("a[data-go]").forEach(a => {
  a.addEventListener("click", e => {
    e.preventDefault();
    document.body.classList.add("leave");
    setTimeout(() => (location.href = a.href), 450);
  });
});
addEventListener("pageshow", () => document.body.classList.remove("leave"));

/* ===== Cursor glow ===== */
const glow = document.getElementById("glow");
addEventListener("pointermove", e => {
  glow.style.left = e.clientX + "px";
  glow.style.top = e.clientY + "px";
});

/* ===== Effects engine: floating hearts, fireworks, confetti, heart shape ===== */
const FX = (() => {
  const canvas = document.getElementById("fx");
  const g = canvas.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W, H, list = [], floats = 0, timer = null;
  const rnd = (a, b) => a + Math.random() * (b - a);

  function resize() { W = canvas.width = innerWidth; H = canvas.height = innerHeight; }
  addEventListener("resize", resize);
  resize();

  function burst(x, y) {
    if (calm) return;
    const hue = rnd(320, 410);
    for (let i = 0; i < 70; i++) {
      const a = rnd(0, 6.283), s = rnd(1, 5);
      list.push({ k: "spark", x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, hue });
    }
  }
  function confetti() {
    if (calm) return;
    for (let i = 0; i < 140; i++) {
      list.push({ k: "conf", x: rnd(0, W), y: rnd(-H * 0.3, 0), vx: rnd(-1, 1), vy: rnd(2, 5), r: rnd(0, 6), w: rnd(6, 10), life: 1, hue: rnd(320, 410) });
    }
  }
  function heart(cx, cy, s) {
    for (let i = 0; i < 260; i++) {
      const t = rnd(0, 6.283);
      list.push({
        k: "dot", x: cx, y: cy, life: 1, hue: rnd(330, 360),
        tx: cx + 16 * Math.pow(Math.sin(t), 3) * s,
        ty: cy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s
      });
    }
  }
  function fireworks(on) {
    clearInterval(timer);
    if (on && !calm) timer = setInterval(() => burst(rnd(W * 0.1, W * 0.9), rnd(H * 0.1, H * 0.5)), 1100);
  }

  function frame() {
    g.clearRect(0, 0, W, H);
    if (!calm && floats < 28 && Math.random() < 0.08) {
      floats++;
      list.push({ k: "float", x: rnd(0, W), y: H + 20, vy: rnd(0.3, 0.9), s: rnd(10, 22), life: 1, hue: rnd(330, 360) });
    }
    list = list.filter(p => {
      if (p.k === "spark") { p.vy += 0.05; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.life -= 0.012; }
      else if (p.k === "conf") { p.x += p.vx; p.y += p.vy; p.r += 0.1; if (p.y > H) p.life = 0; }
      else if (p.k === "dot") { p.x += (p.tx - p.x) * 0.06; p.y += (p.ty - p.y) * 0.06; p.life -= 0.0012; }
      else { p.y -= p.vy; p.x += Math.sin(p.y / 40) * 0.4; p.life -= 0.0008; if (p.y < -20) p.life = 0; }
      if (p.life <= 0 && p.k === "float") floats--;
      return p.life > 0;
    });
    list.forEach(p => {
      g.globalAlpha = Math.max(p.life, 0);
      g.fillStyle = `hsl(${p.hue}, 90%, 70%)`;
      if (p.k === "conf") {
        g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillRect(-p.w / 2, -3, p.w, 6); g.restore();
      } else if (p.k === "float") {
        g.font = p.s + "px serif"; g.fillText("\u2665", p.x, p.y);
      } else {
        g.beginPath(); g.arc(p.x, p.y, p.k === "dot" ? 2.2 : 2, 0, 6.283); g.fill();
      }
    });
    g.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  frame();
  return { burst, confetti, heart, fireworks };
})();

/* ===== Home: entrance animation + fireworks ===== */
if (document.body.classList.contains("home")) {
  FX.fireworks(true);
}



/* Auto-use your own photos: for assets/images/memories/memoryN.svg, a memoryN.jpg/png/webp
   placed in the same folder is picked up automatically. */
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll('img[src*="images/memories/"][src$=".svg"]').forEach(img => {
    const base = img.getAttribute("src").replace(/\.svg$/, "");
    const tryNext = list => {
      if (!list.length) return;
      const t = new Image();
      t.onload = () => (img.src = t.src);
      t.onerror = () => tryNext(list.slice(1));
      t.src = base + "." + list[0];
    };
    tryNext(["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG", "WEBP"]);
  });
});


/* ===== Background music (assets/audio/song.m4a) =====
   Starts on the first tap/click (browsers block autoplay), keeps its place
   when you move between pages, and has a floating on/off button. */
(() => {
  const SRC = "assets/audio/song.m4a";
  const store = {
    get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };

  const audio = new Audio(SRC);
  audio.loop = true;
  audio.volume = 0.6;
  audio.preload = "auto";

  const btn = document.createElement("button");
  btn.id = "music";
  btn.type = "button";
  btn.setAttribute("aria-label", "Toggle music");
  document.body.appendChild(btn);

  const paint = () => {
    btn.textContent = audio.paused ? "\u266A" : "\u266B";
    btn.classList.toggle("on", !audio.paused);
    btn.title = audio.paused ? "Play music" : "Pause music";
  };
  audio.addEventListener("play", paint);
  audio.addEventListener("pause", paint);

  const saved = parseFloat(store.get("bgm_t") || "0");
  audio.addEventListener("loadedmetadata", () => {
    if (saved > 0 && saved < audio.duration) audio.currentTime = saved;
  });
  setInterval(() => { if (!audio.paused) store.set("bgm_t", audio.currentTime); }, 1000);
  addEventListener("pagehide", () => store.set("bgm_t", audio.currentTime));

  const play = () => audio.play().then(() => store.set("bgm_on", "1")).catch(() => {});
  const pause = () => { audio.pause(); store.set("bgm_on", "0"); };

  btn.addEventListener("click", e => {
    e.stopPropagation();
    audio.paused ? play() : pause();
  });

  /* Auto-start on first interaction (unless she turned it off) */
  if (store.get("bgm_on") !== "0") {
    play();
    const first = () => {
      if (audio.paused && store.get("bgm_on") !== "0") play();
    };
    ["pointerdown", "keydown", "touchstart"].forEach(ev =>
      addEventListener(ev, first, { once: true, passive: true })
    );
  }

  /* Cake page: pause music while the mic listens for the blow */
  const mic = document.getElementById("mic");
  if (mic) mic.addEventListener("click", () => audio.pause());
})();
