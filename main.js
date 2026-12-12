/*
 * main.js — kad jemputan (index.html)
 * 1. Skrin pembuka + butang "Buka Jemputan"
 * 2. Muzik latar (mula selepas tetamu tekan butang — pelayar tak benarkan autoplay sebelum itu)
 * 3. Borang RSVP (Hadir / Tak dapat hadir, simpan, papar ucapan)
 */
(function () {
  var $ = function (id) { return document.getElementById(id); };


  /* ---------- 0. Mula animasi pembuka hanya bila halaman & font siap ---------- */
  function startIntro() {
    if (!document.body.classList.contains("loading")) return;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { document.body.classList.remove("loading"); });
    });
  }
  var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  window.addEventListener("load", function () { fontsReady.then(startIntro); });
  setTimeout(startIntro, 4000); // jaga-jaga jika internet perlahan

  /* ---------- 1. Skrin pembuka ---------- */
  var cover = $("cover");
  var openBtn = $("openBtn");
  var hero = document.querySelector("#utama");

  openBtn.addEventListener("click", function () {
    cover.classList.add("out");                 // pudar + zum
    document.body.classList.remove("locked");   // benarkan scroll
    window.scrollTo(0, 0);
    if (hero) { hero.classList.remove("wait"); hero.classList.add("go"); } // mula animasi kad
    startMusic();
    setTimeout(function () { cover.classList.add("gone"); }, 1400);
  });

  /* ---------- 2. Muzik latar ---------- */
  var bgm = $("bgm");
  var musicBtn = $("musicBtn");

  function setMusicUI(on) {
    musicBtn.setAttribute("aria-pressed", on ? "true" : "false");
    musicBtn.setAttribute("aria-label", on ? "Matikan muzik" : "Mainkan muzik");
  }

  function startMusic() {
    musicBtn.hidden = false;
    bgm.volume = 0;
    var p = bgm.play();
    if (p && p.catch) p.catch(function () { setMusicUI(false); }); // tiada fail / disekat
    setMusicUI(true);
    // naikkan volume perlahan-lahan (fade in 2 saat)
    var v = 0, t = setInterval(function () {
      v = Math.min(0.6, v + 0.05); bgm.volume = v;
      if (v >= 0.6) clearInterval(t);
    }, 160);
  }

  musicBtn.addEventListener("click", function () {
    if (bgm.paused) { bgm.play().catch(function () {}); setMusicUI(true); }
    else { bgm.pause(); setMusicUI(false); }
  });
  bgm.addEventListener("error", function () { setMusicUI(false); });

  // Jeda muzik bila tetamu tukar ke app lain
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && !bgm.paused) { bgm.pause(); bgm.dataset.resume = "1"; }
    else if (!document.hidden && bgm.dataset.resume) { bgm.play().catch(function () {}); delete bgm.dataset.resume; }
  });

  /* ---------- 3. RSVP ---------- */
  var form = $("rsvpForm");
  var btnHadir = $("btnHadir");
  var btnTidak = $("btnTidak");
  var paxInput = $("r-pax");
  var thanks = $("rsvpThanks");
  var hadir = true;

  // simpan gaya asal dua butang supaya boleh tukar bila dipilih
  var styleOn = btnHadir.getAttribute("style");
  var styleOff = btnTidak.getAttribute("style");

  function pick(isHadir) {
    hadir = isHadir;
    btnHadir.setAttribute("style", isHadir ? styleOn : styleOff);
    btnTidak.setAttribute("style", isHadir ? styleOff : styleOn);
    btnHadir.setAttribute("aria-pressed", String(isHadir));
    btnTidak.setAttribute("aria-pressed", String(!isHadir));
    paxInput.style.display = isHadir ? "" : "none";
  }
  btnHadir.addEventListener("click", function () { pick(true); });
  btnTidak.addEventListener("click", function () { pick(false); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("r-nama").value.trim();
    if (!name) { $("r-nama").focus(); return; }
    var entry = KadStore.addRsvp({
      name: name,
      pax: paxInput.value,
      phone: $("r-tel").value,
      hadir: hadir,
      wish: $("r-uc").value
    });
    form.style.display = "none";
    thanks.style.display = "block";
    thanks.textContent = hadir
      ? "Terima kasih, " + entry.name + "! Kami nantikan kehadiran " + entry.pax + " orang."
      : "Terima kasih, " + entry.name + ". Doa anda amat kami hargai.";
    renderWishes(true);
  });

  /* ---------- Senarai ucapan (3 terkini) ---------- */
  var wishList = $("wishList");
  var wishTemplate = wishList.firstElementChild.cloneNode(true); // guna reka bentuk kad sedia ada

  function renderWishes(highlightFirst) {
    var wishes = KadStore.getWishes().slice(0, 3);
    wishList.innerHTML = "";
    wishes.forEach(function (w, i) {
      var el = wishTemplate.cloneNode(true);
      var ps = el.querySelectorAll("p");
      ps[0].textContent = w.wish;
      ps[1].textContent = "— " + w.name;
      if (highlightFirst && i === 0) el.classList.add("wish-new");
      wishList.appendChild(el);
    });
  }
  renderWishes(false);
})();
