/* Invitation runtime: cover, motion (GSAP + ScrollTrigger + Lenis), music,
 * countdown, gallery lightbox, copy buttons, RSVP & wishes forms.
 * Everything degrades gracefully: without GSAP the page still works. */
(function () {
  "use strict";
  window.__invReady = true;
  var root = document.documentElement;
  var cfg = window.__INV__ || {};
  var M = cfg.motion || { cover: "slide-up", reveal: "fade-up", parallax: 1, duration: 1 };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lowEnd = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2;
  var gsap = window.gsap, ST = window.ScrollTrigger;
  var hasGsap = !!(gsap && ST);
  var EASE = "power2.out";
  var lenis = null;

  // Runtime arrived after the safety timeout removed the classes: run without the cover overlay.
  var coverActive = root.classList.contains("js");
  if (!hasGsap) root.classList.remove("motion");
  if (hasGsap) gsap.registerPlugin(ST);

  // ---------------------------------------------------------------- toast
  var toastEl = $("#toast"), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("show"); }, 2200);
  }

  // ---------------------------------------------------------------- music
  var audio = $("#bg-music"), musicBtn = $("#music-btn");
  function setPlaying(p) { musicBtn && musicBtn.classList.toggle("playing", p); }
  function playMusic() {
    if (!audio) return;
    musicBtn.classList.add("show");
    var pr = audio.play();
    if (pr && pr.then) pr.then(function () { setPlaying(true); }).catch(function () { setPlaying(false); });
  }
  if (audio && musicBtn) {
    musicBtn.classList.add("show");
    musicBtn.addEventListener("click", function () {
      if (audio.paused) playMusic(); else { audio.pause(); setPlaying(false); }
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && !audio.paused) { audio.pause(); audio.__resume = true; }
      else if (!document.hidden && audio.__resume) { audio.__resume = false; playMusic(); }
    });
  }

  // ---------------------------------------------------------------- cover
  var cover = $("#cover"), openBtn = $("#open-btn");
  function unlock() {
    document.body.classList.remove("locked");
    if (cover) cover.style.display = "none";
    startScroll();
  }
  if (!coverActive) {
    document.body.classList.remove("locked");
  } else if (cover && openBtn) {
    if (hasGsap && !reduce) {
      gsap.fromTo(".cover-anim", { opacity: 0, y: 24, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 1.2, ease: EASE, stagger: 0.18, delay: 0.15 });
      gsap.to("#cover .cover-bg", { scale: 1, duration: 6, ease: "power1.out" });
    }
    openBtn.addEventListener("click", function () {
      playMusic();
      if (!hasGsap || reduce) {
        if (hasGsap) gsap.to("#home .reveal-group > *", { opacity: 1, duration: 0.8, delay: 0.4 });
        cover.style.transition = "opacity .6s";
        cover.style.opacity = "0";
        setTimeout(unlock, 600);
        return;
      }
      var tl = gsap.timeline({ onComplete: unlock });
      if (M.cover === "curtain") {
        tl.to(".cover-inner, #cover .orn", { opacity: 0, y: -20, duration: 0.5, ease: "power2.in" })
          .to("#cover .curtain.l", { xPercent: -101, duration: 1.3, ease: "power3.inOut" }, "-=0.1")
          .to("#cover .curtain.r", { xPercent: 101, duration: 1.3, ease: "power3.inOut" }, "<");
      } else if (M.cover === "zoom-fade") {
        tl.to(".cover-inner", { opacity: 0, scale: 0.94, duration: 0.5, ease: "power2.in" })
          .to(cover, { opacity: 0, scale: 1.12, duration: 1.1, ease: "power2.inOut" }, "-=0.1");
      } else {
        tl.to(".cover-inner", { opacity: 0, y: -30, duration: 0.45, ease: "power2.in" })
          .to(cover, { yPercent: -100, duration: 1.2, ease: "power3.inOut" }, "-=0.1");
      }
      // Hero entrance overlaps the cover leaving
      tl.fromTo("#home .reveal-group > *", { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: M.duration || 1, ease: EASE, stagger: 0.15 }, "-=0.6");
    });
  }

  // ---------------------------------------------------------------- smooth scroll + motion
  var scrollStarted = false;
  function startScroll() {
    if (scrollStarted) return;
    scrollStarted = true;
    if (hasGsap && !reduce && window.Lenis) {
      lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
      lenis.on("scroll", ST.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    }
    if (hasGsap) ST.refresh();
  }

  function setupMotion() {
    if (!hasGsap) return;
    var d = M.duration || 1;
    var from;
    if (reduce) from = function () { return { opacity: 0 }; };
    else if (M.reveal === "fade-scale") from = function () { return { opacity: 0, scale: 0.94, y: 16 }; };
    else if (M.reveal === "slide-side") from = function (i) { return { opacity: 0, x: i % 2 ? 40 : -40 }; };
    else from = function () { return { opacity: 0, y: 36 }; };

    $$(".reveal").forEach(function (el, i) {
      if (el.closest("#home")) return; // hero is animated by the cover timeline
      gsap.fromTo(el, from(i), {
        opacity: 1, x: 0, y: 0, scale: 1, duration: d, ease: EASE,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });
    $$(".reveal-group").forEach(function (g) {
      if (g.closest("#home") && coverActive) return;
      var kids = Array.prototype.slice.call(g.children);
      kids.forEach(function (k, i) { gsap.set(k, from(i)); });
      ST.batch(kids, {
        start: "top 90%", once: true,
        onEnter: function (batch) {
          gsap.to(batch, { opacity: 1, x: 0, y: 0, scale: 1, duration: d, ease: EASE, stagger: 0.12 });
        },
      });
    });

    // Parallax (off for reduced motion, softened on low-end phones)
    var k = reduce ? 0 : (M.parallax || 0) * (lowEnd ? 0.5 : 1);
    if (k > 0) {
      $$("[data-speed]").forEach(function (el) {
        var speed = parseFloat(el.getAttribute("data-speed")) || 0;
        if (!speed) return;
        var isBg = el.classList.contains("plx-bg");
        if (!isBg && lowEnd) return; // skip decorative layers on weak devices
        var trigger = el.closest("section") || el;
        var dist = (isBg ? 10 : 60) * speed * k; // % for backgrounds, px for ornaments
        var vars = isBg ? { yPercent: -dist } : { y: -dist * 1.6 };
        var fromVars = isBg ? { yPercent: dist } : { y: dist * 1.6 };
        gsap.fromTo(el, fromVars, Object.assign(vars, {
          ease: "none",
          scrollTrigger: { trigger: trigger, start: "top bottom", end: "bottom top", scrub: true },
        }));
      });
    }
  }
  setupMotion();
  if (!coverActive) startScroll();

  // ---------------------------------------------------------------- countdown
  var cd = $("[data-countdown]");
  if (cd) {
    var target = new Date(cd.getAttribute("data-countdown")).getTime();
    var nums = $$("[data-cd]", cd);
    var last = [];
    var tick = function () {
      var diff = Math.max(0, target - Date.now());
      var v = [Math.floor(diff / 864e5), Math.floor(diff / 36e5) % 24, Math.floor(diff / 6e4) % 60, Math.floor(diff / 1e3) % 60];
      nums.forEach(function (n, i) {
        var s = (v[i] < 10 ? "0" : "") + v[i];
        if (last[i] !== s) {
          n.textContent = s;
          if (last[i] !== undefined) { n.classList.remove("tick"); void n.offsetWidth; n.classList.add("tick"); }
          last[i] = s;
        }
      });
      if (diff <= 0) { clearInterval(timer); cd.insertAdjacentHTML("afterend", '<p class="center muted" style="margin:-24px 0 30px">Acara telah berlangsung. Terima kasih atas doa restunya 🤍</p>'); }
    };
    var timer = setInterval(tick, 1000);
    tick();
  }

  // ---------------------------------------------------------------- maps (load iframe on demand)
  $$("[data-map-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var card = btn.closest(".event"); var box = card && card.querySelector(".map-box");
      if (!box) return;
      if (!box.firstChild) {
        var f = document.createElement("iframe");
        f.src = box.getAttribute("data-map");
        f.loading = "lazy";
        f.referrerPolicy = "no-referrer-when-downgrade";
        f.title = "Peta lokasi";
        box.appendChild(f);
      }
      box.hidden = !box.hidden;
      btn.textContent = box.hidden ? "🗺 Tampilkan Peta" : "🗺 Sembunyikan Peta";
      if (hasGsap) ST.refresh();
    });
  });

  // ---------------------------------------------------------------- copy
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy") ? res() : rej(); } catch (e) { rej(e); }
      document.body.removeChild(ta);
    });
  }
  $$("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      copyText(btn.getAttribute("data-copy")).then(function () {
        toast("Tersalin! ✓");
        var old = btn.textContent; btn.textContent = "Tersalin ✓";
        setTimeout(function () { btn.textContent = old; }, 1800);
      }, function () { toast("Gagal menyalin, silakan salin manual"); });
    });
  });

  // ---------------------------------------------------------------- lightbox
  var lb = $("#lightbox"), lbImg = lb && $("img", lb), lbIdx = 0, gallery = cfg.gallery || [];
  function showLb(i) {
    if (!gallery.length) return;
    lbIdx = (i + gallery.length) % gallery.length;
    lbImg.src = gallery[lbIdx];
    lb.classList.add("open");
    if (lenis) lenis.stop();
  }
  function closeLb() { lb.classList.remove("open"); if (lenis) lenis.start(); }
  $$("[data-lb]").forEach(function (b) {
    b.addEventListener("click", function () { showLb(parseInt(b.getAttribute("data-lb"), 10)); });
  });
  if (lb) {
    $(".lb-close", lb).addEventListener("click", closeLb);
    $(".lb-prev", lb).addEventListener("click", function (e) { e.stopPropagation(); showLb(lbIdx - 1); });
    $(".lb-next", lb).addEventListener("click", function (e) { e.stopPropagation(); showLb(lbIdx + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowLeft") showLb(lbIdx - 1);
      if (e.key === "ArrowRight") showLb(lbIdx + 1);
    });
    var sx = 0;
    lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) showLb(lbIdx + (dx < 0 ? 1 : -1));
    });
  }

  // ---------------------------------------------------------------- forms (RSVP & wishes)
  function addWish(name, message) {
    var list = $("#wish-list");
    if (!list) return;
    var el = document.createElement("div");
    el.className = "wish new";
    var b = document.createElement("b"); b.textContent = name;
    var p = document.createElement("p"); p.textContent = message;
    var s = document.createElement("small"); s.textContent = "baru saja";
    el.appendChild(b); el.appendChild(p); el.appendChild(s);
    list.insertBefore(el, list.firstChild);
    var c = $("#wish-count"); if (c) c.textContent = String(parseInt(c.textContent, 10) + 1);
  }
  $$("form[data-ajax]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var kind = form.getAttribute("data-ajax");
      var btn = $("button[type=submit]", form), msg = $(".form-msg", form);
      var data = new FormData(form);
      var done = function (ok, text) {
        btn.disabled = false;
        msg.textContent = text;
        toast(text);
        if (!ok) return;
        if (kind === "wish") {
          addWish(String(data.get("guest_name")), String(data.get("message")));
          form.querySelector("textarea").value = "";
        }
      };
      btn.disabled = true;
      msg.textContent = "Mengirim…";
      if (cfg.fake) {
        setTimeout(function () { done(true, kind === "wish" ? "Terima kasih atas ucapannya! (demo)" : "Terima kasih atas konfirmasinya! (demo)"); }, 500);
        return;
      }
      fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new URLSearchParams(data),
      })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (r) { done(!!r.ok, r.message || (r.ok ? "Terkirim, terima kasih!" : "Gagal mengirim, coba lagi.")); })
        .catch(function () { done(false, "Koneksi bermasalah, coba lagi."); });
    });
  });
})();
