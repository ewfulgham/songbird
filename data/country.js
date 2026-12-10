/* =====================================================================
   THE ONE COUNTRY FILE
   ---------------------------------------------------------------------
   Every mention of the players' home nation in the whole campaign
   (session notes, read-aloud text, NPCs, handouts) comes from HERE.
   Campaign text never names the country directly. It uses tokens like
   {{country}}, {{leader}}, {{capital}} that are filled in from this file.

   How it works:
   1. FIELDS below = every question on the "Design Your Country" worksheet,
      each with a sensible DEFAULT used whenever the answer is left blank.
   2. In the DM Tool, the "Country" tab saves his answers in your
      browser. Those answers sit on top of the defaults below.
   3. derive() turns the answers into the tokens the campaign text uses
      (it also fixes grammar, e.g. adds "the" to an agency name).

   You never need to edit this file. If you want his answers to be
   permanent (e.g. moving to a different laptop), use
   "Export country file" in the app, then "Import" on the other laptop.
   ===================================================================== */

window.COUNTRY = {
  storageKey: "op-songbird.country.v1",

  FIELDS: [
    // ---- core ----
    { key: "name",        label: "Country name",                    def: "Brightmoor",
      hint: "What is your country called?", group: "core" },
    { key: "people",      label: "The people are called",           def: "",
      hint: "e.g. people from France are French. Blank = uses the country name.", group: "core" },
    { key: "government",  label: "Type of government",              def: "Kingdom",
      hint: "Kingdom, Republic, Empire, Federation, or your own idea", group: "core",
      options: ["Kingdom", "Republic", "Empire", "Federation", "Commonwealth", "Principality", "Union"] },
    { key: "fullName",    label: "Official full name (optional)",   def: "",
      hint: "Blank = \"the [government] of [name]\"", group: "core" },
    { key: "leaderTitle", label: "Leader's title",                  def: "Queen",
      hint: "King, Queen, President, Chancellor, Grand Marshal...", group: "core" },
    { key: "leaderName",  label: "Leader's name",                   def: "Elinor",
      hint: "", group: "core" },
    { key: "capital",     label: "Capital city",                    def: "Lanternhall",
      hint: "", group: "core" },
    { key: "color1",      label: "Flag color #1",                   def: "#1f3a6b", type: "color",
      hint: "Used for the placeholder flag and handout trim", group: "flag" },
    { key: "color2",      label: "Flag color #2",                   def: "#d9a521", type: "color",
      hint: "", group: "flag" },
    { key: "color3",      label: "Flag color #3",                   def: "#ffffff", type: "color",
      hint: "", group: "flag" },
    { key: "values",      label: "What it values most",             def: "courage and clever inventions",
      hint: "A thing or idea: bravery, music, inventions, freedom...", group: "core" },
    { key: "fears",       label: "What it fears most",              def: "dragons",
      hint: "A thing: dragons, storms, the sea, spiders...", group: "core" },
    { key: "rival",       label: "Rival country",                   def: "Grisvald",
      hint: "Name of the neighbor it doesn't trust. Make it up!", group: "core" },
    // ---- fun extras ----
    { key: "animal",      label: "National animal",                 def: "owl",
      hint: "", group: "extra" },
    { key: "motto",       label: "National motto",                  def: "Light the Way",
      hint: "", group: "extra" },
    { key: "food",        label: "Famous food",                     def: "honey cakes",
      hint: "Say it as plural/amount: \"meat pies\", \"cheese soup\"", group: "extra" },
    { key: "currency",    label: "Money is called",                 def: "crowns",
      hint: "Plural: crowns, marks, shells...", group: "extra" },
    { key: "agency",      label: "Name of the spy agency",          def: "the Lantern Bureau",
      hint: "", group: "extra" },
    { key: "newspaper",   label: "Name of the big newspaper",       def: "",
      hint: "Blank = \"The [capital] Herald\"", group: "extra" },
    { key: "landmark",    label: "Famous landmark",                 def: "the Grand Lantern Tower",
      hint: "A tower, bridge, palace, statue...", group: "extra" },
    { key: "dance",       label: "National dance",                  def: "the Lantern Waltz",
      hint: "Name a dance! (The dancer will perform it.)", group: "extra" }
  ],

  // Answers typed into this file are used if nothing is saved in the browser.
  // (Normally leave empty; the app's form fills these in.)
  answers: {},
  flagImage: "",   // a data: URL; the app stores the uploaded photo separately

  /* Turn raw answers into the tokens used by the campaign text.
     Returns { token: value }. Every value is plain text (escaped later). */
  derive: function (raw) {
    var F = {};
    this.FIELDS.forEach(function (f) {
      var v = (raw && typeof raw[f.key] === "string") ? raw[f.key].trim() : "";
      F[f.key] = v;
    });
    var d = {};
    this.FIELDS.forEach(function (f) { d[f.key] = F[f.key] || f.def; });

    // Leader: handle any combination of blank title / blank name sensibly.
    var title = F.leaderTitle, nm = F.leaderName, leader;
    if (title && nm) leader = title + " " + nm;
    else if (nm) leader = nm;
    else if (title) leader = "the " + title;
    else leader = d.leaderTitle + " " + d.leaderName;

    function withThe(s) { return /^the\s/i.test(s) ? s : "the " + s; }
    function noThe(s) { return s.replace(/^the\s+/i, ""); }

    var name = d.name;
    var newspaper = F.newspaper || ("The " + d.capital + " Herald");
    return {
      country: name,
      people: F.people || name,                       // "a Brightmoorish agent" / "a Zarnia agent"
      gov: d.government,
      fullName: F.fullName || ("the " + d.government + " of " + name),
      leader: leader,
      leaderTitle: title || (nm ? "" : d.leaderTitle) || "Leader",
      leaderName: nm || (title ? "" : d.leaderName),
      capital: d.capital,
      values: d.values,
      fears: d.fears,
      rival: d.rival,
      animal: d.animal,
      motto: d.motto,
      food: d.food,
      currency: d.currency,
      agency: withThe(d.agency),                      // "the Lantern Bureau"
      agencyName: noThe(d.agency),                    // "Lantern Bureau" (for badges/headers)
      newspaper: newspaper,                           // masthead
      landmark: d.landmark,
      dance: d.dance,
      color1: d.color1,
      color2: d.color2,
      color3: d.color3
    };
  }
};
