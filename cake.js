(() => {
  const box = document.getElementById("stage");
  const hint = document.getElementById("hint");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const M = window.Motion;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const NS = "http://www.w3.org/2000/svg";

  /* ----- Cute kawaii cake (SVG) ----- */
  const candleX = [160, 200, 240];
  const sprinkleCols = ["#ffd166", "#5eead4", "#ff7a6b", "#fff", "#c4b5fd"];
  const sprinkles = Array.from({ length: 16 }, (_, i) => {
    const x = 92 + i * 14.5 + (i % 2) * 3, y = 292 + ((i * 37) % 70);
    return `<rect x="${x}" y="${y}" width="9" height="4" rx="2" fill="${sprinkleCols[i % 5]}" transform="rotate(${(i * 47) % 180} ${x} ${y})"/>`;
  }).join("");

  box.innerHTML = `
  <svg id="cakeSvg" viewBox="0 0 400 440" role="img" aria-label="A cute birthday cake with a smiling face">
    <defs>
      <radialGradient id="halo"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
    </defs>
    <g id="stars"></g>
    <ellipse cx="200" cy="404" rx="150" ry="12" fill="#000" opacity=".3"/>
    <ellipse cx="200" cy="392" rx="170" ry="24" fill="#ffd9a0"/>
    <ellipse cx="200" cy="388" rx="150" ry="17" fill="#fff1d6"/>

    <g id="drop" class="sv"><g id="bob" class="sv">
      <!-- bottom tier -->
      <rect x="70" y="262" width="260" height="125" rx="30" fill="#ffb7c5"/>
      <path d="M70 292 q0-30 30-30 h200 q30 0 30 30 v6 q-14 22-28 0 q-14 26-30 0 q-14 30-30 0 q-14 24-30 0 q-14 28-30 0 q-14 22-30 0 q-14 20-28 0z" fill="#fff6e8"/>
      ${sprinkles}
      <!-- top tier -->
      <rect x="108" y="190" width="184" height="86" rx="26" fill="#fff1e0"/>
      <path d="M108 214 q0-24 26-24 h132 q26 0 26 24 v4 q-12 20-26 0 q-12 24-28 0 q-12 22-28 0 q-12 20-28 0 q-12 18-26 0z" fill="#ff8fab"/>
      <path d="M200 252 c-18-14-24-24-14-32 c6-4 11-1 14 4 c3-5 8-8 14-4 c10 8 4 18-14 32z" fill="#ff5d7a"/>
      <!-- face -->
      <g id="face">
        <g id="eyes" class="sv">
          <ellipse id="eyeL" class="sv" cx="162" cy="326" rx="8" ry="10" fill="#4a2230"/>
          <ellipse id="eyeR" class="sv" cx="238" cy="326" rx="8" ry="10" fill="#4a2230"/>
          <circle cx="165" cy="322" r="3" fill="#fff"/><circle cx="241" cy="322" r="3" fill="#fff"/>
        </g>
        <g id="happyEyes" opacity="0" fill="none" stroke="#4a2230" stroke-width="5" stroke-linecap="round">
          <path d="M152 330 q10-16 20 0"/><path d="M228 330 q10-16 20 0"/>
        </g>
        <ellipse id="cheekL" class="sv" cx="138" cy="344" rx="14" ry="9" fill="#ff6f91" opacity=".55"/>
        <ellipse id="cheekR" class="sv" cx="262" cy="344" rx="14" ry="9" fill="#ff6f91" opacity=".55"/>
        <path id="smile" d="M188 338 q12 14 24 0" fill="none" stroke="#4a2230" stroke-width="4.5" stroke-linecap="round"/>
        <path id="grin" d="M186 336 q14 26 28 0z" fill="#4a2230" opacity="0"/>
      </g>
      <!-- candles -->
      ${candleX.map(x => `
      <g transform="translate(${x} 190)">
        <rect x="-6" y="-46" width="12" height="46" rx="4" fill="#fff"/>
        <path d="M-6 -34 l12 -8 M-6 -20 l12 -8 M-6 -6 l12 -8" stroke="#ff7a8a" stroke-width="4" stroke-linecap="round" opacity=".85"/>
        <circle class="halo sv" cx="0" cy="-64" r="26" fill="url(#halo)"/>
        <g class="flame sv"><path d="M0 -84 C9 -72 11 -62 0 -53 C-11 -62 -9 -72 0 -84z" fill="#ffb02e"/><path d="M0 -72 C4 -66 5 -61 0 -57 C-5 -61 -4 -66 0 -72z" fill="#fff3a8"/></g>
      </g>`).join("")}
    </g></g>
    <g id="puffs"></g>
    <g id="burst"></g>
  </svg>`;

  const $ = s => box.querySelector(s);
  const drop = $("#drop"), bob = $("#bob");
  const flames = [...box.querySelectorAll(".flame")];
  const halos = [...box.querySelectorAll(".halo")];
  const starsG = $("#stars"), puffsG = $("#puffs"), burstG = $("#burst");

  const mk = (tag, attrs, parent) => {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    parent.appendChild(el);
    return el;
  };
  const starPath = "M0 -9 L2.6 -2.6 L9 0 L2.6 2.6 L0 9 L-2.6 2.6 L-9 0 L-2.6 -2.6Z";

  /* twinkly stars around the cake */
  const twinkles = [[40, 90], [350, 70], [70, 200], [340, 190], [200, 30], [30, 330], [372, 320]].map(([x, y], i) => {
    const g = mk("g", { transform: `translate(${x} ${y})` }, starsG);
    return mk("path", { d: starPath, fill: i % 2 ? "#ffb7c5" : "#ffd166", class: "sv" }, g);
  });

  /* ----- Motion: entrance + idle loops ----- */
  let flickers = [], loops = [];
  if (M && !calm) {
    const { animate, stagger, spring } = M;
    animate(drop, { y: [-320, 0], opacity: [0, 1] }, { type: "spring", stiffness: 110, damping: 9 })
      .finished.then(() => {
        animate(drop, { scaleY: [1, 0.9, 1.04, 1], scaleX: [1, 1.06, 0.98, 1] }, { duration: 0.6 });
        loops.push(animate(bob, { y: [0, -9, 0], rotate: [-1.2, 1.2, -1.2] }, { duration: 3.4, repeat: Infinity, ease: "easeInOut" }));
      });

    flames.forEach((f, i) => {
      flickers.push(animate(f, { scaleY: [1, 1.18, 0.92, 1.1, 1], scaleX: [1, 0.9, 1.06, 0.95, 1], rotate: [-3, 4, -2, 3, -3] },
        { duration: rnd(0.7, 1.1), repeat: Infinity, ease: "easeInOut", delay: i * 0.15 }));
    });
    halos.forEach((h, i) => flickers.push(animate(h, { scale: [0.9, 1.15, 0.95], opacity: [0.7, 1, 0.75] }, { duration: 1.2, repeat: Infinity, delay: i * 0.2 })));
    loops.push(animate(twinkles, { scale: [0.4, 1.2, 0.4], rotate: [0, 90] }, { duration: 2.4, repeat: Infinity, delay: stagger(0.3) }));
    loops.push(animate($("#cheekL"), { scale: [1, 1.15, 1] }, { duration: 2, repeat: Infinity }));
    loops.push(animate($("#cheekR"), { scale: [1, 1.15, 1] }, { duration: 2, repeat: Infinity }));

    /* blinking */
    const blink = setInterval(() => animate($("#eyes"), { scaleY: [1, 0.1, 1] }, { duration: 0.22 }), 3200);
    addEventListener("pagehide", () => clearInterval(blink));

    /* tap the cake: giggle */
    const giggles = ["hehe!", "tickles~", "make a wish!", "I'm so happy", "blow me! (the candles)"];
    box.addEventListener("pointerdown", e => {
      if (out) return;
      animate(drop, { rotate: [0, -5, 5, -3, 0], scaleY: [1, 0.92, 1.06, 1] }, { duration: 0.6 });
      hint.textContent = giggles[(Math.random() * giggles.length) | 0];
    });
  }

  /* ----- Blow out ----- */
  let out = false;
  function blow() {
    if (out) return;
    out = true;
    stopMic();
    hint.textContent = "";
    flickers.forEach(a => a.stop());
    if (M && !calm) {
      const { animate, stagger } = M;
      animate(flames, { scale: 0, opacity: 0 }, { duration: 0.35, delay: stagger(0.12) });
      animate(halos, { scale: 0, opacity: 0 }, { duration: 0.4 });
      candleX.forEach((x, i) => {
        for (let k = 0; k < 3; k++) {
          const c = mk("circle", { cx: x, cy: 120, r: 6, fill: "#d9d9e3", opacity: 0 }, puffsG);
          animate(c, { y: [0, -70 - k * 14], x: [0, rnd(-14, 14)], opacity: [0.6, 0], scale: [0.5, 2.2] },
            { duration: 1.6, delay: 0.25 + i * 0.12 + k * 0.2, ease: "easeOut" });
        }
      });
      /* face: happy eyes + open smile, then a happy jump */
      animate($("#eyes"), { opacity: 0 }, { duration: 0.1 });
      animate($("#happyEyes"), { opacity: 1 }, { duration: 0.2, delay: 0.4 });
      animate($("#smile"), { opacity: 0 }, { duration: 0.1, delay: 0.4 });
      animate($("#grin"), { opacity: 1 }, { duration: 0.2, delay: 0.4 });
      animate(drop, { y: [0, -50, 0, -22, 0], scaleY: [1, 1.08, 0.9, 1.04, 1], rotate: [0, -4, 4, 0] }, { duration: 1.1, delay: 0.5 });

      /* colourful sparkle burst */
      const cols = ["#ffd166", "#ff8fab", "#5eead4", "#fff", "#c4b5fd"];
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2, d = rnd(90, 190);
        const g = mk("g", { transform: "translate(200 200)" }, burstG);
        const s = mk("path", { d: starPath, fill: cols[i % 5], class: "sv" }, g);
        animate(s, { x: [0, Math.cos(a) * d], y: [0, Math.sin(a) * d * 0.8], scale: [0.2, rnd(0.8, 1.6), 0], rotate: [0, rnd(-180, 180)], opacity: [1, 1, 0] },
          { duration: rnd(1, 1.6), delay: 0.6, ease: "easeOut" });
      }
    } else {
      flames.forEach(f => (f.style.display = "none"));
      halos.forEach(h => (h.style.display = "none"));
      $("#eyes").style.display = "none";
      $("#happyEyes").setAttribute("opacity", 1);
    }

    setTimeout(() => {
      FX.fireworks(true);
      FX.confetti();
      const wish = document.getElementById("wish");
      wish.classList.add("show");
      if (M && !calm) M.animate(wish, { opacity: [0, 1], y: [40, 0], scale: [0.85, 1] }, { type: "spring", stiffness: 160, damping: 13 });
    }, 1100);
  }
  document.getElementById("blow").addEventListener("click", blow);

  /* ----- Microphone ----- */
  let stream = null, ctx = null;
  function stopMic() {
    if (stream) stream.getTracks().forEach(t => t.stop());
    if (ctx) ctx.close();
    stream = ctx = null;
  }
  async function startMic() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const buf = new Uint8Array(analyser.fftSize);
      let loud = 0;
      hint.textContent = "Listening... blow gently at your microphone!";
      (function listen() {
        if (!stream) return;
        analyser.getByteTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) sum += Math.abs(v - 128);
        loud = sum / buf.length > 12 ? loud + 1 : 0;
        if (loud > 6) return blow();
        requestAnimationFrame(listen);
      })();
    } catch (err) {
      hint.textContent = "Microphone access was not granted. Tap \u201cBlow candles\u201d instead.";
    }
  }
  document.getElementById("mic").addEventListener("click", startMic);
  addEventListener("pagehide", stopMic);
})();
