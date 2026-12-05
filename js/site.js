/* Locked In Super Edits — site behaviour.
   You shouldn't need to edit this file. Content lives in js/content.js. */
{
  const S = window.SITE || { clips: [], contact: {}, socials: [] };
  const $ = (sel) => document.querySelector(sel);

  // Build elements safely (all config values are treated as text, never HTML).
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k === "style") el.setAttribute("style", v);
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) if (kid !== null && kid !== undefined && kid !== false) el.append(kid);
    return el;
  }

  const startsPublic = S.mode === "public" || location.hash === "#public-view";
  let isPublic = startsPublic;

  const has = (v) => typeof v === "string" && v.trim() !== "";
  const ready = (c) => has(c.src) && c.cleared === true;
  const ratio = (a) => {
    const m = String(a || "9:16").match(/^\s*(\d+(?:\.\d+)?)\s*[:/x]\s*(\d+(?:\.\d+)?)\s*$/);
    return m ? [Number(m[1]), Number(m[2])] : [9, 16];
  };

  // YouTube / Vimeo links become embeds; everything else plays as a native <video>.
  function embedUrl(src) {
    try {
      const u = new URL(src, location.href);
      const host = u.hostname.replace(/^www\./, "");
      if (host === "youtu.be") return "https://www.youtube-nocookie.com/embed/" + u.pathname.slice(1) + "?autoplay=1&playsinline=1";
      if (host.endsWith("youtube.com")) {
        const id = u.searchParams.get("v") || u.pathname.split("/").filter(Boolean).pop();
        return "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&playsinline=1";
      }
      if (host.endsWith("vimeo.com")) return "https://player.vimeo.com/video/" + u.pathname.split("/").filter(Boolean).pop() + "?autoplay=1";
    } catch (e) { /* not a URL */ }
    return null;
  }

  function startPlayback(frame, clip) {
    const box = frame.querySelector(".pf-media");
    const emb = embedUrl(clip.src);
    let el;
    if (emb) {
      el = h("iframe", { src: emb, title: clip.title, allow: "autoplay; fullscreen; picture-in-picture", allowfullscreen: true });
    } else {
      el = h("video", { src: clip.src, controls: true, playsinline: true, preload: "metadata", poster: has(clip.poster) ? clip.poster : null, "aria-label": clip.title });
    }
    box.querySelector(".play")?.remove();
    frame.classList.add("playing");
    box.append(el);
    if (el.tagName === "VIDEO") {
      el.play().catch(() => {});
      el.focus();
    }
  }

  // Only one video plays at a time.
  document.addEventListener("play", (e) => {
    document.querySelectorAll("video").forEach((v) => { if (v !== e.target) v.pause(); });
  }, true);

  // Picks the printed portfolio frame that matches the clip's shape.
  function frameKind(aspect) {
    const [w, hgt] = ratio(aspect);
    if (w > hgt) return { cls: "land", img: "img/portfolio-frame-landscape.png", fw: 1360, fh: 804 };
    if (w < hgt) return { cls: "port", img: "img/portfolio-frame-portrait.png", fw: 620, fh: 1044 };
    return { cls: "sq", img: "img/portfolio-frame-square.png", fw: 880, fh: 884 };
  }

  function mediaFrame(clip, opts) {
    const k = frameKind(clip.aspect);
    const [w, hgt] = ratio(clip.aspect);
    const media = h("div", { class: "pf-media" });
    const frame = h("div", { class: "pf " + k.cls },
      media,
      h("img", { class: "pf-frame", src: k.img, width: k.fw, height: k.fh, alt: "" })
    );
    if (!has(clip.src)) {
      media.append(h("div", { class: "miss" },
        h("strong", { text: opts && opts.hero ? "Hero clip needed" : "Clip needed" }),
        h("p", { text: clip.title || clip.id }),
        has(clip.need) ? h("span", { text: clip.need }) : null
      ));
      return frame;
    }
    // Clips that aren't the frame's exact shape (e.g. 4:5) are letterboxed, never cropped.
    const exact = (k.cls === "land" && Math.abs(w / hgt - 16 / 9) < 0.02) || (k.cls === "port" && Math.abs(w / hgt - 9 / 16) < 0.02) || k.cls === "sq";
    const btn = h("button", { class: "play", type: "button", "aria-label": "Play " + (clip.title || "video") },
      has(clip.poster) ? h("img", { src: clip.poster, alt: "", loading: opts && opts.hero ? "eager" : "lazy", decoding: "async", style: exact ? null : "object-fit:contain" })
                       : h("span", { class: "no-poster", text: clip.title || "" }),
      h("span", { class: "pb", "aria-hidden": "true" })
    );
    btn.addEventListener("click", () => startPlayback(frame, clip));
    media.append(btn);
    return frame;
  }

  /* ---------- work grid ---------- */
  let activeCat = "All";

  function renderWork() {
    const grid = $("#grid"), filters = $("#filters"), empty = $("#work-empty");
    const clips = (S.clips || []).filter((c) => isPublic ? ready(c) : true);
    const playable = clips.filter((c) => has(c.src));
    const cats = [...new Set(playable.map((c) => c.category).filter(has))];
    const useFilters = playable.length >= 6 && cats.length >= 2;
    if (!useFilters || (activeCat !== "All" && !cats.includes(activeCat))) activeCat = "All";

    filters.replaceChildren();
    filters.hidden = !useFilters;
    if (useFilters) {
      for (const cat of ["All", ...cats]) {
        filters.append(h("button", { class: "chip", type: "button", "aria-pressed": String(cat === activeCat), text: cat,
          onclick: () => { activeCat = cat; renderWork(); } }));
      }
    }

    grid.replaceChildren();
    const shown = clips.filter((c) => activeCat === "All" || c.category === activeCat);
    for (const c of shown) {
      const [w, hgt] = ratio(c.aspect);
      const missing = !has(c.src);
      const isClient = c.label === "Client work";
      const card = h("article", { class: "clip" + (w > hgt ? " wide" : "") + (missing ? " missing" : "") },
        mediaFrame(c),
        h("div", { class: "clip-meta" },
          h("h3", { text: c.title || "" }),
          h("p", { class: "clip-cat" },
            has(c.category) ? h("span", { text: c.category }) : null,
            has(c.label) ? h("span", { class: "lbl" + (isClient ? " client" : ""), text: c.label }) : null,
            !isPublic && !missing && c.cleared !== true ? h("span", { class: "lbl warn", text: "Not cleared: hidden in public" }) : null
          ),
          Array.isArray(c.did) && c.did.length ? h("ul", { class: "did", "aria-label": "What I did" }, c.did.filter(has).map((d) => h("li", { text: d }))) : null
        )
      );
      grid.append(card);
    }
    grid.hidden = shown.length === 0;
    empty.hidden = shown.length !== 0;

    // "Watch the reel" badge: jumps to and plays the first playable clip.
    const reel = $("#reel");
    const firstBtn = grid.querySelector(".play");
    reel.hidden = !firstBtn;
    reel.onclick = (e) => {
      e.preventDefault();
      const b = grid.querySelector(".play");
      if (!b) return;
      b.click(); // play inside the tap so sound is allowed
      b.closest(".clip")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    };
  }

  /* ---------- hero ---------- */
  /* ---------- hero clip (optional, only if a #hero-media box exists) ---------- */
  function renderHero() {
    const box = $("#hero-media");
    if (!box) return;
    box.replaceChildren();
    const clip = (S.clips || []).find((c) => c.id === S.heroClip);
    const show = clip && (isPublic ? ready(clip) : true);
    box.hidden = !show;
    if (show) box.append(mediaFrame(clip, { hero: true }));
  }

  /* ---------- contact ---------- */
  function renderContact() {
    const C = S.contact || {};
    const form = $("#form"), mail = $("#mailbox"), pend = $("#pending"), msg = $("#pending-msg");
    const formReady = has(C.formEndpoint) && C.endpointTested === true;
    const emailReady = has(C.email) && C.emailConfirmed === true;

    form.hidden = true; mail.hidden = true; pend.hidden = true;
    form.classList.remove("inactive");
    pend.classList.remove("flag");
    $("#f-send").disabled = false;

    if (emailReady) {
      const to = C.email.trim();
      const subj = "Preview request";
      const body = "Name:\nBusiness or shop:\nWhat I want to feature:\nFootage or social link (optional):\n";
      const q = (k, v) => k + "=" + encodeURIComponent(v);
      $("#mb-gmail").href = "https://mail.google.com/mail/?view=cm&fs=1&" + [q("to", to), q("su", subj), q("body", body)].join("&");
      $("#mb-outlook").href = "https://outlook.live.com/mail/0/deeplink/compose?" + [q("to", to), q("subject", subj), q("body", body)].join("&");
      $("#mb-yahoo").href = "https://compose.mail.yahoo.com/?" + [q("to", to), q("subject", subj), q("body", body)].join("&");
      $("#mb-app").href = "mailto:" + to + "?" + [q("subject", subj), q("body", body)].join("&");
      $("#mail-addr").textContent = to;
      mail.hidden = false;
    }
    if (formReady) {
      form.hidden = false;
      // with the form live, the email buttons become the backup option
      $("#mail-h").textContent = "Or email me directly";
      $("#mail-inc").hidden = true;
    } else if (emailReady) {
      $("#mail-h").textContent = "Email me about a preview";
      $("#mail-inc").hidden = false;
    } else if (!isPublic) {
      pend.hidden = false;
      pend.classList.add("flag");
      msg.replaceChildren(
        h("strong", { text: "Contact isn't connected yet. " }),
        has(C.formEndpoint) ? "A form endpoint is set but not marked tested. Send yourself a test inquiry, then set endpointTested: true in js/content.js." :
        "Add a tested form endpoint or a confirmed public email in js/content.js. The form below is only here so you can check the layout. It's switched off and won't send."
      );
      form.hidden = false;
      form.classList.add("inactive");
      $("#f-send").disabled = true;
    } else {
      pend.hidden = false;
      msg.textContent = "Inquiries are opening soon.";
    }
  }

  $("#mb-copy").addEventListener("click", async () => {
    const to = (S.contact && S.contact.email || "").trim();
    const out = $("#copy-status");
    try { await navigator.clipboard.writeText(to); out.textContent = "Copied."; }
    catch (e) {
      const r = document.createRange(); r.selectNodeContents($("#mail-addr"));
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      out.textContent = "Selected. Press copy.";
    }
  });

  function setStatus(text, kind) {
    const st = $("#f-status");
    st.textContent = text;
    st.className = "f-status" + (kind ? " " + kind : "");
  }

  $("#form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const C = S.contact || {};
    if (!(has(C.formEndpoint) && C.endpointTested === true)) return;
    const form = e.currentTarget;
    let firstBad = null;
    for (const el of form.querySelectorAll("input[name]:not(.hp), textarea")) {
      const bad = !el.checkValidity();
      el.setAttribute("aria-invalid", String(bad));
      if (bad && !firstBad) firstBad = el;
    }
    if (firstBad) { setStatus("Check the highlighted fields.", "err"); firstBad.focus(); return; }

    const btn = $("#f-send");
    btn.disabled = true;
    setStatus("Sending…");
    try {
      const res = await fetch(C.formEndpoint.trim(), { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const email = form.email.value.trim();
      form.reset();
      setStatus("Sent! I'll reply to " + email + " soon.", "ok");
    } catch (err) {
      const fallback = has(C.email) && C.emailConfirmed === true ? " You can also email " + C.email.trim() + "." : "";
      setStatus("That didn't go through. Please try again." + fallback, "err");
    } finally {
      btn.disabled = false;
    }
  });

  /* ---------- socials ---------- */
  function renderSocials() {
    const ul = $("#socials");
    ul.replaceChildren(...(S.socials || []).filter((s) => has(s.url) && has(s.label))
      .map((s) => h("li", {}, h("a", { href: s.url, rel: "me noopener", target: "_blank", text: s.label }))));
  }

  /* ---------- preview bar ---------- */
  function renderBar() {
    const bar = $("#pbar");
    if (S.mode === "public") { bar.hidden = true; return; }
    bar.hidden = false;
    const C = S.contact || {};
    const clips = S.clips || [];
    const missing = clips.filter((c) => !has(c.src)).length;
    const uncleared = clips.filter((c) => has(c.src) && c.cleared !== true).length;
    const live = clips.filter(ready).length;
    const contactOk = (has(C.formEndpoint) && C.endpointTested === true) || (has(C.email) && C.emailConfirmed === true);
    const parts = [
      live + " clip" + (live === 1 ? "" : "s") + " live",
      missing ? missing + " missing" : null,
      uncleared ? uncleared + " not cleared" : null,
      contactOk ? null : "contact not set"
    ].filter(Boolean);
    $("#pbar-msg").textContent = isPublic ? "You're seeing what customers see." : parts.join(" · ") + ".";
    const t = $("#pbar-toggle");
    t.textContent = isPublic ? "Back to private preview" : "See public view";
  }

  $("#pbar-toggle").addEventListener("click", (e) => {
    e.preventDefault();
    isPublic = !isPublic;
    renderAll();
  });

  function renderAll() {
    renderBar();
    renderHero();
    renderWork();
    renderContact();
    renderSocials();
  }

  renderAll();
}
