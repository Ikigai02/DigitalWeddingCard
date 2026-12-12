/*
 * store.js — data kad kahwin (prototaip, tanpa backend)
 * ------------------------------------------------------
 * Semua RSVP disimpan dalam pelayar (localStorage) sahaja.
 * Maksudnya: RSVP yang dihantar di telefon A hanya nampak di dashboard telefon A.
 * Bila backend (contoh: Supabase) siap, tukar fungsi addRsvp() dan getRsvps() sahaja.
 */
(function () {
  var KEY = "kad-achoy-bobiah-rsvp";

  // Tarikh & masa majlis (waktu Malaysia)
  var WEDDING = {
    groom: "Achoy",
    bride: "Bobiah",
    date: new Date("2027-10-10T11:00:00+08:00")
  };

  var MIN = 60 * 1000, HOUR = 60 * MIN, DAY = 24 * HOUR;
  var now = Date.now();

  // Data contoh supaya dashboard tidak kosong semasa demo.
  // Set SHOW_SAMPLE = false bila kad sudah digunakan betul-betul.
  var SHOW_SAMPLE = true;
  var SAMPLE_RSVP = [
    { name: "Nurul Hidayah", pax: 3, phone: "012-345 6701", hadir: true, wish: "Selamat pengantin baru! Semoga kekal hingga ke Jannah.", at: now - 10 * MIN },
    { name: "Ahmad bin Rahman", pax: 2, phone: "013-224 8812", hadir: true, wish: "Barakallahu lakuma wa baraka alaikuma. Tahniah Achoy!", at: now - 1 * HOUR },
    { name: "Siti Aisyah binti Ali", pax: 4, phone: "017-889 2340", hadir: true, wish: "Semoga rumah tangga dibina penuh kasih sayang dan rahmah.", at: now - 3 * HOUR },
    { name: "Muhammad Danial", pax: 1, phone: "019-556 1209", hadir: true, wish: "", at: now - 1 * DAY },
    { name: "Farid bin Hassan", pax: 2, phone: "011-2034 5567", hadir: true, wish: "", at: now - 1 * DAY - 2 * HOUR },
    { name: "Aina Sofea", pax: 5, phone: "014-772 9031", hadir: true, wish: "", at: now - 2 * DAY },
    { name: "Hafiz Zulkifli", pax: 0, phone: "012-908 4412", hadir: false, wish: "", at: now - 2 * DAY - 3 * HOUR },
    { name: "Liyana Kamal", pax: 3, phone: "016-330 7785", hadir: true, wish: "", at: now - 3 * DAY },
    { name: "Mak Cik Rosnah", pax: 6, phone: "019-221 4410", hadir: true, wish: "Tahniah! Mak Cik datang awal nanti, nak tolong kat dapur.", at: now - 4 * DAY },
    { name: "Kamarul Ariffin", pax: 2, phone: "013-667 2190", hadir: true, wish: "Alhamdulillah, akhirnya! Doa kami sentiasa bersama kalian.", at: now - 5 * DAY },
    { name: "Syafiqah Hanim", pax: 0, phone: "017-450 3321", hadir: false, wish: "", at: now - 6 * DAY },
    { name: "Geng Ofis Bobiah", pax: 8, phone: "011-1290 8823", hadir: true, wish: "Congrats Bobiah! Kami confirm datang satu meja. Jangan lupa bunga telur ye.", at: now - 7 * DAY }
  ];
  var SAMPLE_PHOTOS = [
    { by: "Nurul H.", at: now - 1 * DAY }, { by: "Ahmad R.", at: now - 1 * DAY }, { by: "Siti A.", at: now - 2 * DAY },
    { by: "Aina S.", at: now - 2 * DAY }, { by: "Nurul H.", at: now - 3 * DAY }, { by: "Liyana K.", at: now - 3 * DAY },
    { by: "Farid H.", at: now - 4 * DAY }, { by: "Mak Cik Rosnah", at: now - 5 * DAY }, { by: "Aina S.", at: now - 6 * DAY }
  ];

  function readSaved() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; }
  }

  function getRsvps() {
    var all = readSaved().concat(SHOW_SAMPLE ? SAMPLE_RSVP : []);
    return all.sort(function (a, b) { return b.at - a.at; });
  }

  function addRsvp(r) {
    var entry = {
      name: String(r.name || "").trim(),
      pax: r.hadir ? Math.max(1, parseInt(r.pax, 10) || 1) : 0,
      phone: String(r.phone || "").trim(),
      hadir: !!r.hadir,
      wish: String(r.wish || "").trim(),
      at: Date.now()
    };
    var saved = readSaved();
    saved.push(entry);
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) { /* storan penuh / disekat */ }
    return entry;
  }

  function getWishes() {
    return getRsvps().filter(function (r) { return r.wish; });
  }

  function getPhotos() { return SHOW_SAMPLE ? SAMPLE_PHOTOS.slice() : []; }

  // "10 min lalu", "Semalam", "3 hari lalu"
  function timeAgo(t) {
    var d = Date.now() - t;
    if (d < MIN) return "Baru sahaja";
    if (d < HOUR) return Math.floor(d / MIN) + " min lalu";
    if (d < DAY) return Math.floor(d / HOUR) + " jam lalu";
    if (d < 2 * DAY) return "Semalam";
    if (d < 7 * DAY) return Math.floor(d / DAY) + " hari lalu";
    return Math.floor(d / (7 * DAY)) + " minggu lalu";
  }

  function daysLeft() {
    return Math.max(0, Math.ceil((WEDDING.date - Date.now()) / DAY));
  }

  window.KadStore = { WEDDING: WEDDING, getRsvps: getRsvps, addRsvp: addRsvp, getWishes: getWishes, getPhotos: getPhotos, timeAgo: timeAgo, daysLeft: daysLeft };
})();
