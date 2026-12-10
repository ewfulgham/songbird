/* =====================================================================
   DM GATE (dm.html): the DM tool's story lives in the "DM vault" in
   Firebase, not on the website. This page is the public shell: it asks
   for the DM's Google sign-in, fetches the vault (the security rules only
   let the DM's Google account read it), then starts the DM tool from it.
   The vault is kept on this computer too, so a reload is instant and a
   wobbly connection doesn't lock the DM out. Signing out deletes that
   copy.
   The vault file (songbird-vault.json) is sent to the DM separately and
   uploaded here once; it never goes into the public repository.
   ===================================================================== */
(function () {
  "use strict";
  var F = OP.Sync && OP.Sync.firebase, CACHE = "op-songbird.vault.v1";
  var gate = document.getElementById("gate"), E = OP.esc;
  function show(html) { gate.innerHTML = '<div class="gbox"><h1>OPERATION SONGBIRD</h1><p class="gsub">DM Tool</p>' + html + "</div>"; }
  function cacheGet() { try { return JSON.parse(localStorage.getItem(CACHE) || "null"); } catch (e) { return null; } }
  function cachePut(v) { try { localStorage.setItem(CACHE, JSON.stringify(v)); } catch (e) { /* too big or blocked: fine, fetch each time */ } }
  function cacheDrop() { try { localStorage.removeItem(CACHE); } catch (e) { /* ignore */ } }

  if (!F) {
    show('<p>The online setup isn\'t filled in on this copy (js/firebase-config.js), so the DM vault can\'t be reached.</p><p>To use the DM tool without live sync, open <b>DM-Tool.html</b> from the Operation Songbird folder on your computer.</p>');
    return;
  }

  var started = false, user = null;
  function vaultRef(p) { return F.db().ref("vault/" + p); }

  function signInScreen(msg) {
    show((msg ? '<p class="gerr">' + msg + "</p>" : "") +
      '<p>Sign in with the DM\'s Google account to open the DM tool.</p>' +
      '<button class="btn primary big" id="gSignIn">Sign in with Google</button>' +
      '<p class="gsmall">Players: you\'re in the wrong place. Your app is the Agent Kit.</p>');
    document.getElementById("gSignIn").onclick = function () {
      this.disabled = true; this.textContent = "Opening Google sign-in...";
      F.signIn().catch(function (e) {
        var c = e && e.code || "";
        signInScreen(c === "auth/popup-blocked" ? "The browser blocked the sign-in window. Allow pop-ups for this site and try again."
          : c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request" ? ""
          : c === "auth/unauthorized-domain" ? "This web address isn't in Firebase's authorized domains yet (Authentication &gt; Settings)."
          : "Sign-in didn't work (" + E(c || (e && e.message) || "error") + ").");
      });
    };
  }

  function notDM() {
    show('<p class="gerr">This Google account can\'t open the DM vault.</p>' +
      '<p>If you <b>are</b> the DM and are setting up, this is your <b>DM ID</b>. It goes into the security rules:</p>' +
      '<p class="gid"><code id="gUid">' + E(user.uid) + '</code> <button class="btn small" id="gCopy">Copy</button></p>' +
      '<p class="gsmall">It\'s a random ID, not your email. Signed in as ' + E(user.displayName || "a Google account") + '.</p>' +
      '<button class="btn" id="gOut">Sign out</button>');
    document.getElementById("gCopy").onclick = function () {
      var t = user.uid, b = this;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = "Copied"; }, function () {
        var r = document.createRange(); r.selectNodeContents(document.getElementById("gUid")); var s = getSelection(); s.removeAllRanges(); s.addRange(r);
      });
    };
    document.getElementById("gOut").onclick = signOut;
  }

  function uploadScreen(msg, isUpdate) {
    show((msg ? '<p class="gerr">' + msg + "</p>" : "") +
      "<p>" + (isUpdate ? "Pick the new campaign file to replace the one in the vault." : "Signed in as the DM. The vault is empty: pick the campaign file Claude sent you (<b>songbird-vault.json</b>).") + "</p>" +
      '<input type="file" id="gFile" accept=".json,application/json">' +
      '<p class="gsmall">It\'s uploaded to your private DM vault. Keep the file somewhere only you can see.</p>' +
      (isUpdate ? '<button class="btn" id="gBack">Cancel</button> ' : "") + '<button class="btn" id="gOut">Sign out</button>');
    document.getElementById("gFile").onchange = function () { var f = this.files && this.files[0]; if (f) upload(f, isUpdate); };
    document.getElementById("gOut").onclick = signOut;
    if (isUpdate) document.getElementById("gBack").onclick = function () { location.reload(); };
  }

  function upload(file, isUpdate) {
    show("<p>Uploading the campaign file...</p>");
    var rd = new FileReader();
    rd.onerror = function () { uploadScreen("Couldn't read that file.", isUpdate); };
    rd.onload = function () {
      var text = String(rd.result || ""), b;
      try { b = JSON.parse(text); } catch (e) { b = null; }
      if (!b || b.app !== "songbird-vault" || !b.version || !Array.isArray(b.scripts)) { uploadScreen("That isn't the Songbird campaign file (songbird-vault.json).", isUpdate); return; }
      var meta = { version: String(b.version), built: String(b.built || ""), size: text.length, uploaded: F.now() };
      vaultRef("bundle").set(text).then(function () { return vaultRef("meta").set(meta); }).then(function () {
        cachePut({ version: meta.version, bundle: text }); location.reload();
      }, function (e) { uploadScreen("The upload was refused (" + E(e && e.code || e && e.message || "error") + "). Check that the security rules have your DM ID.", isUpdate); });
    };
    rd.readAsText(file);
  }

  function start(text, note) {
    if (started) return; started = true;
    var b; try { b = JSON.parse(text); } catch (e) { started = false; cacheDrop(); show('<p class="gerr">The saved campaign is damaged. Reload to fetch it again.</p>'); return; }
    var failed = null;
    function onErr(ev) { if (!failed) failed = (ev && ev.message) || "error"; }
    window.addEventListener("error", onErr);
    b.scripts.forEach(function (s) {
      var el = document.createElement("script");
      el.text = s.code + "\n//# sourceURL=vault/" + s.name;
      document.body.appendChild(el);
    });
    window.removeEventListener("error", onErr);
    document.body.classList.remove("locked");
    gate.hidden = true;
    var foot = document.querySelector(".foot");
    if (foot) {
      var d = document.createElement("div"); d.className = "gfoot";
      d.innerHTML = "DM vault: campaign " + E(b.version) + (note ? " · " + note : "") + (failed ? ' · <b class="gerr">a part failed to start: ' + E(failed) + "</b>" : "") +
        ' · <button class="mini" id="gUpd">Upload a new campaign file</button> <button class="mini" id="gOut2">Sign out</button>';
      foot.appendChild(d);
      document.getElementById("gUpd").onclick = function () { gate.hidden = false; document.body.classList.add("locked"); uploadScreen("", true); };
      document.getElementById("gOut2").onclick = function () { if (confirm("Sign out of the DM tool on this computer? The saved copy of the campaign is deleted from this computer; your notes and progress stay.")) signOut(); };
    }
  }

  function signOut() { cacheDrop(); F.signOut().then(function () { location.reload(); }, function () { location.reload(); }); }

  function openVault() {
    show("<p>Opening the DM vault...</p>");
    var cached = cacheGet(), timer = null;
    // A slow or dropped connection shouldn't lock the DM out: after 8 s use the saved copy.
    if (cached && cached.bundle) timer = setTimeout(function () { start(cached.bundle, "offline copy"); }, 8000);
    vaultRef("meta").once("value").then(function (s) {
      var meta = s.val();
      if (!meta || !meta.version) { clearTimeout(timer); if (!started) uploadScreen(""); return null; }
      if (cached && cached.version === meta.version && cached.bundle) { clearTimeout(timer); start(cached.bundle); return null; }
      return vaultRef("bundle").once("value").then(function (s2) {
        clearTimeout(timer); var text = s2.val();
        if (typeof text !== "string") { if (!started) uploadScreen("The vault's campaign file is missing. Upload it again."); return; }
        cachePut({ version: meta.version, bundle: text }); start(text);
      });
    }).catch(function (e) {
      clearTimeout(timer);
      if (started) return;
      if (e && /permission/i.test(e.code || e.message || "")) { cacheDrop(); notDM(); return; }
      if (cached && cached.bundle) start(cached.bundle, "offline copy");
      else show('<p class="gerr">Couldn\'t reach the DM vault (' + E(e && (e.code || e.message) || "offline") + ").</p><p>Check the internet and reload.</p>");
    });
  }

  show("<p>Checking sign-in...</p>");
  var seen = false;
  F.onUser(function (u) {
    if (started) { if (!u) location.reload(); return; }   // signed out in another tab
    if (u) { if (!user || user.uid !== u.uid) { user = u; openVault(); } }
    else { user = null; signInScreen(""); }
    seen = true;
  });
  setTimeout(function () { if (!seen) signInScreen(""); }, 4000);
})();
