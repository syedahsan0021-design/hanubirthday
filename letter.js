(() => {
  const scene = document.getElementById("scene");
  const env = document.getElementById("envelope");
  const paper = document.getElementById("paper");
  const tap = document.getElementById("tap");
  const orbit = document.getElementById("orbit");
  const shadow = document.getElementById("eShadow");
  const M = window.Motion;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rnd = (a, b) => a + Math.random() * (b - a);
  let opened = false;

  /* ---------- No Motion / reduced motion: simple fallback ---------- */
  if (!M || calm) {
    const go = () => {
      if (opened) return; opened = true; tap.hidden = true;
      scene.style.display = "none"; paper.classList.add("show", "plain");
      paper.querySelectorAll("p").forEach(p => p.classList.add("in"));
    };
    env.addEventListener("click", go);
    env.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") go(); });
    return;
  }

  const { animate, stagger } = M;
  const flap = env.querySelector(".e-flap"), note = env.querySelector(".e-note"), seal = env.querySelector(".e-seal");
  const spring = { type: "spring", stiffness: 120, damping: 14 };

  /* ---------- 3D orbit of little hearts around the envelope ---------- */
  const glyphs = ["\u2665", "\u2605", "\u273F", "\u2665", "\u2726", "\u2665", "\u273F", "\u2605"];
  glyphs.forEach((g, i) => {
    const h = document.createElement("span");
    h.className = "h3d";
    h.textContent = g;
    const a = (i / glyphs.length) * 360, r = rnd(200, 260);
    h.style.transform = `rotateY(${a}deg) translateZ(${r}px) translateY(${rnd(-130, 110)}px)`;
    orbit.appendChild(h);
  });
  const orbitAnim = animate(orbit, { rotateY: [0, 360] }, { duration: 26, repeat: Infinity, ease: "linear" });

  /* ---------- Entrance: envelope flies in with a 3D spin ---------- */
  animate(env, { opacity: [0, 1], y: [120, 0], rotateX: [70, 18], rotateY: [-90, 0], scale: [0.5, 1] }, { ...spring, stiffness: 90, damping: 13 })
    .finished.then(() => {
      if (opened) return;
      animate(env, { y: [0, -12, 0] }, { duration: 3.2, repeat: Infinity, ease: "easeInOut" });
      animate(shadow, { scaleX: [1, 0.85, 1], opacity: [0.5, 0.3, 0.5] }, { duration: 3.2, repeat: Infinity, ease: "easeInOut" });
      animate(seal, { scale: [1, 1.18, 1] }, { duration: 1.4, repeat: Infinity, ease: "easeInOut" });
    });

  /* ---------- Pointer tilts the envelope in 3D ---------- */
  addEventListener("pointermove", e => {
    if (opened) return;
    animate(env, { rotateY: (e.clientX / innerWidth - 0.5) * 40, rotateX: 18 - (e.clientY / innerHeight - 0.5) * 26 },
      { type: "spring", stiffness: 90, damping: 18 });
  });

  /* ---------- Open sequence ---------- */
  async function open() {
    if (opened) return;
    opened = true;
    tap.hidden = true;
    orbitAnim.speed = 3;
    animate(env, { rotateX: 12, rotateY: 0, scale: 1.08 }, spring);
    animate(seal, { scale: [1, 1.6, 0], opacity: [1, 1, 0], rotate: [0, 20] }, { duration: 0.5 });
    await animate(flap, { rotateX: [0, 180], z: [8, -8] }, { duration: 0.9, delay: 0.35, ease: [0.3, 0.8, 0.3, 1] }).finished;

    await animate(note, { y: [0, -150], z: [2, 14], rotateX: [0, -8] }, { type: "spring", stiffness: 70, damping: 13 }).finished;
    await new Promise(r => setTimeout(r, 350));

    /* the envelope tumbles away, the paper takes over */
    animate(orbit, { opacity: 0 }, { duration: 0.6 });
    await animate(scene, { y: [0, "70vh"], rotateX: [0, 50], scale: [1, 0.6], opacity: [1, 0] }, { duration: 0.9, ease: "easeIn" }).finished;
    scene.style.display = "none";

    paper.classList.add("show", "plain");
    FX.heart(innerWidth / 2, innerHeight * 0.25, Math.min(innerWidth, 700) / 60);
    const folds = [...paper.querySelectorAll(".fold")];
    await animate(folds, { opacity: [0, 1], rotateX: [-100, 0], transformPerspective: 1400, filter: ["brightness(0.6)", "brightness(1)"] },
      { duration: 1.1, delay: stagger(0.55), ease: [0.2, 0.8, 0.3, 1] }).finished;

    animate(paper.querySelectorAll("p, .btn"), { opacity: [0, 1], y: [14, 0], rotateX: [-25, 0] },
      { duration: 0.8, delay: stagger(0.7), ease: [0.16, 1, 0.3, 1] });
  }
  env.addEventListener("click", open);
  env.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") open(); });
})();
