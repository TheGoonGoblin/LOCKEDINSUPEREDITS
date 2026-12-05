/* Locked In Super Edits: motion layer.
   - skate intro (once per visit; lasts only as long as the page really needs to load)
   - section loaders: every "Part" label loads in with a rider, as fast as its media is cached
   - nav clicks: checker wipe + "Loading the work" while that section's media loads
   - header: rider rides the scroll-progress rail
   Safe to delete: the site works without it. Everything is skipped for reduced-motion users. */
{
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  const header = document.querySelector(".top");
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const store = (k, v) => { try { v === undefined ? 0 : sessionStorage.setItem(k, v); } catch (e) {} };

  /* ---------- how loaded is a chunk of the page? (this is what makes cached visits fast) ---------- */
  function mediaIn(el) {
    return [...el.querySelectorAll("img")].filter((i) => i.offsetParent !== null || i.closest(".pf"));
  }
  function loadedShare(imgs) {
    if (!imgs.length) return 1;
    return imgs.filter((i) => i.complete && i.naturalWidth > 0 || i.dataset.failed).length / imgs.length;
  }
  function watchImgs(imgs) {
    imgs.forEach((i) => {
      if (i.loading === "lazy") i.loading = "eager";
      if (!i.complete) i.addEventListener("error", () => { i.dataset.failed = "1"; }, { once: true });
    });
  }

  /* ================= SKATE INTRO ================= */
  const intro = document.getElementById("intro");
  if (intro && root.classList.contains("intro-on")) {
    window.__introRan = true;
    intro.classList.add("live");
    const pctEl = document.getElementById("intro-pct");
    const tipEl = document.getElementById("intro-tip");
    const tips = ["Waxing the ledge…", "Syncing cuts to the beat…", "Tightening the trucks…", "Checking the fisheye…", "Rendering the reveal…", "Gripping the deck…", "Lining up the drop…"];
    let tipI = 0;
    const tipTimer = setInterval(() => { tipI = (tipI + 1) % tips.length; tipEl.textContent = tips[tipI]; }, 1100);

    // what the first screen needs: rider, logo, textures, frames, the first posters, fonts
    const S = window.SITE || { clips: [] };
    const want = ["img/rig-body.webp", "img/rig-wing-l.webp", "img/rig-wing-r.webp", "img/logo.webp", "img/warm-paper-960x1200.webp",
      "img/portfolio-frame-landscape.png", "img/portfolio-frame-portrait.png", "img/watch-the-reel-badge.png", "img/rider.webp"];
    (S.clips || []).filter((c) => c.poster && c.src && (S.mode !== "public" || c.cleared)).slice(0, 4).forEach((c) => want.push(c.poster));
    let done = 0;
    const total = want.length + 1;
    const tickOne = () => { done++; };
    want.forEach((src) => { const im = new Image(); im.onload = im.onerror = tickOne; im.src = src; });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(tickOne, tickOne);

    let shown = 0, last = performance.now(), finished = false;
    const started = last;
    function frame(now) {
      if (finished) return;
      const dt = Math.min(64, now - last); last = now;
      const real = done / total;
      // the rider can't skate faster than ~1.5s for the whole rail, so a cached visit still reads
      shown = Math.min(real, shown + dt / 1500);
      intro.style.setProperty("--p", shown.toFixed(4));
      pctEl.textContent = Math.round(shown * 100);
      if (shown >= 1 || now - started > 7000) land(false); else requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    async function land(skipped) {
      if (finished) return;
      finished = true;
      clearInterval(tipTimer);
      store("li-intro", "1");
      intro.style.setProperty("--p", 1);
      pctEl.textContent = "100";
      if (!skipped) {
        tipEl.textContent = "Dropping in.";
        intro.classList.add("done");     // ollie off the end of the rail
        await sleep(520);
        intro.classList.add("wiping");   // checker wipe
        await sleep(470);
      }
      root.classList.remove("intro-on"); // page appears under the wipe, first screen animates in
      intro.classList.add("gone");
      await sleep(600);
      intro.classList.remove("live");
      intro.hidden = true;
    }
    document.getElementById("intro-skip").addEventListener("click", () => land(true));
    addEventListener("keydown", (e) => { if (e.key === "Escape") land(true); }, { once: true });
  }

  /* ================= PART LOADERS (each section loads in) ================= */
  const parts = [...document.querySelectorAll(".part[data-part]")];
  if (!reduce && "IntersectionObserver" in window) {
    parts.forEach((p) => { p.style.setProperty("--pl", 0); p.classList.add("wait"); });
    const partIO = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { partIO.unobserve(e.target); runPart(e.target); }
    }, { threshold: 0.6 });
    parts.forEach((p) => partIO.observe(p));
  }
  function runPart(p) {
    const sec = p.closest("section");
    const imgs = sec ? mediaIn(sec) : [];
    watchImgs(imgs);
    const t0 = performance.now();
    let v = 0;
    const step = (now) => {
      const share = loadedShare(imgs);
      const t = now - t0;
      // at least ~0.7s so you see the rider roll; longer only if the section's media isn't cached yet
      const target = Math.min(1, t / 700) * (0.3 + 0.7 * share);
      v += (target - v) * 0.2;
      if (share >= 1 && t >= 700 && v > 0.985 || t > 4000) {
        p.style.setProperty("--pl", 1);
        p.classList.remove("wait");
        return;
      }
      p.style.setProperty("--pl", v.toFixed(3));
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ================= NAV: checker wipe + section loading ================= */
  const wipe = document.getElementById("wipe");
  const wipeName = document.getElementById("wipe-name");
  const wipeFill = document.getElementById("wipe-fill");
  const announce = document.getElementById("announce");
  let busy = false;
  document.addEventListener("click", async (e) => {
    const a = e.target.closest("a[data-part]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const target = document.querySelector(a.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    if (reduce || busy) { jump(target); return; }
    busy = true;
    wipeName.textContent = a.dataset.part;
    wipeFill.parentElement.style.setProperty("--w", 0);
    wipeFill.style.setProperty("--w", 0);
    wipe.classList.remove("out");
    wipe.classList.add("on");
    await sleep(400);                    // screen is covered
    jump(target);
    const imgs = mediaIn(target);
    watchImgs(imgs);
    const t0 = performance.now();
    await new Promise((resolve) => {
      const step = (now) => {
        const share = loadedShare(imgs), t = now - t0;
        const w = Math.min(1, t / 450) * (0.35 + 0.65 * share);
        wipeFill.style.setProperty("--w", w.toFixed(3));
        if ((share >= 1 && t >= 450) || t > 2400) { wipeFill.style.setProperty("--w", 1); resolve(); }
        else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    await sleep(140);
    wipe.classList.remove("on");
    wipe.classList.add("out");
    announce.textContent = "Loaded " + a.dataset.part;
    await sleep(460);
    wipe.classList.remove("out");
    busy = false;
  });
  function jump(target) {
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    const y = target.getBoundingClientRect().top + scrollY - (header ? header.offsetHeight : 0) + 1;
    scrollTo(0, Math.max(0, y));
    root.style.scrollBehavior = prev;
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  }

  /* ================= SCROLL REVEALS ================= */
  const groups = [
    [".sec-head h2", ""], [".card", "rv-pop", 0.12], [".first-copy", "rv-l"], [".price", "rv-pop"],
    [".steps", ""], [".steps li", "", 0.14], [".n", ""], [".about-head", "rv-l"], [".about > p", ""],
    [".stk-cam", "rv-pop"], [".contact-head h2", "rv-l"], [".mailbox", "rv-pop"], [".form", ""],
    [".stk-chain", "rv-pop"], [".divider img", ""], [".credits", ""]
  ];
  const io = "IntersectionObserver" in window && !reduce
    ? new IntersectionObserver((entries) => {
        for (const e of entries) if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); }
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 })
    : null;
  function mark(el, cls, delay) {
    if (el.classList.contains("rv")) return;
    el.classList.add("rv");
    if (cls) el.classList.add(cls);
    if (delay) el.style.setProperty("--d", delay + "s");
    if (io) io.observe(el); else reveal(el);
  }
  function reveal(el) {
    el.classList.add("in");
    const d = parseFloat(el.style.getPropertyValue("--d")) || 0;
    setTimeout(() => el.style.setProperty("--d", "0s"), 900 + d * 1000);
    const price = el.querySelector(".price-big");
    if (price && !reduce) price.classList.add("stamp");
  }
  for (const [sel, cls, step] of groups) {
    document.querySelectorAll(sel).forEach((el, i) => mark(el, cls, step ? +(i % 4 * step).toFixed(2) : 0));
  }
  // clips: redrawn by site.js on filter/toggle, so watch the grid
  const grid = document.getElementById("grid");
  const markClips = () => grid.querySelectorAll(".clip:not(.rv)").forEach((el, i) => mark(el, "rv-pop", +(i % 4 * 0.1).toFixed(2)));
  if (grid) { markClips(); new MutationObserver(markClips).observe(grid, { childList: true }); }

  /* ================= HEADER: shrink, rider on the progress rail, active nav ================= */
  const navLinks = [...document.querySelectorAll('.nav > a[href^="#"]:not(.btn)')];
  const targets = navLinks.map((a) => document.querySelector(a.getAttribute("href")));
  let ticking = false;
  function onScroll() {
    ticking = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle("scrolled", y > 40);
    header.style.setProperty("--prog", max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
    const mid = innerHeight * 0.35;
    navLinks.forEach((a, i) => {
      const t = targets[i]; if (!t) return;
      const r = t.getBoundingClientRect();
      a.classList.toggle("on", r.top < mid && r.bottom > mid);
    });
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll, { passive: true });
  onScroll();
}
