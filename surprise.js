(() => {
  const canvas = document.getElementById("heartCanvas");
  const g = canvas.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  let W, H, dots = [], raf;
  const t0 = performance.now();

  /* Build the heart out of glowing dots along the classic heart curve */
  function build() {
    const r = canvas.getBoundingClientRect(), d = devicePixelRatio || 1;
    canvas.width = r.width * d; canvas.height = r.height * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    W = r.width; H = r.height;
    const s = Math.min((W * 0.44) / 32, (H * 0.86) / 29), n = 260;
    dots = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * 6.283, j = rnd(-3, 3);
      dots.push({
        i: i / n, ph: rnd(0, 6.283), r: rnd(1.2, 3.4), gold: Math.random() < 0.35,
        x: W / 2 + 16 * Math.pow(Math.sin(t), 3) * s + j,
        y: H / 2 + 2.5 * s - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s + j
      });
    }
    for (let i = 0; i < 50; i++) {   // loose stars around the heart
      dots.push({ i: 1, ph: rnd(0, 6.283), r: rnd(0.8, 1.8), gold: Math.random() < 0.5, x: rnd(0, W), y: rnd(0, H) });
    }
  }

  function draw(now) {
    const t = (now - t0) / 1000;
    const reveal = calm ? 1 : Math.min(1, t / 2.8);              // the heart draws itself
    const beat = calm ? 1 : 1 + 0.025 * Math.sin(t * 2.2);       // gentle heartbeat
    g.clearRect(0, 0, W, H);
    dots.forEach(p => {
      if (p.i > reveal) return;
      g.globalAlpha = 0.55 + 0.45 * Math.sin(t * 2 + p.ph);
      g.fillStyle = p.gold ? "#ffc66d" : "#ffb7c5";
      g.shadowColor = g.fillStyle;
      g.shadowBlur = 10;
      g.beginPath();
      g.arc(W / 2 + (p.x - W / 2) * beat, H / 2 + (p.y - H / 2) * beat, p.r, 0, 6.283);
      g.fill();
    });
    g.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  }

  addEventListener("resize", build);
  addEventListener("pagehide", () => cancelAnimationFrame(raf));
  build();
  raf = requestAnimationFrame(draw);

  /* Unlock button: fireworks, confetti and the final message */
  const btn = document.getElementById("secretBtn");
  btn.addEventListener("click", () => {
    btn.hidden = true;
    document.getElementById("secret").classList.add("show");
    FX.confetti();
    FX.fireworks(true);
    for (let i = 0; i < 6; i++) setTimeout(() => FX.burst(rnd(innerWidth * 0.1, innerWidth * 0.9), rnd(80, innerHeight * 0.5)), i * 250);
  });
})();
