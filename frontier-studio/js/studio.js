/* Frontier Studio: how it works. No libraries, no build step. Text from people is always escaped before it is drawn. */
(function () {
  "use strict";
  var D = window.STUDIO_DATA, S = window.STUDIO_STORE, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var main = $("#main"), drawer = $("#drawer"), toastEl = $("#toast"), still = matchMedia("(prefers-reduced-motion: reduce)");
  var ideas = [], votes = {}, picks = {}, joined = {}, me = {}, draft = {};
  var view = "", openId = "", lens = "problem", asList = false, q = "", kind = "", person = "", hot = "", justAdded = "";
  var OPEN = ["new", "exploring", "testing", "deciding"];
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function find(id) { return ideas.filter(function (i) { return i.id === id; })[0]; }
  function num(n) { return Math.round(n).toLocaleString("en-GB"); }
  function stageIx(s) { for (var i = 0; i < D.stages.length; i++) if (D.stages[i][0] === s) return i; return -1; }
  function stageName(s) { return s === "stopped" ? "Stopped" : D.stages[stageIx(s)][1]; }
  function prob(c) { return D.problems.filter(function (p) { return p[0] === c; })[0] || D.problems[0]; }
  function probIx(c) { return D.problems.indexOf(prob(c)) + 1; }
  function kindName(k) { var r = D.kinds.filter(function (x) { return x[0] === k; })[0]; return r ? r[1] : ""; }
  function hours(i, m) { return (i.volume || 0) * (m == null ? i.mins || 0 : m) * 12 / 60; }
  function money(h) { var v = h * D.rate; return v >= 1e6 ? "£" + (v / 1e6).toFixed(1) + "m" : "£" + num(v / 1000) + "k"; }
  function tally(i) { return (i.votes || 0) + (votes[i.id] || 0); }
  function isOpen(i) { return OPEN.indexOf(i.stage) >= 0; }
  function spent() { return Object.keys(votes).reduce(function (n, id) { var i = find(id); return n + (i && isOpen(i) ? votes[id] : 0); }, 0); }
  function day(s) { return new Date(s + "T12:00:00"); }
  function fmt(s) { return day(s).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: day(s).getFullYear() === day(now()).getFullYear() ? undefined : "numeric" }); }
  function now() { var d = new Date(), t = [d.getFullYear(), ("0" + (d.getMonth() + 1)).slice(-2), ("0" + d.getDate()).slice(-2)].join("-"); return t > D.today ? t : D.today; }
  function workdays(a, b) { var n = 0, d = day(a), e = day(b); while (d < e) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n++; } return n; }
  function plural(n, w) { return num(n) + " " + w + (Math.round(n) === 1 ? "" : "s"); }
  function people(list) { return (list || []).map(function (p) { return '<button class="who" data-person="' + esc(p) + '">' + esc(p) + "</button>"; }).join(", "); }

  /* ---- likeness: words two ideas share, rare words counting for more ---- */
  var STOP = " a an and are as at be but by for from has have in is it its of on or so that the their them then they this to was were when which who will with without we us our you your not no do does one every each into than more what how can only after before about up out all any would could should too very just get got them there here he she his her i my me if while where ";
  function words(t) { return (String(t).toLowerCase().match(/[a-z]{3,}/g) || []).filter(function (w) { return STOP.indexOf(" " + w + " ") < 0; }).map(function (w) { return w.replace(/(ing|ers|ed|es|s)$/, ""); }); }
  function textOf(i) { return [i.name, i.name, i.line, i.problem, i.what, i.tech].join(" "); }
  function like(text, skip) {
    var bags = ideas.map(function (i) { return { i: i, w: words(textOf(i)) }; }), df = {};
    bags.forEach(function (b) { b.w.filter(function (w, n) { return b.w.indexOf(w) === n; }).forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
    var mine = words(text).filter(function (w, n, a) { return a.indexOf(w) === n; });
    return bags.filter(function (b) { return b.i.id !== skip; }).map(function (b) {
      var s = 0, hit = []; mine.forEach(function (w) { if (b.w.indexOf(w) >= 0) { s += Math.log(1 + ideas.length / df[w]); hit.push(w); } });
      return { i: b.i, s: s / Math.sqrt(b.w.length), n: hit.length };
    }).filter(function (r) { return r.n > 1 && r.s > .55; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 3).map(function (r) { return r.i; });
  }

  /* ---- a piece: one idea as a circle. Colour is the problem, size is votes, the ring is how far it has got ---- */
  function ring(i) {
    var n = i.stage === "stopped" ? 0 : stageIx(i.stage) + 1, o = "";
    for (var k = 0; k < 5; k++) o += '<circle cx="50" cy="50" r="48.5" pathLength="100" class="' + (k < n ? "on" : "") + '" stroke-dasharray="17 83" stroke-dashoffset="' + (-(k * 20 + 1.5)) + '"/>';
    return '<svg class="ring" viewBox="0 0 100 100" aria-hidden="true">' + o + "</svg>";
  }
  function pieceClass(i) { return "piece p" + probIx(i.cat) + (i.stage === "delivered" ? " done" : i.stage === "stopped" ? " stop" : ""); }

  /* ---- voting ---- */
  function voteBox(i, big) {
    var mine = votes[i.id] || 0, left = D.votesEach - spent();
    if (!isOpen(i)) return '<p class="votes shut"><b>' + num(tally(i)) + "</b> votes when voting closed</p>";
    return '<div class="votes' + (big ? " big" : "") + '"><button class="round" data-vote="-1" data-id="' + esc(i.id) + '" aria-label="Take back a vote from ' + esc(i.name) + '"' + (mine ? "" : " disabled") + '>&minus;</button>' +
      '<span class="pips" aria-hidden="true">' + [1, 2, 3].map(function (n) { return '<i class="' + (n <= mine ? "on" : "") + '"></i>'; }).join("") + '</span>' +
      '<button class="round" data-vote="1" data-id="' + esc(i.id) + '" aria-label="Give a vote to ' + esc(i.name) + '"' + (mine < D.maxPerIdea && left > 0 ? "" : " disabled") + ">+</button>" +
      '<span class="count"><b>' + num(tally(i)) + "</b> " + (tally(i) === 1 ? "vote" : "votes") + (mine ? ", " + mine + " from you" : "") + "</span></div>";
  }
  function vote(id, by) {
    var was = votes[id] || 0, n = Math.max(0, Math.min(D.maxPerIdea, was + by)), i = find(id);
    if (n === was || !i) return;
    if (by > 0 && spent() >= D.votesEach) { toast("You have given all " + D.votesEach + " votes. Take one back to move it."); return; }
    if (n) votes[id] = n; else delete votes[id];
    S.setVotes(id, n); refresh();
    toast((by > 0 ? "Vote given to " : "Vote taken back from ") + i.name, function () { if (was) votes[id] = was; else delete votes[id]; S.setVotes(id, was); refresh(); });
  }
  function budget() {
    var left = D.votesEach - spent();
    $("#budget").innerHTML = '<span class="pips" aria-hidden="true">' + Array.apply(null, Array(D.votesEach)).map(function (_, n) { return '<i class="' + (n < left ? "on" : "") + '"></i>'; }).join("") + "</span><span>" + (left ? plural(left, "vote") + " to give" : "All votes given") + "</span>";
  }

  /* ---- the floor ---- */
  var LENS = { problem: ["Problem", "Grouped by the problem they solve"], stage: ["Stage", "Grouped by how far they have got"], lab: ["Owner", "Grouped by the Lab that runs them"], worth: ["Worth", "Value against effort: top left is worth a look first"] };
  function shown(i) {
    if (kind && i.kind !== kind) return false;
    if (person && i.by !== person && (i.delivered || []).indexOf(person) < 0) return false;
    if (q) { var hay = [i.name, i.line, i.problem, i.what, i.tech, i.by, i.lab, i.team, i.area, prob(i.cat)[1], kindName(i.kind), (i.delivered || []).join(" ")].join(" ").toLowerCase(); return q.toLowerCase().split(/\s+/).every(function (w) { return hay.indexOf(w) >= 0; }); }
    return true;
  }
  function floor() {
    var live = ideas.filter(isOpen).length, test = ideas.filter(function (i) { return i.stage === "testing"; }).length, del = ideas.filter(function (i) { return i.stage === "delivered"; }).length;
    main.innerHTML = '<section class="floor"><div class="head"><div><h1>What should we fix next?</h1><p>' + live + " ideas open for votes, " + test + " being tested, " + del + " delivered.</p></div>" +
      '<div class="seg" role="group" aria-label="Arrange the floor by">' + Object.keys(LENS).map(function (k) { return '<button data-lens="' + k + '" aria-pressed="' + (k === lens) + '">' + LENS[k][0] + "</button>"; }).join("") + "</div></div>" +
      '<div class="tools"><label class="search"><span class="vh">Search ideas</span><input id="q" type="search" placeholder="Search ideas, people, teams" value="' + esc(q) + '" autocomplete="off"></label>' +
      '<label><span class="vh">Type of innovation</span><select id="kind"><option value="">Every type</option>' + D.kinds.map(function (k) { return '<option value="' + k[0] + '"' + (k[0] === kind ? " selected" : "") + ">" + k[1] + "</option>"; }).join("") + "</select></label>" +
      '<span id="chip"></span><button class="quiet" id="aslist" aria-pressed="' + asList + '">' + (asList ? "Show the floor" : "Show as a list") + '</button><span class="lensnote" id="lensnote"></span></div>' +
      '<div id="field" class="field"></div><p class="key"><span><i class="k-size"></i>Bigger means more votes</span><span>' + '<i class="k-ring"></i>The ring fills as it moves: new, exploring, testing, deciding, delivered</span><span><i class="k-done"></i>Solid is delivered</span><span><i class="k-stop"></i>Hollow is stopped</span></p>' +
      '<p class="sample">Sample ideas, people and figures. Your changes stay in this browser. <button class="link" id="reset">Clear my changes</button></p></section>';
    var f = $("#field"); f.innerHTML = '<svg id="links" aria-hidden="true"></svg><div id="labels"></div>';
    if (!asList) ideas.forEach(function (i) { f.appendChild(makePiece(i)); });
    arrange(true); watch(f);
  }
  function makePiece(i) {
    var b = document.createElement("button"); b.className = pieceClass(i); b.dataset.open = i.id; b.id = "piece-" + i.id;
    b.innerHTML = ring(i) + '<span class="nm">' + esc(i.name) + '</span><span class="vt"></span>'; return b;
  }
  var ro = null, lastW = 0;
  function watch(f) { if (ro) ro.disconnect(); lastW = f.clientWidth; ro = new ResizeObserver(function () { if (Math.abs(f.clientWidth - lastW) > 4) { lastW = f.clientWidth; arrange(); } }); ro.observe(f); }
  function diam(i, W) { var mx = Math.max.apply(null, ideas.map(tally)) || 1, t = Math.sqrt(tally(i) / mx); if (lens === "worth") return W < 640 ? 24 + 18 * t : 68 + 46 * t; return (W < 640 ? 84 : 88) + (W < 640 ? 40 : 60) * t; }
  function groups() {
    if (lens === "problem") return D.problems.map(function (p) { return { t: p[1], s: p[2], of: ideas.filter(function (i) { return i.cat === p[0]; }) }; });
    if (lens === "stage") return D.stages.concat([["stopped", "Stopped", "And what we learned"]]).map(function (s) { return { t: s[1], s: s[2], of: ideas.filter(function (i) { return i.stage === s[0]; }) }; });
    var g = Object.keys(D.labs).map(function (l) { return { t: l, s: "", of: ideas.filter(function (i) { return i.lab === l; }) }; });
    g.forEach(function (x) { x.s = x.of.length ? plural(x.of.length, "idea") : "Nothing yet"; });
    var no = ideas.filter(function (i) { return !i.lab; }); g.push({ t: "Not owned yet", s: "Looking for a home", of: no }); return g;
  }
  /* settle circles inside a box: pull to the middle, push apart, stay inside */
  function pack(list, x, y, w, h) {
    list.sort(function (a, b) { return b.r - a.r; });
    list.forEach(function (n, k) { var a = k * 2.4, d = 12 * Math.sqrt(k); n.x = x + w / 2 + Math.cos(a) * d * 2; n.y = y + h / 2 + Math.sin(a) * d; });
    settle(list, 260, function (n) { n.x += (x + w / 2 - n.x) * .02; n.y += (y + h / 2 - n.y) * .045; n.x = Math.max(x + n.r + 3, Math.min(x + w - n.r - 3, n.x)); n.y = Math.max(y + n.r + 3, Math.min(y + h - n.r - 3, n.y)); });
  }
  function settle(list, turns, pull) {
    for (var t = 0; t < turns; t++) { list.forEach(pull); for (var a = 0; a < list.length; a++) for (var b = a + 1; b < list.length; b++) { var p = list[a], o = list[b], dx = o.x - p.x || .01, dy = o.y - p.y || .01, d = Math.sqrt(dx * dx + dy * dy), m = p.r + o.r + 7 - d; if (m > 0) { dx = dx / d * m / 2; dy = dy / d * m / 2; p.x -= dx; p.y -= dy; o.x += dx; o.y += dy; } } }
  }
  /* largest type that keeps the longest word whole inside the circle */
  function fit(name, r) { var long = Math.max.apply(null, name.split(/\s+/).map(function (w) { return w.length; })), lines = Math.ceil(name.length / Math.max(long, 9)); return Math.min(15, (r * 1.68) / (long * .59), (r * 2 - 34) / (lines * 1.16)); }
  function arrange(first) {
    var f = $("#field"); if (!f) return;
    $("#lensnote").textContent = asList ? "" : LENS[lens][1];
    $("#chip").innerHTML = person ? '<button class="chip" id="noperson">Everything ' + esc(person) + ' worked on <span aria-hidden="true">&times;</span><span class="vh">remove</span></button>' : "";
    if (asList) { listView(f); return; }
    var W = f.clientWidth, H = 0, nodes = {}, lab = "", pad = 8;
    ideas.forEach(function (i) { nodes[i.id] = { r: diam(i, W) / 2, i: i }; });
    if (lens === "worth") {
      var left = W < 640 ? 44 : 76, foot = 56; H = W < 640 ? 520 : Math.max(560, Math.min(720, innerHeight - 260)); var none = ideas.some(function (i) { return !i.size; }), sizes = D.sizes.concat(none ? [""] : []), cw = (W - left - 10) / sizes.length, lo = Math.log(700), hi = Math.log(34000), yOf = function (h) { return 34 + (H - foot - 74) * (1 - (Math.log(Math.max(750, h)) - lo) / (hi - lo)); };
      var ns = ideas.map(function (i) { var n = nodes[i.id]; n.tx = left + cw * (sizes.indexOf(i.size || "") + .5); n.ty = yOf(hours(i, i.measured)); n.x = n.tx; n.y = n.ty; return n; });
      settle(ns, 200, function (n) { n.x += (n.tx - n.x) * .06; n.y += (n.ty - n.y) * .12; n.x = Math.max(left + n.r, Math.min(W - n.r - 4, n.x)); n.y = Math.max(n.r + 6, Math.min(H - foot - n.r, n.y)); });
      [1000, 3000, 10000, 30000].forEach(function (h) { lab += '<div class="grid" style="top:' + yOf(h) + "px;left:" + left + 'px"></div><div class="ax" style="top:' + (yOf(h) - 10) + "px;width:" + (left - 8) + 'px">' + (h / 1000) + "k</div>"; });
      sizes.forEach(function (s, k) { lab += '<div class="ax x" style="top:' + (H - foot + 8) + "px;left:" + (left + cw * k) + "px;width:" + cw + 'px">' + (s || "Not sized") + "</div>"; });
      lab += '<div class="axname" style="top:' + (H - 24) + "px;left:" + left + 'px">Effort to build, T-shirt size</div><div class="axname" style="top:2px;left:' + left + 'px">Hours returned a year</div>';
    } else {
      var gs = groups(), cols = W < 620 ? 1 : W < 980 ? 2 : 3, cellW = (W - pad * (cols + 1)) / cols, y = pad;
      for (var g = 0; g < gs.length; g += cols) {
        var row = gs.slice(g, g + cols), need = Math.max.apply(null, row.map(function (c) { var a = 0, big = 0; c.of.forEach(function (i) { var r = nodes[i.id].r; a += Math.PI * (r + 6) * (r + 6); big = Math.max(big, r); }); return Math.max(a / .6 / cellW, big * 2 + 14, 70); }));
        row.forEach(function (c, k) { var x = pad + k * (cellW + pad); lab += '<div class="cell" style="left:' + x + "px;top:" + y + "px;width:" + cellW + "px;height:" + (need + 62) + 'px"><h2>' + esc(c.t) + "</h2><p>" + esc(c.s) + "</p></div>"; pack(c.of.map(function (i) { return nodes[i.id]; }), x + 4, y + 56, cellW - 8, need); });
        y += need + 62 + pad;
      }
      H = y;
    }
    f.style.height = H + "px"; $("#labels").innerHTML = lab;
    ideas.forEach(function (i, k) {
      var el = $("#piece-" + i.id), n = nodes[i.id]; if (!el) { el = makePiece(i); f.appendChild(el); }
      var on = shown(i); el.className = pieceClass(i) + (on ? "" : " off") + (fit(i.name, n.r) < 12 ? " tiny" : n.r < 52 ? " small" : "") + (openId === i.id ? " here" : "") + (votes[i.id] ? " mine" : "") + (justAdded === i.id ? " fresh" : "");
      el.tabIndex = on ? 0 : -1; $(".vt", el).textContent = num(tally(i)) + (votes[i.id] ? " ✓" : "");
      el.setAttribute("aria-label", i.name + ". " + stageName(i.stage) + ". " + plural(tally(i), "vote") + ".");
      if (first || still.matches) { el.style.transition = "none"; } else { el.style.transition = ""; el.style.transitionDelay = Math.min(k * 12, 260) + "ms"; }
      $(".nm", el).style.fontSize = fit(i.name, n.r) + "px"; el.style.width = el.style.height = n.r * 2 + "px"; el.style.transform = "translate(" + (n.x - n.r).toFixed(1) + "px," + (n.y - n.r).toFixed(1) + "px)";
      el._c = [n.x, n.y, n.r];
      if (first) { void el.offsetWidth; el.style.transition = ""; }
    });
    links();
  }
  function links() {
    var svg = $("#links"); if (!svg) return; var id = hot || openId, i = id && find(id), a = i && $("#piece-" + id); if (!a || asList) { svg.innerHTML = ""; return; }
    svg.innerHTML = related(i).map(function (r) { var b = $("#piece-" + r.id); if (!b || !b._c) return ""; var p = a._c, o = b._c, mx = (p[0] + o[0]) / 2, my = (p[1] + o[1]) / 2 - 40; return '<path d="M' + p[0] + " " + p[1] + "Q" + mx + " " + my + " " + o[0] + " " + o[1] + '"/>'; }).join("");
  }
  var relCache = {};
  function related(i) { return relCache[i.id] || (relCache[i.id] = like(textOf(i), i.id)); }
  function listView(f) {
    f.style.height = "auto";
    var rows = ideas.filter(shown).sort(function (a, b) { return tally(b) - tally(a); });
    f.innerHTML = rows.length ? '<ul class="rows">' + rows.map(function (i) {
      return '<li><button class="row" data-open="' + esc(i.id) + '"><span class="dot p' + probIx(i.cat) + (i.stage === "delivered" ? " done" : i.stage === "stopped" ? " stop" : "") + '"></span><span class="rn"><b>' + esc(i.name) + "</b><span>" + esc(i.line) + '</span></span><span class="rm">' + stageName(i.stage) + '</span><span class="rm">' + esc(i.by) + '</span><span class="rm">' + (i.team ? esc(i.team) : "Not owned yet") + '</span><span class="rm n">' + num(hours(i, i.measured)) + ' hrs</span><span class="rm n"><b>' + num(tally(i)) + "</b></span></button></li>"; }).join("") + "</ul>"
      : '<div class="empty"><h2>Nobody has suggested that yet</h2><p>That could be you.</p><a class="btn" href="#suggest">Suggest it</a></div>';
  }

  /* ---- one idea ---- */
  function room() {
    var i = find(openId); if (!i) { drawer.hidden = true; document.body.classList.remove("open"); return; }
    var ix = stageIx(i.stage), exp = hours(i), got = i.measured ? hours(i, i.measured) : 0, top = Math.max(exp, got) || 1, atts = {};
    (i.trail || []).forEach(function (t) { atts[t[1]] = t[0]; });
    var fact = function (k, v) { return v ? "<div><dt>" + k + "</dt><dd>" + v + "</dd></div>" : ""; };
    var need = (i.need || []), rel = related(i), mineNew = i.mine && i.stage === "new";
    drawer.innerHTML = '<div class="dtop"><span class="tag p' + probIx(i.cat) + '">' + esc(prob(i.cat)[1]) + "</span>" + (i.kind ? '<span class="tag plain">' + esc(kindName(i.kind)) + "</span>" : "") + '<button class="round" id="shut" aria-label="Close this idea">&times;</button></div>' +
      '<h2 tabindex="-1" id="dname">' + esc(i.name) + '</h2><p class="dline">' + esc(i.line) + "</p>" +
      (i.stage === "stopped" ? '<p class="stopnote"><b>Stopped ' + fmt(atts.stopped || i.on) + ".</b> " + esc((i.trail[i.trail.length - 1] || [])[2]) + "</p>" :
        '<ol class="track">' + D.stages.map(function (s, n) { return '<li class="' + (n < ix ? "past" : n === ix ? "now" : "") + '"' + (n === ix ? ' aria-current="step"' : "") + "><b>" + s[1] + "</b><span>" + (atts[s[0]] ? fmt(atts[s[0]]) : "") + "</span></li>"; }).join("") + "</ol>") +
      voteBox(i, true) +
      (view === "desk" ? deskForm(i) : "") +
      "<section><h3>The problem</h3><p>" + esc(i.problem) + "</p><h3>What it is</h3><p>" + esc(i.what) + "</p></section>" +
      '<section class="credits"><h3>Credits</h3><dl>' + fact("Suggested by", people([i.by]) + '<small>' + esc(i.area) + ", " + fmt(i.on) + "</small>") +
      fact(i.stage === "delivered" ? "Delivered by" : i.stage === "stopped" ? "Tested by" : "Working on it", (i.delivered || []).length ? people(i.delivered) : "<span class=\"none\">Nobody yet</span>") +
      fact("Owned by", i.lab ? esc(i.team) + "<small>" + esc(i.lab) + " Lab</small>" : '<span class="none">No Lab yet. The panel finds one at Testing.</span>') + "</dl></section>" +
      '<section><h3>' + (i.stage === "delivered" ? "What it returned" : "What it should return") + "</h3>" + (exp ? '<p class="big">' + num(got || exp) + " hours a year <span>" + money(got || exp) + "</span></p>" +
        '<p class="work">' + num(i.volume) + " times a month, " + (i.mins < 1 ? num(i.mins * 60) + " seconds" : plural(i.mins, "minute")) + " saved each time, at £" + D.rate.toFixed(2) + " an hour. " + (i.measured ? "" : "An estimate until it is measured.") + "</p>" +
        (got ? '<div class="bars"><div><span>Expected</span><i style="width:' + (exp / top * 62) + '%"></i><b>' + num(exp) + '</b></div><div class="got"><span>' + (i.stage === "delivered" ? "Measured" : "In the test") + '</span><i style="width:' + (got / top * 62) + '%"></i><b>' + num(got) + "</b></div></div>" : "") : "<p>Not sized yet. That is fine for a new idea.</p>") +
      '<dl class="mini">' + fact("Effort", esc(i.size || "Not sized") + (i.shape ? ", " + esc(i.shape) : "")) + fact("Uses", esc(i.tech)) + "</dl></section>" +
      (need.length && isOpen(i) ? '<section><h3>Help wanted</h3><ul class="need">' + need.map(function (n, k) { var on = (joined[i.id] || []).indexOf(k) >= 0; return "<li><span>" + esc(n) + '</span><button class="quiet" data-join="' + k + '" aria-pressed="' + on + '">' + (on ? "You offered" : "I can help") + "</button></li>"; }).join("") + "</ul></section>" : "") +
      '<section><h3>What happened</h3><ol class="trail">' + (i.trail || []).slice().reverse().map(function (t) { return "<li><b>" + stageName(t[1]) + "</b><time>" + fmt(t[0]) + "</time><p>" + esc(t[2]) + "</p></li>"; }).join("") + "</ol></section>" +
      '<section><h3>Build on it</h3>' + ((i.notes || []).length ? '<ul class="notes">' + i.notes.map(function (n) { return "<li><b>" + esc(n[0]) + "</b><time>" + fmt(n[1]) + "</time><p>" + esc(n[2]) + "</p></li>"; }).join("") + "</ul>" : "") +
      '<form id="noteform"><label for="note">Add a thought, a snag or a better way</label><textarea id="note" rows="2" maxlength="400"></textarea><button class="quiet">Add it</button></form></section>' +
      (rel.length ? '<section><h3>Close to this</h3><div class="rel">' + rel.map(function (r) { return '<button data-open="' + esc(r.id) + '"><span class="dot p' + probIx(r.cat) + (r.stage === "delivered" ? " done" : "") + '"></span>' + esc(r.name) + "<small>" + stageName(r.stage) + "</small></button>"; }).join("") + "</div></section>" : "") +
      (mineNew ? '<p><button class="link" id="withdraw">Withdraw my idea</button></p>' : "");
    drawer.hidden = false; document.body.classList.add("open");
  }
  function deskForm(i) {
    var opt = function (list, v) { return list.map(function (o) { var k = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(k) + '"' + (k === v ? " selected" : "") + ">" + esc(t) + "</option>"; }).join(""); };
    return '<section class="deskform"><h3>Frontier desk: decide</h3><form id="deskform"><label>Move to<select id="d-stage">' + opt(D.stages.concat([["stopped", "Stopped"]]), i.stage) + "</select></label>" +
      '<label>Owning Lab<select id="d-lab"><option value="">None yet</option>' + opt(Object.keys(D.labs), i.lab) + '</select></label><label>Owning team<select id="d-team"><option value="">None yet</option>' + opt(i.lab ? D.labs[i.lab] : [], i.team) + "</select></label>" +
      '<label>Effort<select id="d-size"><option value="">Not sized</option>' + opt(D.sizes, i.size) + '</select></label><label>Type of innovation<select id="d-kind"><option value="">Not chosen</option>' + opt(D.kinds, i.kind) + '</select></label><label class="wide">Worked on by, separated by commas<input id="d-by" value="' + esc((i.delivered || []).join(", ")) + '"></label>' +
      '<label class="wide">Minutes saved each time, measured<input id="d-meas" type="number" min="0" step="0.01" value="' + (i.measured || "") + '"></label><label class="wide">Tell ' + esc(i.by) + ' why. Everyone can read this.<textarea id="d-why" rows="3" required></textarea></label><p class="err" id="d-err" role="alert"></p><button class="btn">Save and publish the reply</button></form></section>';
  }

  /* ---- suggest: one sentence, filled in ---- */
  function suggest() {
    var v = function (k) { return esc(draft[k] || ""); }, cat = draft.cat || "";
    main.innerHTML = '<section class="suggest"><div class="write"><h1>Finish the sentence</h1><form id="sform" novalidate><p class="sentence">' +
      'When <label><span class="vh">Who does the work</span>' + grow("s-who", v("who"), "claims handlers") + '</label> <label><span class="vh">What they are doing</span>' + grow("s-doing", v("doing"), "write up a call") + "</label>, " +
      '<label><span class="vh">What goes wrong</span>' + grow("s-wrong", v("wrong"), "it takes too long and the next customer waits") + '</label>. It would be better if <label><span class="vh">Your idea</span>' + grow("s-better", v("better"), "they could say it and check a summary") + "</label>." +
      '</p><p class="sentence small">It happens about <label><span class="vh">Times a month</span><input id="s-vol" type="number" inputmode="numeric" min="0" max="10000000" placeholder="500" value="' + v("vol") + '"></label> times a month, and could save <label><span class="vh">Minutes each time</span><input id="s-min" type="number" inputmode="decimal" min="0" max="100000" step="any" placeholder="10" value="' + v("min") + '"></label> minutes each time. <span class="hint">A guess is fine. Leave it blank if you do not know.</span></p>' +
      '<fieldset><legend>What kind of problem is it?</legend><div class="chips" id="cats">' + D.problems.map(function (p, n) { return '<label class="pick p' + (n + 1) + '"><input type="radio" name="cat" value="' + p[0] + '"' + (cat === p[0] ? " checked" : "") + "><span>" + p[1] + "</span></label>"; }).join("") + '</div><p class="hint" id="cathint"></p></fieldset>' +
      '<div class="three"><label>Give it a short name<input id="s-name" maxlength="40" value="' + v("name") + '"></label><label>Your name<input id="s-by" maxlength="60" autocomplete="name" value="' + esc(draft.by || me.name || "") + '"></label><label>Your area<select id="s-area">' + D.areas.map(function (a) { return "<option" + ((draft.area || me.area) === a ? " selected" : "") + ">" + a + "</option>"; }).join("") + "</select></label></div>" +
      '<p class="err" id="s-err" role="alert"></p><button class="btn" id="s-send">Put it on the floor</button> <span class="hint">The Frontier panel replies within ' + D.replyDays + " working days, whatever the answer. Please leave out customer details.</span></form></div>" +
      '<div class="preview" aria-live="polite"><div id="pv"></div><div id="near"></div></div></section>';
    $$(".grow").forEach(size); preview();
  }
  function grow(id, val, ph) { return '<textarea class="grow" id="' + id + '" rows="1" maxlength="240" placeholder="' + ph + '">' + val + "</textarea>"; }
  function size(t) {
    var m = $("#measure") || document.body.appendChild(Object.assign(document.createElement("span"), { id: "measure" })), max = t.closest("form").clientWidth - 26; m.style.font = getComputedStyle(t).font; m.textContent = t.value || t.placeholder;
    t.style.width = Math.min(max, m.getBoundingClientRect().width + 22) + "px"; t.style.height = "auto"; t.style.height = t.scrollHeight + "px";
  }
  var HINT = { slow: "slow long time takes hour minutes type typing rekey manual", rework: "error wrong mistake twice again redo correct duplicate rework", find: "find search look where answer document know ask", wait: "customer customers wait waiting call calls family letter reply", risk: "risk control audit breach miss missed fail fraud check", blind: "guess decide decision report number data measure forecast know" };
  function guess(t) { var w = words(t), best = "", n = 0; Object.keys(HINT).forEach(function (k) { var h = words(HINT[k]), s = w.filter(function (x) { return h.indexOf(x) >= 0; }).length; if (s > n) { n = s; best = k; } }); return best; }
  function readDraft() {
    var g = function (id) { var e = $("#" + id); return e ? e.value.trim() : ""; }, c = $("input[name=cat]:checked");
    draft = { who: g("s-who"), doing: g("s-doing"), wrong: g("s-wrong"), better: g("s-better"), vol: g("s-vol"), min: g("s-min"), name: g("s-name"), by: g("s-by"), area: g("s-area"), cat: c ? c.value : "" }; return draft;
  }
  function preview() {
    var d = readDraft(), text = [d.who, d.doing, d.wrong, d.better, d.name].join(" "), auto = d.cat ? "" : guess(d.wrong + " " + d.doing), c = d.cat || auto || "slow", filled = [d.who, d.doing, d.wrong, d.better, d.name].filter(Boolean).length, h = (+d.vol || 0) * (+d.min || 0) / 5, px = 120 + filled * 20 + Math.min(60, Math.sqrt(h) / 2);
    $("#cathint").textContent = auto ? "Sounds like “" + prob(auto)[1] + "”. Choose another if that is wrong." : "";
    $("#pv").innerHTML = '<div class="piece still p' + probIx(c) + (filled < 4 ? " ghost" : "") + '" style="width:' + px + "px;height:" + px + 'px">' + ring({ stage: "new" }) + '<span class="nm">' + (esc(d.name || d.better.slice(0, 40)) || "Your idea") + "</span></div>" + (h ? '<p class="big">' + num(h) + " hours a year <span>" + money(h) + '</span></p><p class="hint">About ' + (h / D.fteHours < .1 ? "less than a tenth of one" : (h / D.fteHours).toFixed(1)) + " colleague’s working year.</p>" : '<p class="hint">It takes shape as you write.</p>');
    var near = words(text).length > 3 ? like(text, "") : [];
    $("#near").innerHTML = near.length ? "<h2>Is it one of these?</h2><ul>" + near.map(function (i) { return '<li><button class="rowb" data-open="' + esc(i.id) + '"><span class="dot p' + probIx(i.cat) + (i.stage === "delivered" ? " done" : i.stage === "stopped" ? " stop" : "") + '"></span><span><b>' + esc(i.name) + "</b><small>" + stageName(i.stage) + " · " + esc(i.line) + "</small></span></button>" + (isOpen(i) ? '<button class="quiet" data-vote="1" data-id="' + esc(i.id) + '">Give it a vote</button>' : "") + "</li>"; }).join("") + "</ul>" : "";
  }
  function send() {
    var d = readDraft(), miss = [["wrong", "what goes wrong"], ["better", "what would be better"], ["name", "a short name"], ["by", "your name"]].filter(function (m) { return !d[m[0]]; });
    if (miss.length) { $("#s-err").textContent = "Still to add: " + miss.map(function (m) { return m[1]; }).join(", ") + "."; $({ wrong: "#s-wrong", better: "#s-better", name: "#s-name", by: "#s-by" }[miss[0][0]]).focus(); return; }
    var cap = function (t) { t = t.replace(/[.\s]+$/, ""); return t.charAt(0).toUpperCase() + t.slice(1) + "."; }, id = "i" + Date.now().toString(36);
    var idea = { id: id, mine: true, name: d.name, line: cap(d.better), problem: cap((d.who || d.doing ? "When " + [d.who || "we", d.doing].filter(Boolean).join(" ") + ", " : "") + d.wrong), what: cap("It would be better if " + d.better), cat: d.cat || guess(d.wrong + " " + d.doing) || "slow", kind: "", tech: "", area: d.area, by: d.by, on: now(), stage: "new", lab: "", team: "", delivered: [], size: "", shape: "", volume: +d.vol || 0, mins: +d.min || 0, votes: 0, need: [], trail: [[now(), "new", "Suggested"]], notes: [] };
    ideas.push(idea); relCache = {}; me = { name: d.by, area: d.area }; draft = {}; justAdded = id; lens = "problem"; q = kind = person = ""; asList = false;
    S.saveIdea(idea); S.setMine("me", me); S.setMine("draft", {}); location.hash = "idea-" + id;
    toast(d.name + " is on the floor. The panel replies within " + D.replyDays + " working days.");
  }

  /* ---- head to head ---- */
  var pair = null, told = null, rounds = 0;
  function pairKey(a, b) { return [a.id, b.id].sort().join("|"); }
  function nextPair() {
    var pool = ideas.filter(function (i) { return i.stage === "new" || i.stage === "exploring"; }), all = [];
    for (var a = 0; a < pool.length; a++) for (var b = a + 1; b < pool.length; b++) if (!picks[pairKey(pool[a], pool[b])]) all.push([pool[a], pool[b]]);
    if (!all.length) return null; var p = all[Math.floor(Math.random() * all.length)]; return Math.random() < .5 ? p : [p[1], p[0]];
  }
  function wins(i) { var w = i.won || 0, n = i.seen || 0; Object.keys(picks).forEach(function (k) { if (k.split("|").indexOf(i.id) >= 0) { n++; if (picks[k] === i.id) w++; } }); return [w, n || 1]; }
  function ranking() { var s = {}; Object.keys(picks).forEach(function (k) { k.split("|").forEach(function (id) { s[id] = s[id] || [0, 0]; s[id][1]++; if (picks[k] === id) s[id][0]++; }); }); return Object.keys(s).map(find).filter(function (i) { return i && isOpen(i) && s[i.id][0]; }).sort(function (a, b) { return s[b.id][0] / s[b.id][1] - s[a.id][0] / s[a.id][1] || s[b.id][0] - s[a.id][0]; }).slice(0, 5); }
  function h2h() {
    if (!pair && !told) pair = nextPair();
    var top = ranking(), n = Object.keys(picks).length;
    var side = function (i, k) {
      var w = wins(i), win = told === i.id;
      return '<button class="side p' + probIx(i.cat) + (told ? win ? " win" : " lose" : "") + '" data-pick="' + esc(i.id) + '"' + (told ? " disabled" : "") + '><span class="sk">' + esc(prob(i.cat)[1]) + "</span><b>" + esc(i.name) + "</b><span>" + esc(i.problem) + '</span><span class="sw">' + (hours(i) ? num(hours(i)) + " hours a year" : "Not sized yet") + "</span>" + (told ? '<span class="pc">' + Math.round(100 * w[0] / w[1]) + "%<small>" + (w[1] === 1 ? "first time anyone has compared it" : "picked in " + num(w[0]) + " of " + num(w[1]) + " comparisons") + "</small></span>" : '<span class="go">Test this first</span>') + "</button>";
    };
    main.innerHTML = '<section class="h2h"><div class="head"><div><h1>Which would you test first?</h1><p>Quick choices help the panel see what people really want. They are separate from your votes.</p></div><p class="done">' + (n ? plural(n, "choice") + " made" : "") + "</p></div>" +
      (pair ? '<div class="arena">' + side(pair[0], 0) + side(pair[1], 1) + '</div><p class="under">' + (told ? '<button class="btn" id="nextpair">Next pair</button>' : '<button class="quiet" id="skip">Too close to call</button><span class="hint keys">Or use the left and right arrow keys</span>') + "</p>" : '<div class="empty"><h2>You have compared every pair</h2><p>Come back when new ideas arrive.</p></div>') +
      (top.length ? '<section class="rank"><h2>Your order so far</h2><ol>' + top.map(function (i) { return '<li><button class="rowb" data-open="' + esc(i.id) + '"><span class="dot p' + probIx(i.cat) + '"></span><b>' + esc(i.name) + "</b></button>" + voteBox(i) + "</li>"; }).join("") + "</ol></section>" : "") + "</section>";
  }
  function pick(id) { if (!pair || told) return; told = id; picks[pairKey(pair[0], pair[1])] = id; S.setPick(pairKey(pair[0], pair[1]), id); h2h(); var b = $("#nextpair"); if (b) b.focus({ preventScroll: true }); }
  function moveOn() { pair = nextPair(); told = null; h2h(); }

  /* ---- delivered ---- */
  function delivered() {
    var del = ideas.filter(function (i) { return i.stage === "delivered"; }).sort(function (a, b) { return a.live < b.live ? 1 : -1; }), stop = ideas.filter(function (i) { return i.stage === "stopped"; });
    var hrs = del.reduce(function (n, i) { return n + hours(i, i.measured); }, 0), wk = del.map(function (i) { return Math.round((day(i.live) - day(i.on)) / 6048e5); }).sort(function (a, b) { return a - b; }), top = Math.max.apply(null, del.map(function (i) { return Math.max(hours(i), hours(i, i.measured)); }).concat([1]));
    main.innerHTML = '<section class="delivered"><h1>Someone said it. Now it runs.</h1><div class="figs"><p><b>' + num(hrs) + "</b> hours returned a year, measured after go-live</p><p><b>" + money(hrs) + "</b> a year, counted the way Finance agreed</p><p><b>" + (wk[Math.floor(wk.length / 2)] || 0) + " weeks</b> from suggestion to live, typically</p></div>" +
      '<ul class="relay">' + del.map(function (i) {
        return '<li class="p' + probIx(i.cat) + '"><button class="rt" data-open="' + esc(i.id) + '"><b>' + esc(i.name) + "</b><span>" + esc(i.line) + '</span></button><ol class="hand"><li><small>Suggested by</small>' + people([i.by]) + "<time>" + fmt(i.on) + "</time></li><li><small>Delivered by</small>" + people(i.delivered) + "<time>" + fmt(i.live) + "</time></li><li><small>Lives with</small><span>" + esc(i.team) + "</span><time>" + esc(i.lab) + '</time></li></ol><div class="bars"><div><span>Expected</span><i style="width:' + (hours(i) / top * 58) + '%"></i><b>' + num(hours(i)) + '</b></div><div class="got"><span>Measured</span><i style="width:' + (hours(i, i.measured) / top * 58) + '%"></i><b>' + num(hours(i, i.measured)) + "</b></div></div></li>"; }).join("") + "</ul>" +
      (stop.length ? '<section class="stopped"><h2>Stopped, and worth it</h2><p>Finding out early is a result too. Each of these saved us from building the wrong thing.</p><div>' + stop.map(function (i) { return '<button data-open="' + esc(i.id) + '"><b>' + esc(i.name) + "</b><span>" + esc((i.trail[i.trail.length - 1] || [])[2]) + "</span></button>"; }).join("") + "</div></section>" : "") + "</section>";
  }

  /* ---- the Frontier desk ---- */
  function desk() {
    var wait = ideas.filter(function (i) { return i.stage === "new"; }).sort(function (a, b) { return a.on < b.on ? -1 : 1; }), flight = ideas.filter(function (i) { return ["exploring", "testing", "deciding"].indexOf(i.stage) >= 0; }), eff = { XS: 1, S: 2, M: 4, L: 8, XL: 16 };
    var next = ideas.filter(function (i) { return isOpen(i) && i.stage !== "testing" && hours(i) && i.size; }).sort(function (a, b) { return hours(b) / eff[b.size] - hours(a) / eff[a.size]; }).slice(0, 3);
    var row = function (i, last) { return '<li><button class="row" data-open="' + esc(i.id) + '"><span class="dot p' + probIx(i.cat) + '"></span><span class="rn"><b>' + esc(i.name) + "</b><span>" + esc(i.by) + ", " + esc(i.area) + '</span></span><span class="rm">' + stageName(i.stage) + '</span><span class="rm n"><b>' + num(tally(i)) + "</b> votes</span>" + last + "</button></li>"; };
    main.innerHTML = '<section class="desk"><h1>' + (wait.length ? plural(wait.length, "idea") + (wait.length === 1 ? " is" : " are") + " waiting for a reply" : "Every idea has a reply") + '</h1><p class="hint">For the Frontier panel. Open an idea to move it, give it an owner and say why. In live use only the panel sees this page.</p>' +
      '<ul class="rows">' + wait.map(function (i) { var left = D.replyDays - workdays(i.on, now()); return row(i, '<span class="rm due ' + (left < 0 ? "late" : left < 3 ? "soon" : "") + '">' + (left < 0 ? plural(-left, "working day") + " late" : left === 0 ? "Due today" : plural(left, "working day") + " left") + "</span>"); }).join("") + "</ul>" +
      "<h2>Most return for the effort</h2><p class=\"hint\">Hours a year against T-shirt size, for ideas not yet in test.</p><ul class=\"rows\">" + next.map(function (i) { return row(i, '<span class="rm n">' + num(hours(i)) + " hrs, " + esc(i.size) + "</span>"); }).join("") + "</ul>" +
      "<h2>In flight</h2><ul class=\"rows\">" + flight.sort(function (a, b) { return stageIx(b.stage) - stageIx(a.stage); }).map(function (i) { var t = i.trail[i.trail.length - 1]; return row(i, '<span class="rm">since ' + fmt(t[0]) + "</span>"); }).join("") + "</ul></section>";
  }
  function decide() {
    var i = find(openId), g = function (id) { return $("#" + id).value.trim(); }, st = g("d-stage"), why = g("d-why"), err = "";
    if (!why) err = "Say why. The person who suggested it reads this first."; else if (st === "delivered" && !(g("d-lab") && g("d-team"))) err = "A delivered idea needs an owning Lab and team."; else if (st === "delivered" && !g("d-meas")) err = "Add the measured minutes, so the return is real and not an estimate.";
    if (err) { $("#d-err").textContent = err; return; }
    var was = JSON.parse(JSON.stringify(i)); i.stage = st; i.lab = g("d-lab"); i.team = g("d-team"); i.size = g("d-size"); i.kind = g("d-kind"); i.delivered = g("d-by").split(",").map(function (s) { return s.trim(); }).filter(Boolean); i.measured = +g("d-meas") || undefined;
    if (st === "delivered") i.live = now(); i.trail.push([now(), st, why]); S.saveIdea(i); refresh();
    toast(i.name + " is now " + stageName(st).toLowerCase() + ". " + i.by + " can see why.", function () { ideas[ideas.indexOf(i)] = was; S.saveIdea(was); refresh(); });
  }

  /* ---- plumbing ---- */
  var tt, said = 0;
  function toast(t, undo) { clearTimeout(tt); said = Date.now(); toastEl.textContent = t + " "; if (undo) { var b = document.createElement("button"); b.textContent = "Undo"; b.onclick = function () { undo(); toastEl.className = "toast"; }; toastEl.appendChild(b); } toastEl.className = "toast show"; tt = setTimeout(function () { toastEl.className = "toast"; }, 7000); }
  var VIEWS = { floor: floor, "head-to-head": h2h, delivered: delivered, desk: desk, suggest: suggest };
  function draw() { VIEWS[view](); }
  function refresh() {
    budget(); var y = drawer.scrollTop, a = document.activeElement, key = a && a.dataset && a.dataset.vote ? [a.dataset.id, a.dataset.vote, drawer.contains(a)] : null;
    if (view === "floor") arrange(); else if (view === "suggest") { readDraft(); preview(); } else draw();
    if (openId) { room(); drawer.scrollTop = y; }
    if (key) { var b = $$("[data-vote]", key[2] ? drawer : main).filter(function (x) { return x.dataset.id === key[0] && x.dataset.vote === key[1]; })[0]; if (b) (b.disabled ? b.parentNode.querySelector("button:not(:disabled)") || b : b).focus({ preventScroll: true }); }
  }
  function route() {
    var h = location.hash.slice(1) || "floor", v = view;
    if (h.indexOf("idea-") === 0) { openId = h.slice(5); if (!find(openId)) { openId = ""; h = "floor"; } else if (!v) v = "floor"; if (justAdded === openId) v = "floor"; }
    if (h.indexOf("idea-") !== 0) { openId = ""; v = VIEWS[h] ? h : v || "floor"; }
    var changed = v !== view; view = v; $$("[data-nav]").forEach(function (a) { if (a.dataset.nav === view) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    document.body.dataset.view = view; budget(); room(); if (changed) { if (Date.now() - said > 600) toastEl.className = "toast"; draw(); scrollTo(0, 0); } else if (view === "floor") arrange();
    if (openId) { drawer.scrollTop = 0; $("#dname").focus({ preventScroll: true }); }
  }
  function close() { var id = openId; location.hash = view; setTimeout(function () { var p = $("#piece-" + id); if (p) p.focus({ preventScroll: true }); }, 30); }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("button, a"); if (!t) return; var d = t.dataset;
    if (d.vote) { vote(d.id, +d.vote); return; }
    if (d.open) { location.hash = "idea-" + d.open; return; }
    if (d.lens) { lens = d.lens; asList = false; $$("[data-lens]").forEach(function (b) { b.setAttribute("aria-pressed", b === t); }); if ($("#labels")) { $("#aslist").textContent = "Show as a list"; arrange(); } else floor(); return; }
    if (d.person) { person = d.person; q = kind = ""; if (view !== "floor") { view = ""; } location.hash = "floor"; if (view === "floor") floor(); return; }
    if (d.pick) { pick(d.pick); return; }
    if (d.join) { var a = joined[openId] = (joined[openId] || []).slice(), k = +d.join, x = a.indexOf(k); if (x >= 0) a.splice(x, 1); else a.push(k); S.setMine("joined", joined); var y = drawer.scrollTop; room(); drawer.scrollTop = y; $('[data-join="' + k + '"]').focus({ preventScroll: true }); return; }
    switch (t.id) {
      case "shut": close(); break;
      case "aslist": asList = !asList; floor(); $("#aslist").focus(); break;
      case "noperson": person = ""; arrange(); $("#q").focus(); break;
      case "nextpair": moveOn(); break;
      case "skip": picks[pairKey(pair[0], pair[1])] = "tie"; S.setPick(pairKey(pair[0], pair[1]), "tie"); moveOn(); break;
      case "reset": S.reset().then(boot).then(function () { toast("Your changes are cleared."); }); break;
      case "withdraw": var gone = find(openId); ideas = ideas.filter(function (i) { return i !== gone; }); delete votes[gone.id]; S.removeIdea(gone.id); relCache = {}; var el = $("#piece-" + gone.id); if (el) el.remove(); location.hash = view; toast(gone.name + " is withdrawn.", function () { ideas.push(gone); S.saveIdea(gone); refresh(); }); break;
    }
  });
  document.addEventListener("input", function (e) {
    if (e.target.id === "q") { q = e.target.value; arrange(); }
    if (e.target.id === "kind") { kind = e.target.value; arrange(); }
    if (e.target.classList.contains("grow")) size(e.target);
    if (e.target.closest("#sform")) { preview(); S.setMine("draft", draft); $("#s-err").textContent = ""; }
    if (e.target.id === "d-lab") $("#d-team").innerHTML = '<option value="">None yet</option>' + (D.labs[e.target.value] || []).map(function (t) { return "<option>" + esc(t) + "</option>"; }).join("");
  });
  document.addEventListener("submit", function (e) {
    e.preventDefault();
    if (e.target.id === "sform") send();
    if (e.target.id === "deskform") decide();
    if (e.target.id === "noteform") { var t = $("#note").value.trim(), i = find(openId); if (!t) return; i.notes = (i.notes || []).concat([[me.name || "You", now(), t]]); S.saveIdea(i); var y = drawer.scrollTop; room(); drawer.scrollTop = y; toast("Added. " + i.by + " will see it."); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && openId) { close(); return; }
    if (e.target.matches("input,textarea,select")) { if (e.key === "Enter" && e.target.classList.contains("grow")) e.preventDefault(); return; }
    if (view === "head-to-head" && !openId && pair) { if (e.key === "ArrowLeft" && !told) pick(pair[0].id); else if (e.key === "ArrowRight" && !told) pick(pair[1].id); else if (e.key === "ArrowRight" && told) moveOn(); }
  });
  ["pointerover", "focusin"].forEach(function (n) { document.addEventListener(n, function (e) { var p = e.target.closest && e.target.closest(".field .piece"), id = p ? p.dataset.open : ""; if (id !== hot) { hot = id; links(); } }); });
  addEventListener("hashchange", route);
  function boot() { return S.load().then(function (s) { ideas = s.ideas; votes = s.votes; picks = s.picks; joined = s.joined; me = s.me; draft = s.draft; relCache = {}; pair = told = null; view = ""; route(); }); }
  boot();
})();
