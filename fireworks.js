(() => {
  const sky = document.getElementById("sky");
  const g = sky.getContext("2d");
  const counter = document.getElementById("count");
  let W, H, rockets = [], bits = [], launched = 0;
  const rnd = (a, b) => a + Math.random() * (b - a);

  function resize() { W = sky.width = innerWidth; H = sky.height = innerHeight; }
  addEventListener("resize", resize);
  resize();

  /* A rocket flies from the bottom to the tapped point, then bursts */
  function launch(x, y) {
    rockets.push({ sx: x + rnd(-40, 40), sy: H, tx: x, ty: y, t: 0, hue: rnd(0, 360) });
    counter.textContent = ++launched;
  }

  function spark(x, y, hue, vx, vy, decay, size = 2, grav = 0.04) {
    bits.push({ x, y, vx, vy, life: 1, decay, hue, size, grav });
  }

  function explode(x, y, hue) {
    const type = ["sphere", "ring", "heart", "willow", "double"][Math.floor(rnd(0, 5))];
    for (let i = 0; i < 110; i++) {
      const a = rnd(0, 6.283), s = rnd(1, 6.5), t = (i / 100) * 6.283;
      if (type === "sphere") spark(x, y, hue + rnd(-20, 20), Math.cos(a) * s, Math.sin(a) * s, rnd(0.01, 0.02));
      if (type === "willow") spark(x, y, 45, Math.cos(a) * s * 0.7, Math.sin(a) * s * 0.7, 0.006, 1.8, 0.06);
      if (type === "double") spark(x, y, i % 2 ? hue : hue + 140, Math.cos(a) * (i % 2 ? 3 : 6), Math.sin(a) * (i % 2 ? 3 : 6), 0.015);
      if (type === "ring" && i < 80) spark(x, y, hue, Math.cos(i / 80 * 6.283) * 5, Math.sin(i / 80 * 6.283) * 5, 0.015);
      if (type === "heart" && i < 100) {
        spark(x, y, 340,
          16 * Math.pow(Math.sin(t), 3) * 0.32,
          -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.32,
          0.012, 2.4, 0.02);
      }
    }
  }

  function frame() {
    // fade old frames so the sparks leave glowing trails
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = "rgba(0,0,0,0.22)";
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "lighter";

    rockets = rockets.filter(r => {
      r.t += 0.035;
      const e = 1 - Math.pow(1 - r.t, 3);
      const x = r.sx + (r.tx - r.sx) * e, y = r.sy + (r.ty - r.sy) * e;
      spark(x, y, 40, rnd(-0.3, 0.3), rnd(0.5, 1.5), 0.06, 1.6, 0);
      g.fillStyle = "#fff";
      g.beginPath(); g.arc(x, y, 2.4, 0, 6.283); g.fill();
      if (r.t >= 1) { explode(r.tx, r.ty, r.hue); return false; }
      return true;
    });

    bits = bits.filter(b => {
      b.vx *= 0.985; b.vy = b.vy * 0.985 + b.grav;
      b.x += b.vx; b.y += b.vy; b.life -= b.decay;
      g.globalAlpha = Math.max(b.life, 0);
      g.fillStyle = `hsl(${b.hue}, 100%, 65%)`;
      g.beginPath(); g.arc(b.x, b.y, b.size, 0, 6.283); g.fill();
      return b.life > 0;
    });
    g.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  frame();

  sky.addEventListener("pointerdown", e => launch(e.clientX, e.clientY));
  document.getElementById("finale").addEventListener("click", () => {
    for (let i = 0; i < 12; i++) setTimeout(() => launch(rnd(W * 0.1, W * 0.9), rnd(H * 0.12, H * 0.55)), i * 280);
  });
  setTimeout(() => launch(W / 2, H * 0.35), 700);  // demo firework on arrival
})();
