/* =====================================================================
   SHEET: one hero's full sheet at a given level (1-3).
   characters.js keeps level 1 as the full sheet and levels 2-3 as
   changes; this merges them for the player view.
   ===================================================================== */
(function () {
  "use strict";
  // "2 per day" -> {1:2};  "4 first-level + 2 second-level" -> {1:4, 2:2}
  function parseSlots(s) {
    s = String(s || ""); var out = {}, m;
    if ((m = /(\d+)\s*first-level\s*\+\s*(\d+)\s*second-level/i.exec(s))) { out[1] = +m[1]; out[2] = +m[2]; return out; }
    if ((m = /(\d+)\s*(?:per day|spell slots|slot)/i.exec(s))) out[1] = +m[1];
    return out;
  }
  function usesOf(p) {
    if (p.uses) return p.uses;
    var m = /Points?:\s*(\d+)/i.exec(p.fun || "");
    if (m) return +m[1];
    if (/\bOnce(,| per short| per long| per day)/.test(p.text || "")) return 1;
    return 0;
  }
  function build(id, level) {
    var C = CHARACTERS[id]; if (!C) return null;
    level = Math.max(1, Math.min(3, level | 0 || 1));
    var L1 = C.lv[1], s = {
      id: id, level: level, nick: C.nick, cls: C.cls, race: C.race, abil: C.abil, saves: C.saves, hitDie: C.hitDie,
      hp: L1.hp, ac: L1.ac, acNote: L1.acNote, speed: L1.speed, init: L1.init,
      skills: L1.skills.map(function (x) { return x.slice(); }),
      attacks: (L1.attacks || []).map(function (a) { return { name: a[0], hit: a[1], dmg: a[2], note: a[3] }; }),
      magic: L1.magic ? { dc: L1.magic.dc, atk: L1.magic.atk, note: L1.magic.note || "", slots: parseSlots(L1.magic.slots) } : null,
      powers: (L1.powers || []).map(function (p) { return { fun: p.fun, srd: p.srd, kind: p.kind || "", text: p.text, uses: usesOf(p), lv: 1 }; }),
      traits: L1.traits || [], gear: L1.gear || "", canDo: L1.canDo || [], tips: []
    };
    for (var n = 2; n <= level; n++) {
      var D = C.lv[n]; if (!D) continue;
      if (D.hp) s.hp = D.hp;
      if (D.speed) s.speed = D.speed;
      if (D.tip) s.tips.push(D.tip);
      (D.changes || []).forEach(function (ch) {
        var m;
        if (/^Spellcasting$/.test(ch.srd) && (m = /DC (\d+), spell attack \+(\d+)/.exec(ch.text))) {
          s.magic = { dc: +m[1], atk: +m[2], note: "", slots: parseSlots(ch.text.replace(/<[^>]+>/g, "")) };
        }
        if (/^Spell slots/i.test(ch.fun)) return;                       // covered by the slots below
        if ((m = /<b>(.+?) is now \+(\d+)<\/b>/.exec(ch.text))) {        // "Longbow is now +7"
          var nm = m[1].replace(/^Your\s+/i, "").toLowerCase();
          s.attacks.forEach(function (a) { if (a.name.toLowerCase().indexOf(nm) === 0) a.hit = +m[2]; });
        }
        var u = usesOf(ch), prev = ch.srd ? s.powers.filter(function (p) { return p.srd === ch.srd && p.uses && u; })[0] : null;
        if (prev) { prev.uses = u; prev.fun = ch.fun; prev.text = ch.text; prev.lv = n; return; }
        s.powers.push({ fun: ch.fun, srd: ch.srd, kind: "New at level " + n, text: ch.text, uses: u, lv: n });
      });
      if (D.slots && s.magic) s.magic.slots = parseSlots(D.slots);
    }
    return s;
  }
  OP.Sheet = { build: build, parseSlots: parseSlots };
})();
