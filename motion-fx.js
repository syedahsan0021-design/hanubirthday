(() => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = document.querySelectorAll(".reveal");

  // Safety: if Motion is missing or motion is reduced, just show everything
  if (!window.Motion || calm) {
    reveals.forEach(el => (el.style.opacity = 1));
    return;
  }

  const { animate, stagger, inView, scroll } = Motion;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ease = [0.16, 1, 0.3, 1];
  const all = sel => [...document.querySelectorAll(sel)];

  /* ----- 1. Entrance sequence ----- */
  const badge = all(".badge");
  if (badge.length) animate(badge, { opacity: [0, 1], y: [-14, 0] }, { duration: 0.8 });

  const title = document.querySelector(".title, .gf");
  if (title) animate(title, { opacity: [0, 1], letterSpacing: ["0.12em", "-0.02em"] }, { duration: 1.8, delay: 0.2, ease });

  const name = document.querySelector(".name");
  if (name) {
    name.innerHTML = [...name.textContent].map(c => `<span class="ch">${c === " " ? "&nbsp;" : c}</span>`).join("");
    animate(all(".name .ch"), { opacity: [0, 1], y: [30, 0], rotate: [8, 0] },
      { duration: 0.9, ease, delay: stagger(0.05, { startDelay: 0.8 }) });
  }

  const rest = all(".lead, .row .btn, #secretBtn, #stage, .stagebox, .lockcard");
  if (rest.length) animate(rest, { opacity: [0, 1], y: [24, 0] }, { duration: 0.9, ease, delay: stagger(0.12, { startDelay: 0.5 }) });

  /* ----- 2. Scroll reveals (story timeline) ----- */
  reveals.forEach(el => {
    inView(el, () => {
      animate(el, { opacity: [0, 1], y: [50, 0], scale: [0.96, 1] }, { duration: 0.9, ease });
    }, { amount: 0.25 });
  });

  /* ----- 3. Scroll progress bar ----- */
  const bar = document.createElement("div");
  bar.id = "progress";
  document.body.appendChild(bar);
  scroll(animate(bar, { scaleX: [0, 1] }, { ease: "linear" }));

  /* ----- 4. Magnetic, springy buttons ----- */
  const spring = { type: "spring", stiffness: 260, damping: 16 };
  all(".btn").forEach(b => {
    b.addEventListener("pointermove", e => {
      const r = b.getBoundingClientRect();
      animate(b, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, scale: 1.05 }, spring);
    });
    b.addEventListener("pointerleave", () => animate(b, { x: 0, y: 0, scale: 1 }, spring));
    b.addEventListener("pointerdown", () => animate(b, { scale: 0.94 }, { duration: 0.12 }));
    b.addEventListener("pointerup", () => animate(b, { scale: 1.05 }, spring));
  });

  /* ----- 5. Rising lanterns (the signature of this theme) ----- */
  for (let i = 0; i < 7; i++) {
    const wrap = document.createElement("div");
    wrap.className = "lw";
    wrap.style.left = rnd(3, 94) + "vw";
    const lamp = document.createElement("div");
    lamp.className = "lantern";
    lamp.style.setProperty("--w", rnd(18, 38) + "px");
    lamp.style.filter = `blur(${rnd(0, 2)}px)`;
    wrap.appendChild(lamp);
    document.body.appendChild(wrap);
    animate(wrap, { y: ["105vh", "-30vh"] }, { duration: rnd(22, 38), delay: rnd(0, 14), repeat: Infinity, ease: "linear" });
    animate(lamp, { x: [0, 24, -24, 0] }, { duration: rnd(6, 10), repeat: Infinity, ease: "easeInOut" });
  }
})();
