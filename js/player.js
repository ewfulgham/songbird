/* =====================================================================
   PLAYER VIEW: join the DM's room with a code, pick a hero, then:
   Sheet (tap to roll, tap off spell slots and uses), Clues (shared clue
   board, intel cards, handouts), Dice, secret Notes with the DM, and
   Lore ideas for the country (they go to the DM's inbox).
   Only hero names are stored: no real names, no photos.
   ===================================================================== */
(function () {
  "use strict";
  var E = OP.esc, $ = function (s, r) { return (r || document).querySelector(s); };
  var app = $("#papp");

  /* ---------- this device's own little memory ---------- */
  // Test mode: every tab is its own "device", so keep it per tab.
  function bag() { try { return OP.Sync.backend() === "local" ? window.sessionStorage : window.localStorage; } catch (e) { return null; } }
  var PKEY = "op-songbird.player.v1";
  function loadMe() { try { return JSON.parse((bag() && bag().getItem(PKEY)) || "null") || {}; } catch (e) { return {}; } }
  var me = loadMe();
  me.sent = me.sent || []; me.rolls = me.rolls || []; me.seenHo = me.seenHo || {}; me.tab = me.tab || "sheet"; me.mode = me.mode || "";
  me.dice = me.dice || { n: 1, d: 20, mod: 0 };
  function saveMe() { try { bag() && bag().setItem(PKEY, JSON.stringify(me)); } catch (e) { /* private mode: fine */ } }

  var room = null, offs = [], beat = null, D = { meta: null, hp: {}, board: {}, handouts: {}, meters: null, notes: {}, sheet: {}, players: {} };
  var screen = "join", err = "", cacheT = null, fromCache = false;
  // A copy of the last game data, so a reload with patchy Wi-Fi still shows the sheet.
  function keepCache() {
    clearTimeout(cacheT);
    cacheT = setTimeout(function () { me.cache = { code: me.code, meta: D.meta, hp: D.hp, board: D.board, meters: D.meters, sheet: D.sheet }; saveMe(); }, 400);
  }
  function useCache(code) {
    var c = me.cache;
    if (!c || c.code !== code || !c.meta || typeof me.slot !== "number") return false;
    D.meta = c.meta; D.hp = c.hp || {}; D.board = c.board || {}; D.meters = c.meters || null; D.sheet = c.sheet || {};
    if (D.meta.country) OP.Country._cache = { answers: D.meta.country.answers || {}, flag: D.meta.country.flag || "" };
    fromCache = true; screen = "main"; render(); return true;
  }

  function show(html) { app.innerHTML = html; }
  function sheet() { var p = D.meta && D.meta.party && D.meta.party[me.slot]; return p ? OP.Sheet.build(p.ch, D.meta.level || 1) : null; }
  // Heroes go by their hero names (from the DM's party). The name a player types when
  // picking is their own first name: the DM sees it in the Players tab, and the room
  // (with it) is deleted when the DM closes the game.
  function heroName(i) { var p = D.meta && D.meta.party[i]; if (!p) return "?"; return p.name || CHARACTERS[p.ch].nick; }
  function myHero() { return typeof me.slot === "number" && D.meta && D.meta.party[me.slot] ? heroName(me.slot) : (me.hero || ""); }
  function myTag() { return me.player || myHero(); }

  /* ================= JOIN ================= */
  function joinScreen() {
    screen = "join";
    show('<div class="pjoin"><div class="pbrand">OPERATION SONGBIRD</div><div class="psub">Agent field kit</div>' +
      '<label for="codeIn">Room code from the DM\'s screen</label>' +
      '<input id="codeIn" class="codein" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" inputmode="text" value="' + E(me.code || "") + '" placeholder="ABCDEF">' +
      '<button class="btn primary big" data-a="join">Join the game</button>' + (err ? '<p class="perr">' + err + "</p>" : "") +
      (OP.Sync.backend() === "local" ? '<p class="pnote">Test mode: this works in another tab of the same browser as the DM tool.</p>' : "") + "</div>");
    var inp = $("#codeIn");
    inp.addEventListener("input", function () { inp.value = OP.Sync.cleanCode(inp.value); });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") join(inp.value); });
  }
  function join(code) {
    code = OP.Sync.cleanCode(code); err = "";
    if (code.length !== OP.Sync.CODE_LEN) { err = "The code has " + OP.Sync.CODE_LEN + " letters."; return joinScreen(); }
    OP.Sync.open(code).then(function (r) {
      return r.once("meta").then(function (meta) {
        if (!meta || !meta.open) { r.close(); err = "No open game with the code " + E(code) + ". Check the DM's screen."; return joinScreen(); }
        if (room && room !== r) leave(true);
        room = r; me.code = code; saveMe(); listen();
        return r.once("players/" + r.uid).then(function (p) {
          if (p && typeof p.slot === "number") { me.slot = p.slot; screen = "main"; heartbeat(); render(); }
          else { screen = "pick"; render(); }
        });
      });
    }, function () {
      // Offline but we know this game: keep showing the saved sheet and keep trying.
      if (useCache(code)) { setTimeout(function () { if (!room) join(code); }, 8000); return; }
      err = "Couldn't reach the game. Check the internet and try again."; joinScreen();
    });
  }
  function leave(quiet) {
    offs.forEach(function (f) { f(); }); offs = []; clearInterval(beat);
    if (room) room.close(); room = null;
    if (!quiet) { delete me.slot; saveMe(); }
  }
  function pickScreen() {
    var party = (D.meta && D.meta.party) || [];
    show('<div class="ppick"><h1>Who are you playing?</h1><div class="pcards">' + party.map(function (p, i) {
      var C = CHARACTERS[p.ch], taken = Object.keys(D.players).some(function (u) { var q = D.players[u]; return u !== room.uid && q && q.slot === i && q.seen && room.now() - q.seen < OP.Sync.ONLINE_MS; });
      return '<button class="pcard' + (taken ? " taken" : "") + (me.slot === i ? " on" : "") + '" data-a="pick" data-i="' + i + '"><span class="pc-l">' + E(p.label) + "</span><b>" + E(C.nick) + "</b><span>" + E(C.race + " " + C.cls) + "</span>" + (taken ? '<span class="pc-t">already playing</span>' : "") + "</button>";
    }).join("") + "</div>" +
      (typeof me.pickI === "number" ? '<div class="pname"><label for="heroIn">Who\'s playing ' + E(heroName(me.pickI)) + '?</label><input id="heroIn" maxlength="30" autocomplete="off" value="' + E(me.player || "") + '" placeholder="Your real name">' +
        '<p class="pnote">First name only, please. Only the DM sees it.</p><button class="btn primary big" data-a="iam">That\'s me!</button></div>' : "") +
      '<button class="btn small plink" data-a="away">Use a different code</button></div>');
    var hi = $("#heroIn"); if (hi) { hi.focus(); hi.addEventListener("keydown", function (e) { if (e.key === "Enter") iam(); }); }
  }
  function iam() {
    var i = me.pickI, nm = ($("#heroIn").value || "").trim().slice(0, 30);
    me.slot = i; me.player = nm; me.hero = heroName(i); delete me.pickI; saveMe();
    room.set("players/" + room.uid, { slot: i, hero: myTag(), seen: room.now() });
    screen = "main"; heartbeat(); render();
  }
  function heartbeat() {
    clearInterval(beat);
    var ping = function () { if (room && screen === "main") room.update("players/" + room.uid, { slot: me.slot, hero: myTag(), seen: room.now() }); };
    ping(); beat = setInterval(ping, OP.Sync.HEARTBEAT_MS);
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && room && screen === "main") heartbeat(); });

  /* ================= LISTEN ================= */
  function listen() {
    var u = room.uid; fromCache = false;
    offs.push(room.on("meta", function (v) {
      D.meta = v;
      if (v && v.country) OP.Country._cache = { answers: v.country.answers || {}, flag: v.country.flag || "" };
      if (!v || v.open === false) { screen = "closed"; render(); return; }
      if (screen === "closed") screen = typeof me.slot === "number" ? "main" : "pick";   // a false alarm: the room is still there
      keepCache(); render();
    }));
    offs.push(room.on("players", function (v) {
      D.players = v || {};
      if (screen === "main" && !D.players[u]) { screen = "pick"; delete me.slot; saveMe(); }   // the DM freed this hero
      if (screen !== "main") render(); else headerOnly();
    }));
    offs.push(room.on("hp", function (v) {
      var mine = JSON.stringify((D.hp || {})[me.slot]); D.hp = v || {}; keepCache();
      if (screen === "main") { if (me.tab === "sheet" && mine !== JSON.stringify(D.hp[me.slot])) render(); else headerOnly(); }
    }));
    offs.push(room.on("board", function (v) { D.board = v || {}; keepCache(); if (screen === "main" && me.tab === "clues") render(); }));
    offs.push(room.on("meters", function (v) { D.meters = v; keepCache(); if (screen === "main") headerOnly(); }));
    offs.push(room.on("notes/" + u, function (v) { D.notes = v || {}; if (screen === "main") { if (me.tab === "notes") { me.readDm = Date.now(); saveMe(); } render(); } }));
    offs.push(room.on("sheets/" + u, function (v) { D.sheet = v || {}; keepCache(); if (screen === "main" && me.tab === "sheet") render(); }));
    offs.push(room.on("handouts", function (v) {
      D.handouts = v || {};
      var fresh = Object.keys(D.handouts).filter(function (id) { return hoAt(id) && hoAt(id) !== me.seenHo[id]; })
        .sort(function (a, b) { return hoAt(b) - hoAt(a); });
      Object.keys(me.seenHo).forEach(function (id) { if (!D.handouts[id]) delete me.seenHo[id]; });
      if (fresh.length && screen === "main") { fresh.forEach(function (id) { me.seenHo[id] = hoAt(id); }); saveMe(); openHandout(fresh[0]); }
      if (openHo && !D.handouts[openHo]) closeHandout();
      if (screen === "main" && me.tab === "clues") render();
    }));
  }

  /* ================= MAIN ================= */
  var TABS = [["sheet", "Sheet", "📜"], ["clues", "Clues", "🔍"], ["dice", "Dice", "🎲"], ["notes", "Notes", "✉️"], ["lore", "Lore", "🏰"]];
  function unreadDm() { var t = me.readDm || 0; return Object.keys(D.notes).filter(function (k) { var n = D.notes[k]; return n && n.from === "dm" && (n.at || 0) > t; }).length; }
  function partyStrip() {
    var party = (D.meta && D.meta.party) || [];
    return '<div class="pparty">' + party.map(function (p, i) {
      var h = D.hp[i] || { hp: 0, max: 1 }, pct = Math.max(0, Math.min(100, Math.round(100 * h.hp / (h.max || 1))));
      return '<div class="pp' + (i === me.slot ? " me" : "") + (h.hp <= 0 ? " down" : "") + '"><div class="pp-n">' + E(heroName(i)) + '</div><div class="hpbar"><i style="width:' + pct + '%"></i></div><div class="pp-hp">' + h.hp + "/" + h.max + "</div></div>";
    }).join("") + "</div>";
  }
  function metersHTML() {
    var m = D.meters, s = (D.meta && D.meta.show) || {}, out = "";
    if (!m) return "";
    if (s.alert) out += '<div class="pmeter"><b>ALERT ' + m.alert + "/6</b> " + E(m.alertText || "") + "</div>";
    if (s.clock && m.clockText) out += '<div class="pmeter clock"><b>🕰 ' + E(m.clockText) + "</b> " + E(m.clockEvent || "") + "</div>";
    return out;
  }
  function headHTML() {
    return '<header class="phead"><div class="ph-top"><div><div class="ph-hero">' + E(myHero()) + '</div><div class="ph-sub">' + (me.player && me.player !== myHero() ? "Played by " + E(me.player) + " · " : "") + 'Room ' + E(room ? room.code : (me.code || "")) + " · level " + ((D.meta && D.meta.level) || 1) + (!room || (room.online && !room.online()) ? ' <span class="poff">reconnecting...</span>' : "") + '</div></div><button class="btn small" data-a="menu" aria-label="Menu">☰</button></div>' +
      partyStrip() + metersHTML() + "</header>";
  }
  function headerOnly() { var h = $(".phead"); if (h) h.outerHTML = headHTML(); else render(); }
  function render() {
    if (screen === "join") return joinScreen();
    if (screen === "closed") return show('<div class="pjoin"><div class="pbrand">GAME OVER (FOR NOW)</div><p>The DM closed the room. Thanks for playing, agent!</p><button class="btn primary big" data-a="away">Join another game</button></div>');
    if (!D.meta) return show('<div class="pjoin"><p>Connecting...</p></div>');
    if (screen === "pick" || typeof me.slot !== "number" || !D.meta.party[me.slot]) { screen = "pick"; return pickScreen(); }
    // keep what the player is typing and which sections are open
    var keep = {}, act = document.activeElement && document.activeElement.id;
    ["noteIn", "loreIn"].forEach(function (id) { var el = document.getElementById(id); if (el) keep[id] = el.value; });
    var opened = Array.prototype.map.call(document.querySelectorAll(".pmain details"), function (d) { return d.open; });
    var y = window.scrollY, body = { sheet: sheetHTML, clues: cluesHTML, dice: diceHTML, notes: notesHTML, lore: loreHTML }[me.tab]();
    var n = unreadDm();
    show(headHTML() + '<main class="pmain">' + body + "</main>" +
      '<nav class="ptabs">' + TABS.map(function (t) { return '<button class="' + (me.tab === t[0] ? "on" : "") + '" data-a="tab" data-t="' + t[0] + '">' + t[1] + (t[0] === "notes" && n ? '<i class="pbadge">' + n + "</i>" : "") + "</button>"; }).join("") + "</nav>" +
      (popHTML ? popHTML : ""));
    Object.keys(keep).forEach(function (id) { var el = document.getElementById(id); if (el) el.value = keep[id]; });
    Array.prototype.forEach.call(document.querySelectorAll(".pmain details"), function (d, i) { if (opened[i]) d.open = true; });
    if (act && document.getElementById(act)) document.getElementById(act).focus();
    window.scrollTo(0, y); after();
  }
  function after() {
    var ni = $("#noteIn"); if (ni) ni.addEventListener("keydown", function (e) { if (e.key === "Enter") sendNote(); });
    var ms = $(".pmsgs"); if (ms) ms.scrollTop = ms.scrollHeight;
    var lb = $("#loreIn"); if (lb && me.loreDraft && !lb.value) lb.value = me.loreDraft;
    if (lb) lb.addEventListener("input", function () { me.loreDraft = lb.value; saveMe(); });
  }

  /* ---------- Sheet ---------- */
  var ABN = { str: "STR", dex: "DEX", con: "CON", int: "INT", wis: "WIS", cha: "CHA" };
  function pips(n, used, act, key) {
    var s = ""; for (var i = 0; i < n; i++) s += '<button class="pip' + (i < used ? " used" : "") + '" data-a="' + act + '" data-k="' + E(key) + '" data-i="' + i + '" aria-label="' + (i < used ? "used" : "ready") + '"></button>';
    return '<span class="pips">' + s + "</span>";
  }
  function sheetHTML() {
    var s = sheet(); if (!s) return "<p>Pick a hero first.</p>";
    var h = D.hp[me.slot] || { hp: s.hp, max: s.hp }, used = D.sheet || {}, us = used.slots || {}, uu = used.uses || {};
    var out = '<section class="pcard2 phero"><div class="pc-name">' + E(myHero()) + '</div><div class="pc-cls">' + E(s.nick) + " · " + E(s.race + " " + s.cls) + " · Level " + s.level + "</div>" +
      '<div class="pstats"><div class="pstat hp"><span>HP</span><b>' + h.hp + "</b><small>of " + h.max + '</small></div><div class="pstat"><span>AC</span><b>' + s.ac + "</b><small>" + E(s.acNote || "") + '</small></div>' +
      '<div class="pstat"><span>SPEED</span><b>' + s.speed + '</b><small>feet</small></div><button class="pstat tap" data-a="roll" data-l="Initiative" data-m="' + s.init + '"><span>INITIATIVE</span><b>' + OP.sgn(s.init) + "</b><small>tap to roll</small></button></div>" +
      '<p class="pnote">Only the DM changes HP. Tell the DM when you get hurt or healed.</p></section>';
    out += '<section class="pcard2"><h2>Abilities <small>tap to roll a check</small></h2><div class="pabil">' + Object.keys(ABN).map(function (k) {
      var m = OP.mod(s.abil[k]); return '<button class="pab" data-a="roll" data-l="' + ABILITY_INFO[k][0] + ' check" data-m="' + m + '"><span>' + ABN[k] + "</span><b>" + OP.sgn(m) + "</b><small>" + s.abil[k] + "</small></button>";
    }).join("") + '</div><h3>Saving throws</h3><div class="pchips">' + Object.keys(ABN).map(function (k) {
      var m = OP.mod(s.abil[k]) + (s.saves.indexOf(k) >= 0 ? 2 : 0); return '<button class="pchip' + (s.saves.indexOf(k) >= 0 ? " good" : "") + '" data-a="roll" data-l="' + ABILITY_INFO[k][0] + ' save" data-m="' + m + '">' + ABN[k] + " " + OP.sgn(m) + "</button>";
    }).join("") + '</div><h3>Skills</h3><div class="pchips">' + s.skills.map(function (k) {
      return '<button class="pchip" data-a="roll" data-l="' + E(k[0]) + '" data-m="' + k[1] + '">' + E(k[0]) + " " + OP.sgn(k[1]) + "</button>";
    }).join("") + "</div></section>";
    out += '<section class="pcard2"><h2>Attacks</h2>' + s.attacks.map(function (a) {
      return '<div class="patk"><div><b>' + E(a.name) + "</b><small>" + E(a.note || "") + '</small></div><button class="btn" data-a="roll" data-l="' + E(a.name) + ' to hit" data-m="' + a.hit + '">' + OP.sgn(a.hit) + ' to hit</button><button class="btn" data-a="dmg" data-l="' + E(a.name) + ' damage" data-x="' + E(a.dmg) + '">' + E(a.dmg) + "</button></div>";
    }).join("") + "</section>";
    if (s.magic) {
      out += '<section class="pcard2"><h2>Magic</h2><div class="pmagic"><div><span>Save DC</span><b>' + s.magic.dc + '</b></div><button data-a="roll" data-l="Spell attack" data-m="' + s.magic.atk + '"><span>Spell attack</span><b>' + OP.sgn(s.magic.atk) + "</b></button></div>" +
        Object.keys(s.magic.slots).map(function (lv) { return '<div class="pslots"><span>' + (lv === "1" ? "1st" : "2nd") + "-level slots</span>" + pips(s.magic.slots[lv], us[lv] || 0, "slot", lv) + "</div>"; }).join("") +
        '<p class="pnote">Tap a circle when you use a slot. ' + E(s.magic.note || "") + "</p></section>";
    }
    out += '<section class="pcard2"><h2>Powers</h2>' + s.powers.map(function (p) {
      return '<div class="ppow' + (p.lv > 1 ? " newp" : "") + '"><div class="pp-h"><b>' + OP.fill(p.fun) + "</b>" + (p.uses ? pips(p.uses, uu[skey(p.fun)] || 0, "use", p.fun) : "") + "</div>" +
        '<div class="pp-k">' + E(p.kind || "") + (p.srd ? " · " + E(p.srd) : "") + '</div><div class="pp-t">' + OP.fill(p.text) + "</div></div>";
    }).join("") + "</section>";
    if (s.tips.length) out += '<section class="pcard2 ptips"><h2>Tips</h2><ul>' + s.tips.map(function (t) { return "<li>" + OP.fill(t) + "</li>"; }).join("") + "</ul></section>";
    out += '<details class="pcard2"><summary>Things you can do</summary><ul>' + s.canDo.map(function (t) { return "<li>" + OP.fill(t) + "</li>"; }).join("") + "</ul></details>";
    out += '<details class="pcard2"><summary>Traits</summary><ul>' + s.traits.map(function (t) { return "<li><b>" + E(t[0]) + ":</b> " + OP.fill(t[1]) + "</li>"; }).join("") + "</ul></details>";
    out += '<details class="pcard2"><summary>Gear</summary><p>' + OP.fill(s.gear) + "</p></details>";
    out += '<div class="prest"><button class="btn" data-a="rest">Long rest: refill slots and powers</button></div>';
    return out;
  }
  function skey(k) { return String(k).replace(/[.#$\[\]\/]/g, "_"); }      // safe as a database key
  function toggleUse(kind, key, i) {
    if (!room) return;
    key = skey(key);
    var cur = D.sheet || {}, grp = kind === "slot" ? "slots" : "uses";
    cur[grp] = cur[grp] || {}; var n = cur[grp][key] || 0;
    cur[grp][key] = i < n ? i : i + 1;            // tap a used one to give it back
    D.sheet = cur; room.set("sheets/" + room.uid, cur); render();
  }

  /* ---------- Clues ---------- */
  function cluesHTML() {
    var b = D.board || {}, clues = b.clues || [], intel = b.intel || [], hos = Object.keys(D.handouts || {}).filter(function (k) { return D.handouts[k]; });
    var out = "";
    if (hos.length) out += '<section class="pcard2"><h2>Handouts</h2><div class="pchips">' + hos.map(function (id) { return '<button class="pchip big" data-a="ho" data-id="' + E(id) + '">📄 ' + E(hoTitle(id)) + "</button>"; }).join("") + "</div></section>";
    out += '<section class="pcard2"><h2>Clue board</h2>' + (clues.length ? [2, 3].map(function (sid) {
      var cs = clues.filter(function (c) { return c.s === sid; }); if (!cs.length) return "";
      return "<h3>Session " + sid + '</h3><ul class="pclues">' + cs.map(function (c) { return "<li>" + E(c.text) + "</li>"; }).join("") + "</ul>";
    }).join("") : '<p class="pnote">No clues yet. When you discover something, the DM adds it here.</p>') + "</section>";
    out += '<section class="pcard2"><h2>Intel cards</h2>' + (intel.length ? '<div class="pintel">' + intel.map(function (c) {
      return '<div class="picard' + (c.spent ? " spent" : "") + '"><div class="pi-k">INTEL · ' + E(c.kind).toUpperCase() + (c.spent ? " · USED" : "") + '</div><div class="pi-t">' + E(c.title) + '</div><div class="pi-x">' + E(c.text) + '</div><div class="pi-u"><b>Spend it:</b> ' + E(c.use) + "</div></div>";
    }).join("") + "</div>" : '<p class="pnote">Intel cards come from secret discoveries. Tell the DM when you want to spend one.</p>') + "</section>";
    return out;
  }

  /* ---------- Dice ---------- */
  function diceText(r) {
    var parts = r.dice.map(function (d) { return d.rolls.length > 1 ? d.rolls[0] + " / " + d.rolls[1] + " → " + d.kept : String(d.kept); });
    return (r.dice.length > 1 && !r.mode ? "[" + parts.join(", ") + "]" : parts.join(", ")) + (r.mod ? " " + OP.sgn(r.mod) : "");
  }
  var popHTML = "", popT = null;
  function popup(label, total, detail, cls) {
    popHTML = '<div class="ppop ' + (cls || "") + '" data-a="closepop"><div class="pp-l">' + E(label) + '</div><div class="pp-v">' + E(String(total)) + '</div><div class="pp-d">' + E(detail) + "</div>" + (cls === "nat20" ? '<div class="pp-x">NATURAL 20!</div>' : cls === "nat1" ? '<div class="pp-x">Natural 1... oops!</div>' : "") + "<small>tap to close</small></div>";
    render(); clearTimeout(popT); popT = setTimeout(function () { popHTML = ""; render(); }, 6000);
  }
  function sendRoll(label, total, detail) {
    me.rolls.unshift({ label: label, total: total, detail: detail, at: Date.now() }); me.rolls = me.rolls.slice(0, 12); saveMe();
    if (room) room.push("rolls", { uid: room.uid, hero: myHero(), label: label, detail: detail, total: total, at: Date.now() });
  }
  function rollD20(label, mod) {
    var r = OP.rollDice(1, 20, mod, me.mode), lab = label + (r.mode ? (r.mode === "adv" ? " (advantage)" : " (disadvantage)") : "");
    sendRoll(lab, r.total, diceText(r)); popup(lab, r.total, diceText(r), r.nat20 ? "nat20" : r.nat1 ? "nat1" : "");
  }
  function rollExpr(label, expr) { var r = OP.roll(expr); sendRoll(label, r.total, r.detail); popup(label, r.total, r.detail); }
  function modeBar() {
    return '<div class="pmode">' + [["", "Normal"], ["adv", "Advantage"], ["dis", "Disadvantage"]].map(function (m) { return '<button class="' + (me.mode === m[0] ? "on " : "") + (m[0] || "norm") + '" data-a="mode" data-m="' + m[0] + '">' + m[1] + "</button>"; }).join("") + "</div>";
  }
  function diceHTML() {
    var d = me.dice;
    return '<section class="pcard2"><h2>Roll dice</h2>' + modeBar() + '<p class="pnote">Advantage = roll two d20s and keep the higher. Disadvantage = keep the lower.</p>' +
      '<div class="pdice">' + [4, 6, 8, 10, 12, 20, 100].map(function (n) { return '<button class="pdie' + (d.d === n ? " on" : "") + (n === 20 ? " d20" : "") + '" data-a="die" data-n="' + n + '">d' + n + "</button>"; }).join("") + "</div>" +
      '<div class="psteps"><div><span>How many</span><button data-a="step" data-k="n" data-d="-1">−</button><b>' + d.n + '</b><button data-a="step" data-k="n" data-d="1">+</button></div>' +
      '<div><span>Plus</span><button data-a="step" data-k="mod" data-d="-1">−</button><b>' + OP.sgn(d.mod) + '</b><button data-a="step" data-k="mod" data-d="1">+</button></div></div>' +
      '<button class="btn primary big proll" data-a="rolldice">ROLL ' + d.n + "d" + d.d + (d.mod ? OP.sgn(d.mod) : "") + "</button></section>" +
      '<section class="pcard2"><h2>My last rolls</h2>' + (me.rolls.length ? '<ul class="plog">' + me.rolls.map(function (r) { return "<li><b>" + E(String(r.total)) + "</b> " + E(r.label) + ' <small>' + E(r.detail) + "</small></li>"; }).join("") + "</ul>" : '<p class="pnote">Rolls show up here and on the DM\'s screen.</p>') + "</section>";
  }

  /* ---------- Notes ---------- */
  function notesHTML() {
    var list = Object.keys(D.notes).map(function (k) { return D.notes[k]; }).filter(Boolean).sort(function (a, b) { return (a.at || 0) - (b.at || 0); });
    return '<section class="pcard2 pchat"><h2>Secret notes with the DM</h2><p class="pnote">Only you and the DM can see these.</p><div class="pmsgs">' +
      (list.length ? list.map(function (m) { return '<div class="msg ' + (m.from === "p" ? "me" : "them") + '"><div>' + E(m.text) + "</div><small>" + (m.from === "p" ? "You" : "DM") + "</small></div>"; }).join("") : '<p class="pnote">No notes yet. Got a sneaky plan? Tell the DM here.</p>') +
      '</div><div class="prow"><input id="noteIn" maxlength="500" placeholder="Write a secret note..."><button class="btn primary" data-a="note">Send</button></div></section>';
  }
  function sendNote() {
    var el = $("#noteIn"); if (!el || !el.value.trim() || !room) return;
    // Empty the box BEFORE sending: Firebase redraws the screen during push(), and the
    // redraw keeps whatever is still in the box.
    var text = el.value.trim().slice(0, 500); el.value = "";
    room.push("notes/" + room.uid, { from: "p", text: text, at: Date.now() });
  }

  /* ---------- Lore ---------- */
  function loreHTML() {
    return '<section class="pcard2"><h2>Country lore</h2><p>Got an idea about your country? Its history, holidays, animals, foods, silly laws, famous heroes... Write it here and send it to the DM. The best ideas go into the official backstory!</p>' +
      '<textarea id="loreIn" maxlength="4000" rows="7" placeholder="In our country, every spring..."></textarea><button class="btn primary big" data-a="lore">Send to the DM</button></section>' +
      (me.sent.length ? '<section class="pcard2"><h2>Sent</h2><ul class="plog">' + me.sent.map(function (s) { return "<li>" + E(s.text) + "</li>"; }).join("") + "</ul></section>" : "");
  }

  /* ---------- Handouts (full screen) ---------- */
  // The app carries no story: a handout arrives from the DM (already drawn and fitted
  // to its page) only while the DM is showing it, and goes away when it's hidden.
  function hoAt(id) { var h = D.handouts[id]; return h && typeof h === "object" ? h.at || 0 : 0; }
  function hoTitle(id) { var h = D.handouts[id]; return (h && h.t) || "Handout"; }
  var openHo = null;
  function openHandout(id) {
    var h = D.handouts[id], html = h && typeof h.html === "string" ? h.html : "";
    if (!html) return;
    openHo = id; var ov = $("#hoView");
    ov.innerHTML = '<div class="ho-bar"><b>' + E(hoTitle(id)) + '</b><button class="btn" data-a="hoclose">Close</button></div><div class="ho-scroll"><div class="ho-pages">' + html + "</div></div>";
    ov.hidden = false; document.body.classList.add("ho-open");
    setTimeout(fitHo, 50);
  }
  function fitHo() {
    var pages = $("#hoView .ho-pages"); if (!pages) return;
    pages.style.transform = ""; pages.parentNode.style.height = "";
    var w = pages.scrollWidth, avail = window.innerWidth - 16, sc = Math.min(1.4, avail / w);
    pages.style.transform = "scale(" + sc + ")"; pages.style.transformOrigin = "top left";
    pages.parentNode.style.height = (pages.scrollHeight * sc + 20) + "px";
    pages.style.marginLeft = Math.max(0, (avail - w * sc) / 2) + "px";
  }
  window.addEventListener("resize", function () { if (openHo) fitHo(); });
  function closeHandout() { openHo = null; var ov = $("#hoView"); ov.hidden = true; ov.innerHTML = ""; document.body.classList.remove("ho-open"); }

  /* ---------- menu ---------- */
  function menu() {
    popHTML = '<div class="pmenu-bg" data-a="closepop"><div class="pmenu" data-a="stay"><h2>Menu</h2>' +
      '<button class="btn big" data-a="switch">Play a different hero</button><button class="btn big" data-a="away">Leave this game</button><button class="btn big" data-a="closepop">Back</button></div></div>';
    render();
  }

  /* ================= clicks ================= */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-a]"); if (!t) return;
    var a = t.getAttribute("data-a");
    switch (a) {
      case "join": join($("#codeIn").value); break;
      case "pick": me.pickI = +t.getAttribute("data-i"); saveMe(); pickScreen(); break;
      case "iam": iam(); break;
      case "away": popHTML = ""; delete me.cache; if (room) room.remove("players/" + room.uid); leave(); screen = "join"; err = ""; joinScreen(); break;
      case "switch": popHTML = ""; if (room) room.remove("players/" + room.uid); delete me.slot; saveMe(); screen = "pick"; render(); break;
      case "menu": menu(); break;
      case "tab": me.tab = t.getAttribute("data-t"); if (me.tab === "notes") me.readDm = Date.now(); saveMe(); render(); window.scrollTo(0, 0); break;
      case "roll": rollD20(t.getAttribute("data-l"), parseInt(t.getAttribute("data-m"), 10) || 0); break;
      case "dmg": rollExpr(t.getAttribute("data-l"), t.getAttribute("data-x")); break;
      case "closepop": popHTML = ""; clearTimeout(popT); render(); break;
      case "slot": toggleUse("slot", t.getAttribute("data-k"), +t.getAttribute("data-i")); break;
      case "use": toggleUse("use", t.getAttribute("data-k"), +t.getAttribute("data-i")); break;
      case "rest":
        if (!room) break;
        if (t.getAttribute("data-armed")) { D.sheet = {}; room.set("sheets/" + room.uid, null); render(); }
        else { t.setAttribute("data-armed", "1"); t.textContent = "Tap again to refill everything"; }
        break;
      case "mode": me.mode = t.getAttribute("data-m"); saveMe(); render(); break;
      case "die": me.dice.d = +t.getAttribute("data-n"); saveMe(); render(); break;
      case "step": var k = t.getAttribute("data-k"), d = +t.getAttribute("data-d");
        me.dice[k] = k === "n" ? Math.max(1, Math.min(10, me.dice.n + d)) : Math.max(-10, Math.min(20, me.dice.mod + d)); saveMe(); render(); break;
      case "rolldice": var r = OP.rollDice(me.dice.n, me.dice.d, me.dice.mod, me.mode);
        sendRoll(r.label, r.total, diceText(r)); popup(r.label, r.total, diceText(r), r.nat20 ? "nat20" : r.nat1 ? "nat1" : ""); break;
      case "note": sendNote(); break;
      case "lore": var lb = $("#loreIn"); if (!lb || !lb.value.trim() || !room) break;
        var lt = lb.value.trim().slice(0, 4000); lb.value = ""; me.loreDraft = "";
        room.push("lore", { uid: room.uid, hero: myHero(), text: lt, at: Date.now() });
        me.sent.unshift({ text: lt, at: Date.now() }); me.sent = me.sent.slice(0, 20); me.loreDraft = ""; saveMe();
        render(); popup("Sent to the DM!", "✓", "Thanks for the idea, agent."); break;
      case "ho": openHandout(t.getAttribute("data-id")); break;
      case "hoclose": closeHandout(); break;
    }
  });

  /* ================= start ================= */
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register("sw.js").catch(function () { /* offline cache is a bonus */ });
  }
  var qp = /[?&]code=([A-Za-z]{6})(?![A-Za-z])/.exec(location.search);
  if (qp) me.code = qp[1].toUpperCase();
  if (me.code && (qp || typeof me.slot === "number")) join(me.code); else joinScreen();
  window.PLAYER = { state: function () { return { me: me, D: D, screen: screen, uid: room && room.uid }; } };
})();
