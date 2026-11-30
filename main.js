/* Lin — portfolio 2026 */
(() => {
  "use strict";

  // Fill these in to switch on the contact buttons and the Behance card.
  const LINKS = {
    email: "",       // e.g. "hello@example.com"
    linkedin: "",    // e.g. "https://www.linkedin.com/in/your-handle/"
    behance: "",     // e.g. "https://www.behance.net/your-handle"
    instagram: "",   // e.g. "https://www.instagram.com/your-handle/"
    resume: "",      // e.g. a Dropbox or Google Drive link to your résumé PDF
  };

  const $ = (s, r = document) => r.querySelector(s);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rand = (a = 1) => Math.random() * a;

  /* ---------- Links ---------- */
  const setLink = (id, url) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (url) { el.href = url; if (url.startsWith("http")) { el.target = "_blank"; el.rel = "noopener"; } }
    else { el.removeAttribute("target"); el.title = "Link coming soon"; }
  };
  setLink("mailLink", LINKS.email && "mailto:" + LINKS.email);
  setLink("linkedinLink", LINKS.linkedin);
  setLink("behanceLink", LINKS.behance);
  setLink("instagramLink", LINKS.instagram);
  setLink("navLinkedin", LINKS.linkedin);
  setLink("navBehance", LINKS.behance);
  setLink("navInstagram", LINKS.instagram);
  setLink("navResume", LINKS.resume);
  if (LINKS.behance) { const c = $("#behanceCard"); c.href = LINKS.behance; c.target = "_blank"; c.rel = "noopener"; }

  /* ---------- Simplex noise (3D) ---------- */
  const noise3 = (() => {
    const g = [[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]];
    const p = new Uint8Array(512); const base = [...Array(256).keys()];
    for (let i = 255; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [base[i], base[j]] = [base[j], base[i]]; }
    for (let i = 0; i < 512; i++) p[i] = base[i & 255];
    const F3 = 1 / 3, G3 = 1 / 6;
    return (x, y, z) => {
      const s = (x + y + z) * F3, i = Math.floor(x + s), j = Math.floor(y + s), k = Math.floor(z + s);
      const t = (i + j + k) * G3, x0 = x - i + t, y0 = y - j + t, z0 = z - k + t;
      let i1, j1, k1, i2, j2, k2;
      if (x0 >= y0) { if (y0 >= z0) [i1,j1,k1,i2,j2,k2] = [1,0,0,1,1,0]; else if (x0 >= z0) [i1,j1,k1,i2,j2,k2] = [1,0,0,1,0,1]; else [i1,j1,k1,i2,j2,k2] = [0,0,1,1,0,1]; }
      else { if (y0 < z0) [i1,j1,k1,i2,j2,k2] = [0,0,1,0,1,1]; else if (x0 < z0) [i1,j1,k1,i2,j2,k2] = [0,1,0,0,1,1]; else [i1,j1,k1,i2,j2,k2] = [0,1,0,1,1,0]; }
      const c = [[x0, y0, z0, 0, 0, 0], [x0 - i1 + G3, y0 - j1 + G3, z0 - k1 + G3, i1, j1, k1],
        [x0 - i2 + 2 * G3, y0 - j2 + 2 * G3, z0 - k2 + 2 * G3, i2, j2, k2], [x0 - 1 + .5, y0 - 1 + .5, z0 - 1 + .5, 1, 1, 1]];
      let n = 0;
      for (const [a, b, d, oi, oj, ok] of c) {
        let tt = .6 - a * a - b * b - d * d;
        if (tt > 0) { const gi = g[p[(i + oi & 255) + p[(j + oj & 255) + p[k + ok & 255]]] % 12]; tt *= tt; n += tt * tt * (gi[0] * a + gi[1] * b + gi[2] * d); }
      }
      return 32 * n;
    };
  })();

  /* ---------- Hero dithering ---------- */
  (() => {
    const cv = $("#dither"), hero = $(".hero"), ctx = cv.getContext("2d");
    let cols, rows, cell, cellH, W, H, base = 0.42, thr = [], visible = true, last = 0;
    const size = () => {
      const r = hero.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = r.width * dpr; cv.height = r.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.max(8, Math.round(r.width / 64)); cell = r.width / cols;
      // whole rows only: a leftover sliver row would show as a thin line along the bottom
      W = r.width; H = r.height; rows = Math.max(1, Math.round(H / cell)); cellH = H / rows;
      base = r.width < 700 ? 0.52 : 0.42;
      thr = Array.from({ length: cols * rows }, () => rand());
      draw(performance.now());
    };
    const draw = (now) => {
      const t = now / 1000 * 0.08;
      ctx.fillStyle = "#2B2A63";
      ctx.fillRect(0, 0, W + 1, H + 1);
      ctx.fillStyle = "#B4492E"; // exactly --brick, the page behind
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const v = (noise3(x * 0.16, y * 0.16, t) + 1) / 2;
        if (v > base + thr[y * cols + x] * 0.36) ctx.fillRect(Math.floor(x * cell), Math.floor(y * cellH), Math.ceil(cell) + 1, Math.ceil(cellH) + 1);
      }
    };
    const loop = (now) => {
      if (visible && now - last > 90) { draw(now); last = now; }
      requestAnimationFrame(loop);
    };
    hero.classList.add("painted");
    new ResizeObserver(size).observe(hero);
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(hero);
    if (!reduced) requestAnimationFrame(loop);
  })();

  /* ---------- Intro: star → cylinder → sphere → cube logo, as decrypting glyphs ---------- */
  (() => {
    const intro = $("#intro"), cv = $("#introCanvas"), ctx = cv.getContext("2d");
    const logoImg = $("#introLogo"), heroLogo = $("#logo");
    const body = document.body;
    let finished = false, raf;

    const finish = (instant) => {
      if (finished) return; finished = true;
      cancelAnimationFrame(raf);
      body.classList.remove("intro-on");
      if (instant) { heroLogo.classList.add("landed"); intro.classList.add("gone"); return; }
      intro.classList.add("done");
      setTimeout(() => intro.classList.add("gone"), 1100);
    };
    const skip = () => { logoImg.style.opacity = 0; heroLogo.classList.add("landed"); finish(false); };
    $("#introSkip").addEventListener("click", skip);
    addEventListener("keydown", (e) => { if (!finished && e.key === "Escape") skip(); });

    if (reduced || location.hash) { finish(true); return; }

    const RAMP = " .:-=+*xX#%@";
    const SCRAMBLE = "01<>/\\{}[]#$%&*+=?§¤ΔΣλ";
    const CREAM = "#F3EFE0", SAFFRON = "#E6AE45", BRICK = "#D0603F";
    let W, H, dpr, f, cw, ch, cols, rows, S, box, delays = [], logoMask = null;

    // Shapes take u,v in [-1, 1] and return brightness 0..1 (0 = empty)
    const star = (u, v, t) => {
      const a = t * 0.5, x = u * Math.cos(a) - v * Math.sin(a), y = u * Math.sin(a) + v * Math.cos(a);
      const r = Math.hypot(x, y), th = Math.atan2(y, x) + Math.PI / 2;
      const k = ((th / (2 * Math.PI)) * 5 % 1 + 1) % 1, tri = Math.abs(k - 0.5) * 2;
      const edge = 0.4 + 0.55 * tri;
      return r < edge ? 0.35 + 0.65 * (1 - r / edge) : 0;
    };
    const cylinder = (u, v, t) => {
      const w = 0.52, h = 0.62, ry = 0.17, spin = t * 1.8;
      const inTop = (u / w) ** 2 + ((v + h) / ry) ** 2 < 1;
      if (inTop) return 0.55 + 0.35 * (1 - Math.hypot(u / w, (v + h) / ry));
      const inBody = Math.abs(u) < w && (Math.abs(v) < h || (u / w) ** 2 + ((v - h) / ry) ** 2 < 1) && v > -h;
      if (!inBody) return 0;
      const th = Math.asin(Math.max(-1, Math.min(1, u / w)));
      const lam = Math.max(0, Math.cos(th + 0.5));
      const stripe = Math.cos((th + spin) * 5) > 0.55 ? 0.22 : 0;
      return 0.12 + 0.6 * lam + stripe;
    };
    const sphere = (u, v, t) => {
      const R = 0.8, d2 = (u * u + v * v) / (R * R);
      if (d2 >= 1) return 0;
      const x = u / R, y = v / R, z = Math.sqrt(1 - d2);
      const lam = Math.max(0, -0.5 * x - 0.55 * y + 0.67 * z);
      const lon = Math.atan2(x, z) + t * 1.5, lat = Math.asin(y);
      const grid = Math.abs(Math.sin(lon * 3)) < 0.14 || Math.abs(Math.sin(lat * 4)) < 0.1 ? 0.25 : 0;
      return 0.1 + 0.72 * lam + grid;
    };
    const cube = (u, v, t, c, r) => {
      if (!logoMask) return 0;
      const a = logoMask[r * cols + c];
      return a > 0.4 ? 0.62 + 0.3 * a * (0.5 + 0.5 * Math.sin(c * 0.4 + r * 0.3 + t * 3)) : 0;
    };
    const SHAPES = [star, cylinder, sphere, cube];
    const AT = [0.3, 1.35, 2.35, 3.35], RESOLVE = 4.35, SCR = 0.24;

    const layout = () => {
      dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      f = Math.max(10, Math.min(16, Math.min(W, H) / 46)); cw = f * 0.62; ch = f * 1.08;
      cols = Math.ceil(W / cw); rows = Math.ceil(H / ch);
      S = Math.min(W * 0.62, H * 0.5, 460);
      const bw = S * 1.06, bh = bw * 605 / 830;
      box = { x: (W - bw) / 2, y: (H - bh) / 2, w: bw, h: bh };
      Object.assign(logoImg.style, { width: bw + "px", height: bh + "px", transform: `translate(${box.x}px, ${box.y}px)` });
      delays = Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols; return 0.32 * (c / cols) + rand(0.26);
      });
      buildMask();
    };
    const buildMask = () => {
      const img = new Image();
      img.onload = () => {
        const oc = document.createElement("canvas"); oc.width = cols; oc.height = rows;
        const o = oc.getContext("2d");
        // draw the logo where its crisp twin will sit, at one pixel per glyph cell
        o.drawImage(img, box.x / cw, box.y / ch, box.w / cw, box.h / ch);
        const d = o.getImageData(0, 0, cols, rows).data;
        logoMask = new Float32Array(cols * rows);
        for (let i = 0; i < cols * rows; i++) logoMask[i] = d[i * 4 + 3] / 255;
      };
      img.src = logoImg.src;
    };

    const glyph = (b) => RAMP[Math.min(RAMP.length - 1, Math.max(1, Math.round(b * (RAMP.length - 1))))];
    let start = null;

    const frame = (now) => {
      if (start === null) start = now;
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, W, H);
      ctx.font = `700 ${f}px "JetBrains Mono", ui-monospace, Menlo, monospace`;
      ctx.textBaseline = "top";
      const cx = W / 2, cy = H / 2, half = S / 2;
      const fade = t > RESOLVE ? Math.max(0, 1 - (t - RESOLVE) / 0.45) : 1;
      ctx.globalAlpha = fade;

      for (let r = 0; r < rows; r++) {
        const v = (r * ch + ch / 2 - cy) / half;
        if (Math.abs(v) > 1.25) continue;
        for (let c = 0; c < cols; c++) {
          const u = (c * cw + cw / 2 - cx) / half;
          if (Math.abs(u) > 1.4) continue;
          const i = r * cols + c, d = delays[i];
          let k = -1;
          for (let s = 0; s < 4; s++) if (t >= AT[s] + d) k = s;
          if (k < 0) continue;
          const local = t - AT[k] - d;
          const cur = SHAPES[k](u, v, t, c, r);
          let ch_, col = CREAM;
          if (local < SCR) {
            const prev = k > 0 ? SHAPES[k - 1](u, v, t, c, r) : 0;
            if (cur <= 0 && prev <= 0) continue;
            ch_ = SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0];
            col = Math.random() < 0.7 ? SAFFRON : BRICK;
          } else {
            if (cur <= 0) continue;
            if (Math.random() < 0.012) { ch_ = SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0]; col = SAFFRON; }
            else ch_ = glyph(cur);
          }
          ctx.fillStyle = col;
          ctx.fillText(ch_, c * cw, r * ch);
        }
      }
      ctx.globalAlpha = 1;

      if (t > RESOLVE) logoImg.style.opacity = Math.min(1, (t - RESOLVE) / 0.35);
      if (t > RESOLVE + 0.75) { fly(); return; }
      raf = requestAnimationFrame(frame);
    };

    const fly = () => {
      const target = heroLogo.getBoundingClientRect();
      document.body.appendChild(logoImg); // leave the clipped overlay so the wipe doesn't cut it
      logoImg.style.zIndex = 101;
      const sx = target.width / box.w;
      logoImg.style.transition = "transform 1s cubic-bezier(.16,1,.3,1)";
      requestAnimationFrame(() => {
        logoImg.style.transform = `translate(${target.left}px, ${target.top + (target.height - box.h * sx) / 2}px) scale(${sx})`;
      });
      finish(false);
      setTimeout(() => { logoImg.style.transition = "opacity .25s"; logoImg.style.opacity = 0; heroLogo.classList.add("landed"); }, 1050);
      setTimeout(() => logoImg.remove(), 1400);
    };

    layout();
    addEventListener("resize", () => { if (!finished) layout(); });
    (document.fonts ? document.fonts.load('700 14px "JetBrains Mono"') : Promise.resolve()).finally(() => (raf = requestAnimationFrame(frame)));
  })();

  /* ---------- Menu ---------- */
  (() => {
    const btn = $("#menuBtn"), nav = $("#nav"), close = $("#navClose");
    let timer;
    const set = (open) => {
      clearTimeout(timer);
      btn.setAttribute("aria-expanded", open);
      document.documentElement.classList.toggle("menu-open", open);
      if (open) { nav.hidden = false; requestAnimationFrame(() => nav.classList.add("open")); close.focus(); }
      else { nav.classList.remove("open"); timer = setTimeout(() => (nav.hidden = true), reduced ? 0 : 560); btn.focus({ preventScroll: true }); }
    };
    btn.addEventListener("click", () => set(true));
    close.addEventListener("click", () => set(false));
    nav.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
    addEventListener("keydown", (e) => {
      if (nav.hidden) return;
      if (e.key === "Escape") set(false);
      if (e.key === "Tab") { // keep focus inside the open menu
        const f = [...nav.querySelectorAll("button, a")], first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  })();

  /* ---------- Sticky hero: the page holds while the pieces drop into place ----------
     Scroll position drives everything, so scrolling back up lifts the pieces out again.
     Off on phones (they get the pill drop below), when motion is reduced, or when the stage doesn't fit the screen. */
  (() => {
    const pin = $("#heroPin"), hero = $(".hero"), cue = $("#heroCue");
    if (reduced || !pin) return;
    const phone = matchMedia("(max-width: 680px)");
    const words = [...pin.querySelectorAll(".hero-title .w")];
    const oval = $(".hero-oval"), pills = [...pin.querySelectorAll("#practices li")];

    // [element, start, length] on a 0..1 timeline of the pinned scroll
    const pieces = [
      ...words.map((el, i) => ({ el, a: 0.02 + i * 0.055, len: 0.2 })),
      { el: oval, a: 0.3, len: 0.24 },
      ...pills.map((el, i) => ({ el, a: 0.48 + i * 0.075, len: 0.2 })),
    ];
    pieces.forEach((p, i) => { p.spin = (i % 2 ? 1 : -1) * (8 + rand(14)); p.el.classList.add("drop"); });
    const clamp = (v) => Math.min(1, Math.max(0, v));
    // a dropped toy: falls, lands, hops twice
    const bounce = (t) => {
      const n = 7.5625, d = 2.75;
      if (t < 1 / d) return n * t * t;
      if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
      if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
      return n * (t -= 2.625 / d) * t + 0.984375;
    };

    let live = false, ticking = false;
    const reset = () => pieces.forEach(({ el }) => { el.style.transform = ""; el.style.opacity = ""; });
    const update = () => {
      ticking = false;
      if (!live) return;
      const r = pin.getBoundingClientRect(), run = pin.offsetHeight - innerHeight;
      const p = clamp(-r.top / run);
      const fall = innerHeight * 0.95;
      for (const pc of pieces) {
        const t = clamp((p - pc.a) / pc.len);
        if (t >= 1) { pc.el.style.transform = ""; pc.el.style.opacity = ""; continue; } // landed: hand back to CSS hover
        const e = bounce(t);
        pc.el.style.opacity = t > 0 ? 1 : 0;
        pc.el.style.transform = `translateY(${(-(1 - e) * fall).toFixed(1)}px) rotate(${((1 - e) * pc.spin).toFixed(2)}deg)`;
      }
      cue.style.opacity = clamp(1 - p * 6);
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };

    // Pin only when the stage holds its content without clipping
    const decide = () => {
      pin.classList.add("live"); reset();
      const hb = hero.getBoundingClientRect(), tb = $("#heroTitle").getBoundingClientRect();
      const lb = $("#logo").getBoundingClientRect(), ob = oval.getBoundingClientRect();
      const fits = !phone.matches && innerHeight >= 560 && ob.bottom <= hb.bottom - 8 && tb.top >= (innerWidth <= 680 ? lb.bottom + 4 : hb.top + 8);
      live = fits;
      if (!fits) { pin.classList.remove("live"); reset(); return; }
      // the cue waits in the empty band where the pills will land
      const pr = $("#practices");
      cue.style.top = (pr.offsetTop + pr.offsetHeight / 2 - cue.offsetHeight / 2) + "px";
      update();
    };
    decide();
    addEventListener("scroll", onScroll, { passive: true });
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(decide, 150); });
    if (document.fonts) document.fonts.ready.then(decide);
  })();

  /* ---------- Phones: practices fall in on first scroll ---------- */
  (() => {
    const pills = [...document.querySelectorAll("#practices li")];
    if (reduced || !matchMedia("(max-width: 680px)").matches) return;
    document.documentElement.classList.add("pills-waiting");
    let done = false;
    const drop = () => {
      if (done) return; done = true;
      removeEventListener("scroll", onScroll);
      pills.forEach((el, i) => {
        const spin = (i % 2 ? 1 : -1) * (14 + rand(16));
        el.animate([
          { transform: `translateY(-110vh) rotate(${spin}deg)`, opacity: 1, easing: "cubic-bezier(.55,0,.85,.36)" },
          { transform: "translateY(0) rotate(0deg)", opacity: 1, offset: 0.62, easing: "cubic-bezier(.2,.7,.3,1)" },
          { transform: `translateY(-${26 + rand(14)}px) rotate(${-spin * 0.15}deg)`, opacity: 1, offset: 0.8, easing: "cubic-bezier(.6,0,.9,.5)" },
          { transform: "translateY(0) rotate(0deg)", opacity: 1, offset: 0.92 },
          { transform: "translateY(-4px) rotate(0deg)", opacity: 1, offset: 0.96 },
          { transform: "none", opacity: 1 },
        ], { duration: 1100, delay: i * 110 + rand(60), fill: "backwards" });
      });
      document.documentElement.classList.remove("pills-waiting");
    };
    const onScroll = () => { if (scrollY > 8) drop(); };
    addEventListener("scroll", onScroll, { passive: true });
    // widening past the phone breakpoint must not leave the pills hidden
    matchMedia("(max-width: 680px)").addEventListener("change", drop, { once: true });
    if (scrollY > 8 || location.hash) drop();
  })();

  /* ---------- Side quests shuffle ---------- */
  (() => {
    const wall = $("#wall"), btn = $("#shuffle");
    btn.addEventListener("click", () => {
      const items = [...wall.children];
      const first = new Map(items.map((el) => [el, el.getBoundingClientRect()]));
      const order = items.slice();
      for (let i = order.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
      if (order.every((el, i) => el === items[i])) order.push(order.shift());
      order.forEach((el) => { wall.appendChild(el); el.style.setProperty("--r", (rand(16) - 8).toFixed(1) + "deg"); });
      if (reduced) return;
      order.forEach((el) => {
        const a = first.get(el), b = el.getBoundingClientRect();
        el.animate([{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: "none" }],
          { duration: 700, easing: "cubic-bezier(.16,1,.3,1)" });
      });
    });
  })();

  /* ---------- Music ---------- */
  (() => {
    const TRACKS = [
      { title: "These Days", artist: "Nico", cover: "img/cover-1-these-days.webp", src: "music/01-these-days.m4a" },
      { title: "When I’m Thinking About You", artist: "The Sundays", cover: "img/cover-2-sundays.webp", src: "music/02-when-im-thinking-about-you.m4a" },
      { title: "Yone Par", artist: "Maung Maung Zaw Latt", cover: "img/cover-3-yone-par.webp", src: "music/03-yone-par.m4a" },
      { title: "Townie", artist: "Mitski", cover: "img/cover-4-townie.webp", src: "music/04-townie.m4a" },
      { title: "Know Who You Are at Every Age", artist: "Cocteau Twins", cover: "img/cover-5-cocteau.webp", src: "music/05-know-who-you-are-at-every-age.m4a" },
    ];
    const CLIP = 20;
    const audio = $("#audio"), music = $("#music"), stage = $("#stage"), disc = $("#disc");
    const title = $("#trackTitle"), artist = $("#trackArtist"), state = $("#nowState");
    const playBtn = $("#playBtn"), seek = $("#seek"), tNow = $("#tNow"), spot = $("#spotifyBtn");
    const fans = [...stage.querySelectorAll(".fan")];
    let idx = 0, playing = false;

    const fmt = (s) => "0:" + String(Math.floor(s)).padStart(2, "0");
    const others = () => TRACKS.map((t, i) => i).filter((i) => i !== idx);

    const render = () => {
      const t = TRACKS[idx];
      title.textContent = t.title; artist.textContent = t.artist;
      spot.href = "https://open.spotify.com/search/" + encodeURIComponent(t.title.replace("’", "'") + " " + t.artist);
      spot.setAttribute("aria-label", `Add ${t.title} to Spotify`);
      disc.setAttribute("aria-label", `${t.title} by ${t.artist}. Play or pause`);
      others().forEach((ti, n) => {
        fans[n].src = TRACKS[ti].cover; fans[n].dataset.track = ti;
        fans[n].alt = `${TRACKS[ti].title} by ${TRACKS[ti].artist}. Play or pause`;
      });
    };
    const swapDisc = () => {
      const url = `url(${TRACKS[idx].cover})`;
      if (reduced) { disc.style.backgroundImage = url; return; }
      disc.animate([{ scale: 1, opacity: 1 }, { scale: 0.86, opacity: 0.3 }, { scale: 1, opacity: 1 }], { duration: 420, easing: "ease-in-out" });
      setTimeout(() => (disc.style.backgroundImage = url), 210);
    };
    const setPlaying = (on) => {
      playing = on;
      stage.classList.toggle("on", on); music.classList.toggle("playing", on);
      playBtn.textContent = on ? "Pause" : "Play"; playBtn.setAttribute("aria-pressed", on);
      state.textContent = on ? "Now Playing" : (audio.currentTime > 0 ? "Paused" : "Now Playing");
    };
    const load = (i, autoplay) => {
      idx = (i + TRACKS.length) % TRACKS.length;
      audio.src = TRACKS[idx].src; audio.currentTime = 0;
      seek.value = 0; seek.style.setProperty("--p", "0%"); tNow.textContent = "0:00";
      render(); swapDisc();
      if (autoplay) play(); else setPlaying(false);
    };
    const play = () => {
      if (!audio.src) audio.src = TRACKS[idx].src;
      audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    };
    const pause = () => { audio.pause(); setPlaying(false); };

    playBtn.addEventListener("click", () => (playing ? pause() : play()));
    $("#skipBtn").addEventListener("click", () => load(idx + 1, true));
    $("#prevBtn").addEventListener("click", () => {
      if (audio.currentTime > 2) { audio.currentTime = 0; if (!playing) play(); }
      else load(idx - 1, true);
    });
    // Any cover (the spinning disc or the fanned sleeves) pauses / resumes
    [disc, ...fans].forEach((el) => {
      el.tabIndex = 0; el.setAttribute("role", "button"); el.style.cursor = "pointer";
      const go = () => (playing ? pause() : play());
      el.addEventListener("click", go);
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
    audio.addEventListener("timeupdate", () => {
      const c = Math.min(audio.currentTime, CLIP);
      seek.value = c; seek.style.setProperty("--p", (c / CLIP) * 100 + "%"); tNow.textContent = fmt(c);
      if (audio.currentTime >= CLIP) load(idx + 1, true);
    });
    audio.addEventListener("ended", () => load(idx + 1, true));
    seek.addEventListener("input", () => {
      if (!audio.src) audio.src = TRACKS[idx].src;
      audio.currentTime = +seek.value; seek.style.setProperty("--p", (seek.value / CLIP) * 100 + "%"); tNow.textContent = fmt(+seek.value);
    });
    addEventListener("keydown", (e) => {
      if (e.code !== "Space" || e.target.closest("input, button, a, textarea, [role=button]")) return;
      const r = music.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) { e.preventDefault(); playing ? pause() : play(); }
    });
    render();
  })();
})();
