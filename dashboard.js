/*
 * dashboard.js — dashboard pengantin (dashboard.html)
 *
 * Bahagian A: kira semua nombor & senarai daripada KadStore (store.js)
 * Bahagian B: enjin templat kecil yang isi {{nama}} dalam <template id="tpl">
 *             <sc-if value="{{x}}"> = papar jika x benar
 *             <sc-for list="{{senarai}}" as="r"> = ulang untuk setiap item
 */
(function () {
  var state = { view: "home", filter: "semua", toast: "" };
  function setState(p) { for (var k in p) state[k] = p[k]; render(); }

  /* ---------- Bahagian A: data ---------- */
  function initials(n) {
    return n.split(" ").filter(function (w) { return w && w[0] === w[0].toUpperCase(); })
      .slice(0, 2).map(function (w) { return w[0]; }).join("");
  }

  function download(filename, text, type) {
    var blob = new Blob([text], { type: type });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  function showToast(msg) {
    setState({ toast: msg });
    clearTimeout(showToast.t);
    showToast.t = setTimeout(function () { setState({ toast: "" }); }, 3000);
  }

  function values() {
    var go = function (v) { return function () { setState({ view: v }); }; };
    var rs = KadStore.getRsvps().map(function (r) {
      return {
        name: r.name, pax: r.pax, phone: r.phone || "—",
        tel: "tel:" + (r.phone || "").replace(/[^0-9+]/g, ""),
        hadir: r.hadir, tidak: !r.hadir, when: KadStore.timeAgo(r.at), ini: initials(r.name),
        paxText: r.hadir ? r.pax + " pax" : "Tidak hadir"
      };
    });
    var hadir = rs.filter(function (r) { return r.hadir; });
    var nPax = hadir.reduce(function (a, r) { return a + r.pax; }, 0);
    var nHadir = hadir.length, nTidak = rs.length - hadir.length;

    var filters = [["semua", "Semua " + rs.length], ["hadir", "Hadir " + nHadir], ["tidak", "Tidak hadir " + nTidak]]
      .map(function (f) {
        var on = f[0] === state.filter;
        return { label: f[1], bg: on ? "#6B1A2C" : "transparent", fg: on ? "#FBF3EC" : "#86434F", bd: on ? "#6B1A2C" : "#E5CFA6",
                 pick: function () { setState({ filter: f[0] }); } };
      });
    var rsvpList = state.filter === "hadir" ? hadir : state.filter === "tidak" ? rs.filter(function (r) { return r.tidak; }) : rs;

    var buckets = [["1 orang", 1, 1], ["2 orang", 2, 2], ["3 orang", 3, 3], ["4 orang", 4, 4], ["5+ orang", 5, 999]];
    var counts = buckets.map(function (b) { return [b[0], hadir.filter(function (r) { return r.pax >= b[1] && r.pax <= b[2]; }).length]; });
    var mx = Math.max.apply(null, [1].concat(counts.map(function (c) { return c[1]; })));
    var groups = counts.map(function (c) { return { label: c[0], n: c[1], w: Math.round(c[1] / mx * 100) + "%" }; });
    var topGroups = hadir.slice().sort(function (a, b) { return b.pax - a.pax; }).slice(0, 5)
      .map(function (r, i) { return Object.assign({}, r, { rank: i + 1 }); });

    var wishes = KadStore.getWishes().map(function (w) { return { name: w.name, text: w.wish, when: KadStore.timeAgo(w.at) }; });
    var today = wishes.filter(function (w, i) { return /min|jam|Baru/.test(w.when); }).length;

    var tints = ["linear-gradient(160deg,#C9879A,#6B1A2C)", "linear-gradient(160deg,#E3C78A,#9C6E3A)", "linear-gradient(160deg,#B9A2A8,#5E4A52)",
                 "linear-gradient(160deg,#D8A9A0,#8C4A4A)", "linear-gradient(160deg,#A8B39A,#55603F)", "linear-gradient(160deg,#E7B8B8,#86434F)"];
    var ph = KadStore.getPhotos();
    var photos = ph.map(function (p, i) { return { by: p.by, when: KadStore.timeAgo(p.at), bg: tints[i % tints.length] }; });
    var uploaders = {}; ph.forEach(function (p) { uploaders[p.by] = 1; });
    var nUploaders = Object.keys(uploaders).length;
    var days = KadStore.daysLeft();

    return {
      isHome: state.view === "home", isRsvp: state.view === "rsvp", isPax: state.view === "pax",
      isWish: state.view === "wish", isPhoto: state.view === "photo",
      goRsvp: go("rsvp"), goPax: go("pax"), goWish: go("wish"), goPhoto: go("photo"), back: go("home"),
      countdown: days > 0 ? days + " hari lagi" : "Hari ini!",
      nRsvp: rs.length, nPax: nPax, nHadir: nHadir, nTidak: nTidak,
      nWish: wishes.length, nPhoto: photos.length, nUploaders: nUploaders,
      subRsvp: nHadir + " hadir · " + nTidak + " tidak",
      subPax: "≈ " + Math.ceil(nPax / 10) + " meja",
      subWish: today + " baru hari ini",
      subPhoto: "daripada " + nUploaders + " tetamu",
      hadirPct: (rs.length ? Math.round(nHadir / rs.length * 100) : 0) + "%",
      latest: rs.slice(0, 3), filters: filters, rsvpList: rsvpList, groups: groups, topGroups: topGroups,
      tables: Math.ceil(nPax / 10), avgPax: (nPax / Math.max(1, nHadir)).toFixed(1),
      wishes: wishes, photos: photos, toast: state.toast,

      // Muat turun senarai RSVP sebagai CSV (boleh dibuka dalam Excel / Google Sheets)
      exportCsv: function () {
        var q = function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; };
        var rows = [["Nama", "Status", "Pax", "Telefon", "Ucapan"]].concat(
          KadStore.getRsvps().map(function (r) { return [r.name, r.hadir ? "Hadir" : "Tidak hadir", r.pax, r.phone, r.wish]; }));
        download("rsvp-achoy-bobiah.csv", "﻿" + rows.map(function (r) { return r.map(q).join(","); }).join("\n"), "text/csv;charset=utf-8");
        showToast("Senarai RSVP dimuat turun.");
      },
      exportWishes: function () {
        var text = wishes.map(function (w) { return "“" + w.text + "”\n— " + w.name + "\n"; }).join("\n");
        download("ucapan-achoy-bobiah.txt", text, "text/plain;charset=utf-8");
        showToast("Semua ucapan disimpan.");
      },
      photoNote: function () { showToast("Muat turun gambar akan berfungsi selepas backend disambung."); }
    };
  }

  /* ---------- Bahagian B: enjin templat ---------- */
  function get(ctx, path) {
    path = path.trim();
    if (path === "true") return true;
    if (path === "false") return false;
    return path.split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, ctx);
  }
  function fill(str, ctx) {
    var whole = str.match(/^\{\{([^}]+)\}\}$/);
    if (whole) return get(ctx, whole[1]);
    return str.replace(/\{\{([^}]+)\}\}/g, function (_, p) { var v = get(ctx, p); return v == null ? "" : v; });
  }
  function build(node, ctx, out) {
    node.childNodes.forEach(function (n) {
      if (n.nodeType === 3) { out.appendChild(document.createTextNode(fill(n.textContent, ctx))); return; }
      if (n.nodeType !== 1) return;
      var tag = n.localName;
      if (tag === "sc-if") { if (fill(n.getAttribute("value"), ctx)) build(n, ctx, out); return; }
      if (tag === "sc-for") {
        var list = fill(n.getAttribute("list"), ctx) || [], as = n.getAttribute("as");
        list.forEach(function (item, i) { var c = Object.assign({}, ctx); c[as] = item; c.$index = i; build(n, c, out); });
        return;
      }
      var el = document.createElementNS(n.namespaceURI, tag);
      Array.prototype.forEach.call(n.attributes, function (a) {
        var v = fill(a.value, ctx);
        if (/^onclick$/i.test(a.name)) { if (typeof v === "function") el.addEventListener("click", v); return; }
        if (/^hint-/.test(a.name)) return;
        el.setAttribute(a.name, v);
      });
      build(n, ctx, el);
      out.appendChild(el);
    });
  }

  var tpl = document.getElementById("tpl").content;
  var root = document.getElementById("root");
  function render() {
    root.innerHTML = "";
    build(tpl, values(), root);
  }
  render();
})();
