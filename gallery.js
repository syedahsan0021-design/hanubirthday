/* To use your own photos: put them in assets/images/gallery/
   and update the src and caption values below. */
const PHOTOS = [
  { src: "1 .jpeg", cap: "Our first photo 👀✨💖" },
  { src: "2.jpeg", cap: "That beautiful evening 😜💖" },
  { src: "3.jpeg", cap: "Wandering together 💕🤞🌹" },
  { src: "11 (4).jpeg", cap: "Your smile 😍😘" },
  { src: "5.jpeg", cap: "An unforgettable day 🌸" },
  { src: "6.jpeg", cap: "You In Black Filter 😂" },
  { src: "7.jpeg", cap: "A little happiness 🌸😉❤💋💋" },
  { src: "10.jpeg", cap: "Cutiee Pieesh 🎂💋😂" },
  { src: "13.jpeg", cap: "Forever 'til the end 🕊️💍✨" },
  { src: "11 (2).jpeg ", cap: "With Brownie ? 😂" },
  { src: "14.jpeg ", cap: "Hassenaaa 🌷💍❤✨" },
  { src: "11 (3).jpeg", cap: "Pretiness Over Loaded 💍😂🎂💋" },
  { src: "4.jpeg", cap: "Alwayyyyysss Mmminnneee 💍❤😉" }
];

(() => {
  const $ = id => document.getElementById(id);
  const card = $("lockForm"), pin = $("pin"), err = $("err");
  const grid = $("grid"), lb = $("lb"), fig = $("lbFig");
  const M = window.Motion, calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fx = !!M && !calm;
  const spring = { type: "spring", stiffness: 260, damping: 15 };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const TILT = [-4, 3, -2, 5, -5, 2, 4, -3, 1, -3, 4, -2, 3];
  const STICK = ["\u2665", "\u2605", "\u273F", "\u2661", "\u2726"];
  let idx = 0;

  /* ----- Cute lock: bouncing + floating hearts ----- */
  if (fx) {
    M.animate($("lockIcon"), { y: [0, -8, 0], rotate: [-4, 4, -4] }, { duration: 2.4, repeat: Infinity, ease: "easeInOut" });
    for (let i = 0; i < 6; i++) {
      const s = document.createElement("span");
      s.className = "stk"; s.textContent = STICK[i % 5];
      s.style.left = rnd(5, 92) + "vw"; s.style.top = rnd(12, 80) + "vh"; s.style.fontSize = rnd(16, 30) + "px";
      document.body.appendChild(s);
      M.animate(s, { y: [0, -22, 0], rotate: [-12, 12, -12], opacity: [0.35, 0.8, 0.35] }, { duration: rnd(3, 6), repeat: Infinity, ease: "easeInOut", delay: rnd(0, 2) });
    }
  }

  /* ----- Password ----- */
  card.addEventListener("submit", e => {
    e.preventDefault();
    if (pin.value === CONFIG.password) {
      $("lock").classList.add("opened");
      setTimeout(() => {
        $("lock").hidden = true;
        $("gal").hidden = false;
        render();
      }, 900);
    } else {
      err.textContent = "Oops! Wrong password. Try again, cutie.";
      pin.value = "";
      if (fx) M.animate(card, { x: [0, -12, 12, -8, 8, -3, 0] }, { duration: 0.45 });
    }
  });

  /* ----- Polaroid wall ----- */
  function render() {
    grid.innerHTML = PHOTOS.map((p, i) => `
      <figure class="pol" data-i="${i}" style="--r:${TILT[i % TILT.length]}deg">
        <i class="tape"></i>
        <img src="${p.src}" alt="${p.cap}" loading="lazy">
        <figcaption>${p.cap}</figcaption>
        <button class="lk" type="button" aria-label="Love this photo">\u2661</button>
      </figure>`).join("");
    const pols = [...grid.children];
    if (!fx) { pols.forEach(p => (p.style.opacity = 1)); return; }
    M.animate(pols, { opacity: [0, 1], y: [80, 0], scale: [0.6, 1] }, { type: "spring", stiffness: 140, damping: 12, delay: M.stagger(0.09) });
    M.animate("#gal h2, #gal .lead", { opacity: [0, 1], y: [-20, 0] }, { duration: 0.8, delay: M.stagger(0.1) });
    pols.forEach((p, i) => {
      M.animate(p.querySelector(".tape"), { rotate: [-3, 3, -3] }, { duration: 4 + i % 3, repeat: Infinity, ease: "easeInOut" });
      p.addEventListener("pointerenter", () => M.animate(p, { y: -12, scale: 1.07 }, spring));
      p.addEventListener("pointerleave", () => M.animate(p, { y: 0, scale: 1 }, spring));
    });
  }

  function hearts(x, y) {
    if (!fx) return;
    for (let i = 0; i < 9; i++) {
      const h = document.createElement("span");
      h.className = "fh"; h.textContent = STICK[i % 5];
      h.style.left = x + "px"; h.style.top = y + "px"; h.style.fontSize = rnd(14, 26) + "px";
      document.body.appendChild(h);
      M.animate(h, { x: [0, rnd(-70, 70)], y: [0, rnd(-130, -60)], opacity: [1, 0], scale: [0.5, 1.3], rotate: [0, rnd(-40, 40)] },
        { duration: rnd(0.9, 1.4), ease: "easeOut" }).finished.then(() => h.remove());
    }
  }

  grid.addEventListener("click", e => {
    const like = e.target.closest(".lk");
    const pol = e.target.closest(".pol");
    if (like) {
      const on = like.classList.toggle("on");
      like.textContent = on ? "\u2665" : "\u2661";
      if (on) {
        const r = like.getBoundingClientRect();
        hearts(r.left + r.width / 2, r.top);
        if (fx) M.animate(like, { scale: [1, 1.6, 1] }, { duration: 0.4 });
      }
      return;
    }
    if (pol) show(+pol.dataset.i, 0, true);
  });

  /* ----- Lightbox (springy polaroid, swipe to change) ----- */
  function show(i, dir = 0, opening = false) {
    idx = (i + PHOTOS.length) % PHOTOS.length;
    $("lbImg").src = PHOTOS[idx].src;
    $("lbCap").textContent = PHOTOS[idx].cap;
    lb.hidden = false;
    if (!fx) return;
    if (opening) M.animate(lb, { opacity: [0, 1] }, { duration: 0.25 });
    M.animate(fig, { opacity: [0, 1], x: [dir * 90, 0], scale: [opening ? 0.5 : 0.9, 1], rotate: [dir * 8 || -6, TILT[idx % TILT.length] / 2] },
      { type: "spring", stiffness: 200, damping: 16 });
  }
  function close() {
    if (!fx) { lb.hidden = true; return; }
    M.animate(lb, { opacity: [1, 0] }, { duration: 0.2 }).finished.then(() => { lb.hidden = true; });
  }
  $("lbX").onclick = close;
  $("lbP").onclick = () => show(idx - 1, -1);
  $("lbN").onclick = () => show(idx + 1, 1);
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  let sx = null;
  fig.addEventListener("pointerdown", e => (sx = e.clientX));
  addEventListener("pointerup", e => {
    if (sx === null) return;
    const dx = e.clientX - sx; sx = null;
    if (!lb.hidden && Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(idx - 1, -1);
    if (e.key === "ArrowRight") show(idx + 1, 1);
  });
})();
