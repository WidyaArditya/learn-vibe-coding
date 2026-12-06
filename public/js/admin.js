/* Admin / customer editor helpers. Vanilla JS, no build step. */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var toastEl = $("#toast"), toastT;
  function toast(msg) {
    if (!toastEl) return alert(msg);
    toastEl.textContent = msg;
    toastEl.style.opacity = "1";
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.style.opacity = "0"; }, 2200);
  }
  function copy(text) {
    var done = function () { toast("Tersalin ✓"); };
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(done);
    var ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand("copy"); document.body.removeChild(ta); done();
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]");
    if (b) copy(b.getAttribute("data-copy"));
  });

  // ------------------------------------------------------------ image compression
  // Resize to max 1600px and re-encode as JPEG (~200–600 KB) so pages load fast on 4G.
  function compress(file, maxSide, quality) {
    return new Promise(function (resolve) {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return resolve(file);
      var img = new Image();
      var url = URL.createObjectURL(file);
      img.onload = function () {
        var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        var w = Math.round(img.width * scale), h = Math.round(img.height * scale);
        var c = document.createElement("canvas");
        c.width = w; c.height = h;
        var ctx = c.getContext("2d");
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        c.toBlob(function (blob) {
          if (!blob || blob.size > file.size) return resolve(file);
          resolve(new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }));
        }, "image/jpeg", quality);
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  }

  var form = $("#inv-form");
  var uploadUrl = form && form.getAttribute("data-upload-url");

  function upload(file) {
    var isImg = file.type.indexOf("image/") === 0;
    return (isImg ? compress(file, 1600, 0.82) : Promise.resolve(file)).then(function (f) {
      var fd = new FormData();
      fd.append("file", f);
      return fetch(uploadUrl, { method: "POST", body: fd }).then(function (r) { return r.json(); }).then(function (r) {
        if (!r.url) throw new Error(r.error || "Upload gagal");
        return r.url;
      });
    });
  }

  // ------------------------------------------------------------ single uploads
  $$("[data-upload]").forEach(function (box) {
    var input = $("input[type=file]", box), hidden = $("input[type=hidden]", box);
    var preview = $("[data-preview]", box), label = $("[data-label]", box), clear = $("[data-clear]", box);
    input.addEventListener("change", function () {
      var f = input.files && input.files[0];
      if (!f) return;
      label.textContent = "Mengunggah…";
      upload(f).then(function (url) {
        hidden.value = url;
        preview.src = url;
        preview.classList.remove("hidden");
        clear.classList.remove("hidden");
        label.textContent = "Ganti";
      }).catch(function (e) { toast(e.message); label.textContent = "Pilih file"; });
      input.value = "";
    });
    clear.addEventListener("click", function () {
      hidden.value = "";
      preview.removeAttribute("src");
      preview.classList.add("hidden");
      clear.classList.add("hidden");
      label.textContent = "Pilih file";
    });
  });

  // ------------------------------------------------------------ gallery
  var gList = $("#gallery-list"), gInput = $("#gallery-input"), gStatus = $("#gallery-status");
  if (gList && gInput) {
    gInput.addEventListener("change", function () {
      var files = Array.prototype.slice.call(gInput.files || []);
      var room = 30 - $$("[data-row]", gList).length;
      if (files.length > room) { toast("Maksimal 30 foto"); files = files.slice(0, Math.max(0, room)); }
      var done = 0;
      gStatus.textContent = "Mengunggah 0/" + files.length + "…";
      // Upload sequentially to keep memory low on phones.
      files.reduce(function (p, f) {
        return p.then(function () {
          return upload(f).then(function (url) {
            var i = Number(gList.getAttribute("data-next") || 0);
            gList.setAttribute("data-next", String(i + 1));
            var d = document.createElement("div");
            d.setAttribute("data-row", "");
            d.className = "relative group";
            d.innerHTML = '<img class="w-full aspect-square object-cover rounded-lg border border-stone-200" alt=""><input type="hidden"><button type="button" data-remove class="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 text-white text-xs">×</button>';
            d.querySelector("img").src = url;
            var h = d.querySelector("input");
            h.name = "gallery[" + i + "]"; h.value = url;
            gList.appendChild(d);
          }).catch(function (e) { toast(e.message); }).then(function () {
            done++;
            gStatus.textContent = done < files.length ? "Mengunggah " + done + "/" + files.length + "…" : "";
          });
        });
      }, Promise.resolve());
      gInput.value = "";
    });
  }

  // ------------------------------------------------------------ repeaters
  $$("[data-repeater]").forEach(function (rep) {
    var rows = $("[data-rows]", rep), tpl = $("template", rep);
    $("[data-add]", rep).addEventListener("click", function () {
      var i = Number(rep.getAttribute("data-next") || 0);
      rep.setAttribute("data-next", String(i + 1));
      var html = tpl.innerHTML.replace(/__i__/g, String(i));
      rows.insertAdjacentHTML("beforeend", html);
    });
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-remove]");
    if (b) { var row = b.closest("[data-row]"); if (row) row.remove(); }
  });

  // ------------------------------------------------------------ slug suggestion
  var slug = $("[data-slug]");
  if (slug && !slug.value) {
    var g = $("input[name=groom_nickname]"), br = $("input[name=bride_nickname]");
    var touched = false;
    slug.addEventListener("input", function () { touched = true; });
    var suggest = function () {
      if (touched) return;
      slug.value = [g.value, br.value].filter(Boolean).join("-").toLowerCase()
        .normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    };
    g && g.addEventListener("input", suggest);
    br && br.addEventListener("input", suggest);
  }

  // ------------------------------------------------------------ guest link generator
  var G = window.__GUESTS__;
  var genBtn = $("#guest-generate");
  if (G && genBtn) {
    var out = $("#guest-results"), all = [];
    var esc = function (s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; };
    genBtn.addEventListener("click", function () {
      var names = $("#guest-names").value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
      var tpl = $("#guest-template").value;
      out.innerHTML = "";
      all = [];
      names.forEach(function (name) {
        var link = G.baseLink + "?to=" + encodeURIComponent(name).replace(/%20/g, "+");
        var msg = tpl.replace(/\{nama\}/g, name).replace(/\{link\}/g, link)
          .replace(/\{mempelai\}/g, G.couple).replace(/\{tanggal\}/g, G.date);
        all.push(name + ": " + link);
        var card = document.createElement("div");
        card.className = "bg-white rounded-xl border border-stone-200 p-4";
        card.innerHTML =
          '<p class="font-medium text-sm">' + esc(name) + '</p>' +
          '<p class="text-xs text-stone-400 break-all mt-0.5">' + esc(link) + '</p>' +
          '<div class="flex flex-wrap gap-2 mt-3">' +
          '<button type="button" class="px-3 py-1.5 rounded-lg text-xs border border-stone-300 hover:border-brand-500" data-copy="">Salin link</button>' +
          '<button type="button" class="px-3 py-1.5 rounded-lg text-xs border border-stone-300 hover:border-brand-500" data-copy="">Salin pesan</button>' +
          '<a target="_blank" rel="noopener" class="px-3 py-1.5 rounded-lg text-xs bg-[#25D366] text-white">Kirim WhatsApp</a>' +
          "</div>";
        var btns = card.querySelectorAll("[data-copy]");
        btns[0].setAttribute("data-copy", link);
        btns[1].setAttribute("data-copy", msg);
        card.querySelector("a").href = "https://wa.me/?text=" + encodeURIComponent(msg);
        out.appendChild(card);
      });
      $("#guest-count").textContent = String(names.length);
    });
    $("#guest-copy-all").addEventListener("click", function () {
      if (all.length) copy(all.join("\n")); else toast("Buat link dulu");
    });
  }
})();
