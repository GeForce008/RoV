/* Auralis Cloud-Spielstände + Cloud-Konten (Firebase/Firestore) – Overlay, unabhängig vom Spiel-Bundle.
   Konten werden einzeln nach accounts/{username} synchronisiert, jeder Account nur mit
   seinen eigenen Charakteren/ihrem Spielfortschritt. Passwörter liegen nur als
   gesalzener Hash (Felder salt/hash im Konto-Objekt) vor – Klartext existiert nirgends. */
(function () {
  'use strict';
  if (window.__auralisCloud) return;
  // Stufe 40: Im Editor keine Cloud/Update-Buttons (stören im Menü).
  var IS_EDITOR = !!window.__AURALIS_EDITOR_APP || /editor/i.test(location.pathname) || /[?&]editor/.test(location.search);
  if (IS_EDITOR) { window.__auralisCloud = { editor: true }; return; }

  var FIREBASE_CONFIG = {
    apiKey: 'AIzaSyAnxeYBsGAgQcKWQS0uXPEm08vzmqMcl_Y',
    authDomain: 'auralis-de4e4.firebaseapp.com',
    projectId: 'auralis-de4e4',
    storageBucket: 'auralis-de4e4.firebasestorage.app',
    messagingSenderId: '280352096904',
    appId: '1:280352096904:web:a073e4a7dfc425886ad53d'
  };
  var SDK_BASE = 'https://www.gstatic.com/firebasejs/10.14.1/';
  var KEY_ACCOUNTS = 'auralis-accounts-v1';
  var KEY_CHARACTERS = 'auralis-characters-v1';
  var KEY_SESSION = 'auralis-session-v1';
  var KEY_META = 'auralis-cloud-v1';
  var AUTO_SAVE_DELAY_MS = 5000;
  // Performance: Cloud-Uploads höchstens alle 60 s (vorher: nach jedem
  // Spiel-Speichern alle ~9 s ein kompletter Upload mit JSON-Serialisierung
  // aller Charaktere -> Frame-Einbrüche). Beim Schließen wird geflusht.
  var MIN_UPLOAD_INTERVAL_MS = 60000;
  var lastUploadAt = 0;

  var dbAdapter = null;      // { get(name), set(name, obj) } – im Test ersetzbar
  var dbPromise = null;
  var autoSaveTimer = null;
  var accountSyncTimer = null;
  var lastAccountWarning = '';
  var suppressAutoSave = false;
  var busy = false;

  /* ---------- Hilfen ---------- */
  function normalizeName(raw) {
    return String(raw || '').trim().toLowerCase();
  }
  function validName(name) {
    return /^[a-z0-9][a-z0-9_-]{1,31}$/.test(name);
  }
  function sha256Hex(text) {
    if (!window.crypto || !crypto.subtle || !crypto.subtle.digest) {
      return Promise.reject(new Error('Sichere Verbindung (HTTPS) nötig für die PIN-Prüfung.'));
    }
    var bytes = new TextEncoder().encode(text);
    return crypto.subtle.digest('SHA-256', bytes).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) {
        return ('0' + b.toString(16)).slice(-2);
      }).join('');
    });
  }
  function hashPin(name, pin) {
    return sha256Hex(name + ':' + pin);
  }
  function getMeta() {
    try {
      var raw = localStorage.getItem(KEY_META);
      if (!raw) return null;
      var m = JSON.parse(raw);
      if (m && validName(m.name || '') && typeof m.pinHash === 'string' && m.pinHash.length === 64) return m;
    } catch (e) { /* ignorieren */ }
    return null;
  }
  function setMeta(meta) {
    suppressAutoSave = true;
    try {
      if (meta) localStorage.setItem(KEY_META, JSON.stringify(meta));
      else localStorage.removeItem(KEY_META);
    } catch (e) { /* ignorieren */ }
    suppressAutoSave = false;
  }
  function collectLocalSave() {
    var accounts = null, characters = null;
    try {
      accounts = localStorage.getItem(KEY_ACCOUNTS);
      characters = localStorage.getItem(KEY_CHARACTERS);
    } catch (e) { /* ignorieren */ }
    if (!accounts && !characters) return null;
    return JSON.stringify({ accounts: accounts, characters: characters });
  }
  function friendlyError(err) {
    var code = (err && err.code) || '';
    var msg = String((err && err.message) || err || '');
    if (code === 'permission-denied' || /permission/i.test(msg)) {
      return 'Zugriff verweigert: Die Firestore-Datenbank ist noch nicht angelegt oder die Regeln erlauben den Zugriff noch nicht. Bitte in der Firebase-Konsole die Datenbank erstellen und die Regeln eintragen.';
    }
    if (code === 'unavailable' || /network|offline|failed to fetch/i.test(msg)) {
      return 'Keine Verbindung zur Cloud. Internet prüfen und noch einmal versuchen.';
    }
    if (code === 'not-found') {
      return 'Cloud-Datenbank nicht gefunden. Bitte in der Firebase-Konsole die Firestore-Datenbank anlegen.';
    }
    return 'Cloud-Fehler: ' + (msg || 'unbekannt');
  }

  /* ---------- Firestore (lazy, Fehler dürfen das Spiel nie stören) ---------- */
  function loadDb() {
    if (dbAdapter) return Promise.resolve(dbAdapter);
    if (dbPromise) return dbPromise;
    dbPromise = Promise.all([
      import(SDK_BASE + 'firebase-app.js'),
      import(SDK_BASE + 'firebase-firestore.js')
    ]).then(function (mods) {
      var appMod = mods[0], fsMod = mods[1];
      var app = appMod.initializeApp(FIREBASE_CONFIG, 'auralis-cloud');
      var db = fsMod.getFirestore(app);
      dbAdapter = {
        get: function (collection, name) {
          return fsMod.getDoc(fsMod.doc(db, collection, name)).then(function (snap) {
            return snap.exists() ? snap.data() : null;
          });
        },
        set: function (collection, name, obj) {
          return fsMod.setDoc(fsMod.doc(db, collection, name), obj);
        }
      };
      return dbAdapter;
    }).catch(function (err) {
      dbPromise = null;
      throw new Error('Firebase konnte nicht geladen werden (Internet/CDN). ' + friendlyError(err));
    });
    return dbPromise;
  }

  /* ---------- Kernlogik ---------- */
  function uploadWithHash(name, pinHash) {
    var data = collectLocalSave();
    if (!data) return Promise.reject(new Error('Kein Spielstand gefunden. Bitte erst einen Charakter erstellen und spielen.'));
    return loadDb().then(function (db) {
      return db.get('cloudSaves', name).then(function (existing) {
        if (existing && existing.pinHash !== pinHash) {
          throw new Error('Name schon vergeben oder PIN falsch. Es wurde nichts überschrieben.');
        }
        return db.set('cloudSaves', name, { data: data, pinHash: pinHash, updatedAt: Date.now() });
      });
    });
  }

  function saveToCloud(name, pin) {
    name = normalizeName(name);
    if (!validName(name)) return Promise.reject(new Error('Cloud-Name: 2–32 Zeichen, nur Buchstaben, Zahlen, - und _.'));
    if (!pin || String(pin).length < 4) return Promise.reject(new Error('PIN muss mindestens 4 Zeichen lang sein.'));
    return hashPin(name, String(pin)).then(function (pinHash) {
      return uploadWithHash(name, pinHash).then(function () {
        setMeta({ name: name, pinHash: pinHash });
        return name;
      });
    });
  }

  function loadFromCloud(name, pin, skipConfirm) {
    name = normalizeName(name);
    if (!validName(name)) return Promise.reject(new Error('Cloud-Name: 2–32 Zeichen, nur Buchstaben, Zahlen, - und _.'));
    if (!pin || String(pin).length < 4) return Promise.reject(new Error('PIN muss mindestens 4 Zeichen lang sein.'));
    return hashPin(name, String(pin)).then(function (pinHash) {
      return loadDb().then(function (db) {
        return db.get('cloudSaves', name).then(function (docData) {
          if (!docData) throw new Error('Für diesen Namen gibt es noch keinen Cloud-Spielstand.');
          if (docData.pinHash !== pinHash) throw new Error('PIN falsch. Es wurde nichts geladen.');
          var parsed;
          try { parsed = JSON.parse(docData.data); } catch (e) { throw new Error('Cloud-Spielstand ist beschädigt.'); }
          if (!skipConfirm && !window.confirm('Cloud-Spielstand laden? Dein lokaler Spielstand auf diesem Gerät wird überschrieben und die Seite neu geladen.')) {
            throw new Error('Abgebrochen.');
          }
          suppressAutoSave = true;
          try {
            if (parsed.accounts != null) localStorage.setItem(KEY_ACCOUNTS, parsed.accounts);
            else localStorage.removeItem(KEY_ACCOUNTS);
            if (parsed.characters != null) localStorage.setItem(KEY_CHARACTERS, parsed.characters);
            else localStorage.removeItem(KEY_CHARACTERS);
            localStorage.removeItem(KEY_SESSION);
          } finally {
            suppressAutoSave = false;
          }
          setMeta({ name: name, pinHash: pinHash });
          return name;
        });
      });
    });
  }


  /* ---------- Cloud-Konten: Fortschritt getrennt pro Account ---------- */
  function parseJsonArray(raw) {
    try { var v = JSON.parse(raw || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function localAccounts() {
    try { return parseJsonArray(localStorage.getItem(KEY_ACCOUNTS)).filter(function (a) { return a && a.id && a.username && a.hash; }); }
    catch (e) { return []; }
  }
  function localCharacters() {
    try { return parseJsonArray(localStorage.getItem(KEY_CHARACTERS)); } catch (e) { return []; }
  }
  // Zuordnung wie im Spiel: accountId, sonst accountName (Benutzername/E-Mail),
  // Alt-Charaktere ohne Zuordnung gehören nur zum Konto "rainer".
  function charOwner(ch) {
    var accountId = (ch && ch.accountId) || '';
    var accountName = (ch && ch.accountName) || '';
    if ((!accountId || !accountName) && ch && typeof ch.data === 'string') {
      try {
        var d = JSON.parse(ch.data);
        accountId = accountId || d.accountId || '';
        accountName = accountName || d.accountName || '';
      } catch (e) { /* ignorieren */ }
    }
    return { accountId: accountId, accountName: accountName };
  }
  function characterBelongsTo(ch, account) {
    var owner = charOwner(ch);
    if (owner.accountId) return owner.accountId === account.id;
    var name = normalizeName(owner.accountName);
    if (name) return name === normalizeName(account.username) || name === normalizeName(account.email);
    return normalizeName(account.username) === 'rainer';
  }
  function charactersForAccount(account, characters) {
    return (characters || localCharacters()).filter(function (ch) { return characterBelongsTo(ch, account); });
  }

  // Jedes Konto einzeln synchronisieren: accounts/{username-klein} enthält nur
  // dieses Konto (Passwort nur als gesalzener Hash) und nur dessen Charaktere.
  // Zusätzlich dasselbe Dokument unter accounts/{email-klein}, damit der
  // Login-Fallback das Konto auch findet, wenn man sich mit der E-Mail
  // anmeldet (Benutzernamen enthalten nie ein @, keine Kollision möglich,
  // gleiche Collection = keine neuen Firestore-Regeln nötig).
  function accountDocNames(account) {
    var names = [normalizeName(account.username)];
    var email = normalizeName(account.email);
    if (email && email.indexOf('@') > 0 && names.indexOf(email) === -1) names.push(email);
    return names;
  }
  function syncAccounts() {
    var accounts = localAccounts();
    if (!accounts.length) return Promise.resolve({ synced: [], conflicts: [] });
    var characters = localCharacters();
    return loadDb().then(function (db) {
      var synced = [], conflicts = [];
      var chain = Promise.resolve();
      accounts.forEach(function (account) {
        accountDocNames(account).forEach(function (docName, docIndex) {
          chain = chain.then(function () {
            return db.get('accounts', docName).then(function (existing) {
              if (existing && existing.accountId && existing.accountId !== account.id) {
                if (conflicts.indexOf(account.username) === -1) conflicts.push(account.username);
                return null;
              }
              return db.set('accounts', docName, {
                accountId: account.id,
                username: account.username,
                account: JSON.stringify(account),
                characters: JSON.stringify(charactersForAccount(account, characters)),
                updatedAt: Date.now()
              }).then(function () {
                if (docIndex === 0 && synced.indexOf(account.username) === -1) synced.push(account.username);
              });
            });
          });
        });
      });
      return chain.then(function () { return { synced: synced, conflicts: conflicts }; });
    });
  }

  function uploadDelay() {
    var wait = lastUploadAt + MIN_UPLOAD_INTERVAL_MS - Date.now();
    return Math.max(AUTO_SAVE_DELAY_MS, wait);
  }
  function scheduleAccountSync() {
    if (suppressAutoSave) return;
    if (accountSyncTimer) return; // läuft schon, nimmt beim Feuern den neuesten Stand
    if (!localAccounts().length) return;
    setButtonState('pending');
    accountSyncTimer = setTimeout(function () {
      accountSyncTimer = null;
      lastUploadAt = Date.now();
      syncAccounts().then(function (res) {
        if (res.conflicts.length) {
          lastAccountWarning = 'Benutzername in der Cloud schon vergeben: ' + res.conflicts.join(', ') + '. Dieses Konto wurde nicht überschrieben.';
          setButtonState('error');
          setStatus(lastAccountWarning, true);
        } else {
          lastAccountWarning = '';
          setButtonState('ok');
          if (res.synced.length) setStatus('Konto/Konten in der Cloud gespeichert: ' + res.synced.join(', ') + ' (Fortschritt getrennt pro Account).', false);
        }
      }).catch(function (err) {
        setButtonState('error');
        setStatus(friendlyError(err), true);
      });
    }, uploadDelay());
  }

  // Nur dieses eine Konto + nur dessen Charaktere lokal eintragen.
  function loadAccountFromCloud(username, skipConfirm) {
    var docName = normalizeName(username);
    if (!docName) return Promise.reject(new Error('Bitte den Benutzernamen eingeben.'));
    return loadDb().then(function (db) {
      return db.get('accounts', docName).then(function (docData) {
        if (!docData) throw new Error('Für diesen Benutzernamen gibt es noch kein Konto in der Cloud.');
        var account, characters;
        try {
          account = JSON.parse(docData.account);
          characters = JSON.parse(docData.characters || '[]');
        } catch (e) { throw new Error('Cloud-Konto ist beschädigt.'); }
        if (!account || !account.id || !account.username || !account.hash) throw new Error('Cloud-Konto ist beschädigt.');
        if (!Array.isArray(characters)) characters = [];
        characters = characters.filter(function (ch) { return characterBelongsTo(ch, account); });
        var accounts = localAccounts();
        var existingLocal = accounts.filter(function (a) {
          return a.id === account.id || normalizeName(a.username) === normalizeName(account.username);
        })[0];
        if (existingLocal && !skipConfirm && !window.confirm('Konto „' + account.username + '“ aus der Cloud laden? Das gleichnamige Konto auf diesem Gerät wird ersetzt, andere Konten bleiben erhalten. Die Seite wird neu geladen.')) {
          throw new Error('Abgebrochen.');
        }
        var keptAccounts = accounts.filter(function (a) {
          return a.id !== account.id && normalizeName(a.username) !== normalizeName(account.username);
        });
        keptAccounts.push(account);
        var importedIds = {};
        characters.forEach(function (ch) { if (ch && ch.id) importedIds[ch.id] = true; });
        var keptCharacters = localCharacters().filter(function (ch) {
          return !characterBelongsTo(ch, account) && !(ch && importedIds[ch.id]);
        });
        suppressAutoSave = true;
        try {
          localStorage.setItem(KEY_ACCOUNTS, JSON.stringify(keptAccounts));
          localStorage.setItem(KEY_CHARACTERS, JSON.stringify(characters.concat(keptCharacters).slice(0, 30)));
          localStorage.removeItem(KEY_SESSION);
        } finally {
          suppressAutoSave = false;
        }
        return account.username;
      });
    });
  }

  /* ---------- Login-Fallback: Konto automatisch aus der Cloud holen ----------
     Der Spiel-Login sucht den Account nur lokal (auralis-accounts-v1). Auf
     einem anderen Gerät/Browser oder im PC-Launcher (andere Origin) gibt es
     ihn lokal nicht -> „Account nicht gefunden“, obwohl er in der Cloud
     liegt. Deshalb: existiert der eingegebene Nutzer lokal nicht, wird nur
     dieses Konto (+ nur seine Charaktere) aus accounts/{name} importiert und
     der Login danach normal fortgesetzt. Die Passwortprüfung (Hash) macht
     weiterhin das Spiel selbst – falsches Passwort scheitert wie bisher. */
  function findLocalAccount(identifier) {
    var wanted = normalizeName(identifier);
    if (!wanted) return null;
    var found = localAccounts().filter(function (a) {
      return normalizeName(a.username) === wanted || normalizeName(a.email) === wanted;
    });
    return found.length ? found[0] : null;
  }
  function ensureLocalAccount(identifier) {
    var wanted = String(identifier || '').trim();
    if (!wanted) return Promise.resolve({ status: 'empty' });
    if (findLocalAccount(wanted)) return Promise.resolve({ status: 'local' });
    return loadAccountFromCloud(wanted, true).then(function (username) {
      // E-Mail-Dokument für Alt-Konten nachziehen (best effort, blockiert nicht).
      syncAccounts().catch(function () { /* ignorieren */ });
      return { status: 'imported', username: username };
    }).catch(function (err) {
      if (/noch kein Konto in der Cloud/.test(String((err && err.message) || err))) {
        return { status: 'not-found' };
      }
      throw err;
    });
  }

  var loginImportBusy = false;
  var bypassLoginOnce = false;
  function showToast(text) {
    try {
      var toast = document.getElementById('auralis-cloud-toast');
      if (!toast) {
        toast = document.createElement('div');
        toast.id = 'auralis-cloud-toast';
        toast.style.cssText = 'position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:100000;background:rgba(20,16,8,.95);color:#f5d67b;border:1px solid #b48a2f;border-radius:999px;padding:10px 18px;font:600 14px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.55);max-width:calc(100vw - 32px);text-align:center';
        document.body.appendChild(toast);
      }
      toast.textContent = text;
      toast.style.display = 'block';
      clearTimeout(showToast._timer);
      showToast._timer = setTimeout(function () { toast.style.display = 'none'; }, 4000);
    } catch (e) { /* Spiel nie stören */ }
  }
  function loginButton() {
    var buttons = document.querySelectorAll('button');
    for (var i = 0; i < buttons.length; i++) {
      if (/Einloggen & Server wählen/.test(buttons[i].textContent || '')) return buttons[i];
    }
    return null;
  }
  function runLoginFallback(identifier, button) {
    if (loginImportBusy) return;
    loginImportBusy = true;
    showToast('☁️ Konto wird aus der Cloud geladen …');
    ensureLocalAccount(identifier).then(function (res) {
      loginImportBusy = false;
      if (res.status === 'imported') {
        showToast('☁️ Konto „' + res.username + '“ geladen – Anmeldung läuft …');
      } else if (res.status === 'not-found') {
        showToast('☁️ Kein Cloud-Konto für diesen Namen gefunden.');
      }
      // Login normal fortsetzen: Passwort-Hash prüft das Spiel selbst.
      bypassLoginOnce = true;
      if (button) button.click();
    }).catch(function (err) {
      loginImportBusy = false;
      showToast('☁️ ' + friendlyError(err));
      bypassLoginOnce = true;
      if (button) button.click();
    });
  }
  function installLoginFallback() {
    try {
      document.addEventListener('click', function (event) {
        if (bypassLoginOnce) { bypassLoginOnce = false; return; }
        var target = event.target;
        var button = target && target.closest ? target.closest('button') : null;
        if (!button || !/Einloggen & Server wählen/.test(button.textContent || '')) return;
        var input = document.querySelector('input[name="identifier"]');
        if (!input || !input.value.trim()) return;
        if (findLocalAccount(input.value)) return; // lokal vorhanden: normaler Login
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        runLoginFallback(input.value, button);
      }, true);
      document.addEventListener('keydown', function (event) {
        if (event.key !== 'Enter') return;
        var target = event.target;
        if (!target || target.tagName !== 'INPUT') return;
        if (target.name !== 'identifier' && target.name !== 'password') return;
        var input = document.querySelector('input[name="identifier"]');
        var button = loginButton();
        if (!input || !button || !input.value.trim()) return;
        if (findLocalAccount(input.value)) return;
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        runLoginFallback(input.value, button);
      }, true);
    } catch (e) { /* Spiel nie stören */ }
  }
  installLoginFallback();

  /* ---------- Auto-Speichern ---------- */
  function scheduleAutoSave() {
    if (suppressAutoSave) return;
    if (autoSaveTimer) return;
    var meta = getMeta();
    if (!meta) return;
    setButtonState('pending');
    autoSaveTimer = setTimeout(function () {
      autoSaveTimer = null;
      lastUploadAt = Date.now();
      var m = getMeta();
      if (!m) { setButtonState('idle'); return; }
      uploadWithHash(m.name, m.pinHash).then(function () {
        setButtonState('ok');
        setStatus('Automatisch in der Cloud gespeichert (' + m.name + ').', false);
      }).catch(function (err) {
        setButtonState('error');
        setStatus(friendlyError(err), true);
      });
    }, uploadDelay());
  }

  // Beim Schließen/Verstecken der Seite ausstehende Uploads sofort versuchen.
  function flushPendingUploads() {
    if (accountSyncTimer) {
      clearTimeout(accountSyncTimer);
      accountSyncTimer = null;
      lastUploadAt = Date.now();
      syncAccounts().then(function () { setButtonState('ok'); }).catch(function () { /* best effort */ });
    }
    if (autoSaveTimer) {
      clearTimeout(autoSaveTimer);
      autoSaveTimer = null;
      var m = getMeta();
      if (m) {
        lastUploadAt = Date.now();
        uploadWithHash(m.name, m.pinHash).then(function () { setButtonState('ok'); }).catch(function () { /* best effort */ });
      }
    }
  }
  try {
    window.addEventListener('pagehide', flushPendingUploads);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') flushPendingUploads();
    });
  } catch (e) { /* Spiel nie stören */ }

  try {
    var proto = window.Storage && window.Storage.prototype;
    if (proto && proto.setItem && !proto.__auralisCloudWrapped) {
      var origSetItem = proto.setItem;
      proto.setItem = function (key, value) {
        var result = origSetItem.apply(this, arguments);
        try {
          if (this === window.localStorage && (key === KEY_ACCOUNTS || key === KEY_CHARACTERS)) {
            scheduleAutoSave();
            scheduleAccountSync();
          }
        } catch (e) { /* Spiel nie stören */ }
        return result;
      };
      proto.__auralisCloudWrapped = true;
    }
  } catch (e) { /* Spiel nie stören */ }

  /* ---------- UI ---------- */
  var btn = null, panel = null, statusEl = null, nameInput = null, pinInput = null, accountInput = null;

  function setButtonState(state) {
    if (!btn) return;
    if (state === 'ok') btn.textContent = '☁️ ✓';
    else if (state === 'pending') btn.textContent = '☁️ …';
    else if (state === 'error') btn.textContent = '☁️ ⚠';
    else btn.textContent = getMeta() ? '☁️ ✓' : '☁️ Cloud';
  }
  function setStatus(text, isError) {
    if (!statusEl) return;
    statusEl.textContent = text || '';
    statusEl.style.color = isError ? '#fca5a5' : '#a7f3d0';
  }

  function buildUi() {
    if (!document.body || btn) return;
    var style = document.createElement('style');
    style.textContent =
      '#auralis-cloud-btn{position:fixed;right:12px;bottom:12px;z-index:99999;background:rgba(20,16,8,.92);color:#f5d67b;border:1px solid #b48a2f;border-radius:999px;padding:8px 14px;font:600 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.5)}' +
      '#auralis-cloud-btn:hover{background:rgba(50,38,14,.95)}' +
      '#auralis-download-btn{position:fixed;right:12px;bottom:104px;z-index:99999;background:rgba(20,16,8,.92);color:#f5d67b;border:1px solid #b48a2f;border-radius:999px;padding:8px 14px;font:600 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.5);text-decoration:none}' +
      '#auralis-download-btn:hover{background:rgba(50,38,14,.95)}' +
      '#auralis-cloud-panel{position:fixed;right:12px;bottom:150px;z-index:99999;width:min(320px,calc(100vw - 24px));background:rgba(16,13,8,.97);color:#f3e9cf;border:1px solid #b48a2f;border-radius:14px;padding:16px;font:14px system-ui,sans-serif;box-shadow:0 10px 32px rgba(0,0,0,.65);display:none}' +
      '#auralis-cloud-panel h3{margin:0 0 6px;font-size:16px;color:#f5d67b}' +
      '#auralis-cloud-panel p{margin:0 0 10px;font-size:12.5px;line-height:1.45;color:#d8cba6}' +
      '#auralis-cloud-panel label{display:block;font-size:12px;margin:8px 0 3px;color:#e8d9ae}' +
      '#auralis-cloud-panel input{width:100%;box-sizing:border-box;background:#241c0e;color:#fff7e0;border:1px solid #8a6a24;border-radius:8px;padding:9px 10px;font-size:14px}' +
      '#auralis-cloud-panel .row{display:flex;gap:8px;margin-top:12px}' +
      '#auralis-cloud-panel button{flex:1;background:linear-gradient(180deg,#d9a93f,#a97c1e);color:#1c1404;border:0;border-radius:9px;padding:10px 6px;font:700 13.5px system-ui,sans-serif;cursor:pointer}' +
      '#auralis-cloud-panel button.secondary{background:#33270f;color:#f5d67b;border:1px solid #8a6a24}' +
      '#auralis-cloud-panel button:disabled{opacity:.55;cursor:wait}' +
      '#auralis-cloud-status{margin-top:10px;font-size:12.5px;line-height:1.45;min-height:18px}' +
      '#auralis-cloud-disconnect{margin-top:8px;background:none!important;border:0!important;color:#cbbd8f!important;font-size:12px!important;text-decoration:underline;flex:none!important;padding:2px!important}';
    document.head.appendChild(style);

    btn = document.createElement('button');
    btn.id = 'auralis-cloud-btn';
    btn.type = 'button';
    btn.title = 'Spielstand in der Cloud speichern / laden';

    panel = document.createElement('div');
    panel.id = 'auralis-cloud-panel';
    panel.innerHTML =
      '<h3>☁️ Cloud-Spielstand</h3>' +
      '<p>Speichere deinen Spielstand mit einem Cloud-Namen und einer PIN. Auf einem anderen Gerät kannst du ihn mit denselben Daten wieder laden. Danach wird automatisch gespeichert.</p>' +
      '<label for="auralis-cloud-name">Cloud-Name</label>' +
      '<input id="auralis-cloud-name" type="text" autocomplete="username" maxlength="32" placeholder="z. B. ronny">' +
      '<label for="auralis-cloud-pin">PIN (mind. 4 Zeichen)</label>' +
      '<input id="auralis-cloud-pin" type="password" autocomplete="current-password" placeholder="PIN">' +
      '<div class="row">' +
      '<button id="auralis-cloud-save" type="button">In Cloud speichern</button>' +
      '<button id="auralis-cloud-load" type="button" class="secondary">Aus Cloud laden</button>' +
      '</div>' +
      '<hr style="border:0;border-top:1px solid #8a6a24;margin:14px 0 4px">' +
      '<h3>👤 Cloud-Konto</h3>' +
      '<p>Registrierte Konten werden automatisch in der Cloud gespeichert – jedes Konto getrennt mit nur seinem eigenen Spielfortschritt. Das Passwort liegt nur als Hash in der Cloud, nie im Klartext. Auf einem neuen Gerät holst du dein Konto hier zurück und meldest dich dann normal im Spiel an.</p>' +
      '<label for="auralis-cloud-account">Benutzername</label>' +
      '<input id="auralis-cloud-account" type="text" autocomplete="username" maxlength="32" placeholder="Dein Benutzername im Spiel">' +
      '<div class="row">' +
      '<button id="auralis-cloud-account-load" type="button" class="secondary">Konto aus Cloud laden</button>' +
      '</div>' +
      '<div id="auralis-cloud-status" role="status"></div>' +
      '<button id="auralis-cloud-disconnect" type="button">Cloud-Verbindung auf diesem Gerät trennen</button>';

    document.body.appendChild(panel);
    document.body.appendChild(btn);

    // PC-Download nur im Browser anbieten, nicht in der PC-App selbst
    // (dort läuft das Spiel lokal über 127.0.0.1/localhost).
    var host = (window.location && window.location.hostname) || '';
    if (host !== '127.0.0.1' && host !== 'localhost' && host !== '::1') {
      var dlBtn = document.createElement('a');
      dlBtn.id = 'auralis-download-btn';
      dlBtn.href = 'https://github.com/GeForce008/RoV/releases/latest/download/Auralis-PC-Windows.zip';
      dlBtn.target = '_blank';
      dlBtn.rel = 'noopener';
      dlBtn.title = 'Auralis als PC-Version für Windows herunterladen (Launcher mit automatischen Updates)';
      dlBtn.textContent = '⬇️ PC-Download';
      document.body.appendChild(dlBtn);
    }

    nameInput = panel.querySelector('#auralis-cloud-name');
    pinInput = panel.querySelector('#auralis-cloud-pin');
    statusEl = panel.querySelector('#auralis-cloud-status');
    var saveBtn = panel.querySelector('#auralis-cloud-save');
    var loadBtn = panel.querySelector('#auralis-cloud-load');
    var disconnectBtn = panel.querySelector('#auralis-cloud-disconnect');
    accountInput = panel.querySelector('#auralis-cloud-account');
    var accountLoadBtn = panel.querySelector('#auralis-cloud-account-load');

    var meta = getMeta();
    if (meta) {
      nameInput.value = meta.name;
      setStatus('Verbunden als „' + meta.name + '“. Änderungen werden automatisch in der Cloud gespeichert.', false);
    }
    setButtonState('idle');

    btn.addEventListener('click', function () {
      panel.style.display = panel.style.display === 'block' ? 'none' : 'block';
    });

    function run(action, doneText, reload) {
      if (busy) return;
      busy = true;
      saveBtn.disabled = true;
      loadBtn.disabled = true;
      setStatus('Bitte warten …', false);
      action(nameInput.value, pinInput.value).then(function (name) {
        setButtonState('ok');
        setStatus(doneText.replace('{name}', name), false);
        if (reload) setTimeout(function () { window.location.reload(); }, 600);
      }).catch(function (err) {
        setButtonState('error');
        setStatus(friendlyError(err), true);
      }).then(function () {
        busy = false;
        saveBtn.disabled = false;
        loadBtn.disabled = false;
      });
    }

    saveBtn.addEventListener('click', function () {
      run(saveToCloud, 'Gespeichert! Ab jetzt wird automatisch in der Cloud gespeichert („{name}“).', false);
    });
    loadBtn.addEventListener('click', function () {
      run(function (n, p) { return loadFromCloud(n, p, false); },
        'Cloud-Spielstand geladen („{name}“). Seite wird neu geladen …', true);
    });
    accountLoadBtn.addEventListener('click', function () {
      if (busy) return;
      busy = true;
      accountLoadBtn.disabled = true;
      setStatus('Bitte warten …', false);
      loadAccountFromCloud(accountInput.value, false).then(function (username) {
        setButtonState('ok');
        setStatus('Konto „' + username + '“ geladen. Seite wird neu geladen – danach normal im Spiel anmelden.', false);
        setTimeout(function () { window.location.reload(); }, 600);
      }).catch(function (err) {
        setButtonState('error');
        setStatus(friendlyError(err), true);
      }).then(function () {
        busy = false;
        accountLoadBtn.disabled = false;
      });
    });
    disconnectBtn.addEventListener('click', function () {
      setMeta(null);
      pinInput.value = '';
      setButtonState('idle');
      setStatus('Getrennt. Automatisch gespeichert wird auf diesem Gerät nicht mehr. Der Cloud-Spielstand bleibt erhalten.', false);
    });
  }

  scheduleAccountSync();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildUi);
  } else {
    buildUi();
  }

  window.__auralisCloud = {
    save: saveToCloud,
    load: loadFromCloud,
    syncAccounts: syncAccounts,
    loadAccount: loadAccountFromCloud,
    ensureLocalAccount: ensureLocalAccount,
    flush: flushPendingUploads,
    _test: {
      setDbAdapter: function (adapter) { dbAdapter = adapter; dbPromise = null; },
      hashPin: hashPin,
      normalizeName: normalizeName,
      validName: validName,
      getMeta: getMeta,
      scheduleAutoSave: scheduleAutoSave,
      collectLocalSave: collectLocalSave,
      charactersForAccount: charactersForAccount,
      findLocalAccount: findLocalAccount,
      scheduleAccountSync: scheduleAccountSync,
      flushPendingUploads: flushPendingUploads,
      minUploadIntervalMs: MIN_UPLOAD_INTERVAL_MS,
      autoSaveDelayMs: AUTO_SAVE_DELAY_MS
    }
  };
})();

/* Auralis FPS-Zaehler: nur PC-App (localhost) oder ?fps=1, Taste F9 schaltet um */
(function () {
  try {
    var local = /^(127\.0\.0\.1|localhost|::1)$/.test(window.location.hostname);
    var forced = /[?&]fps=1/.test(window.location.search);
    if (!local && !forced) return;
    var el = document.createElement('div');
    el.textContent = 'FPS …';
    el.style.cssText = 'position:fixed;left:10px;bottom:10px;z-index:99999;background:rgba(10,10,18,.72);color:#ffd54f;font:600 13px system-ui,sans-serif;padding:4px 9px;border:1px solid rgba(255,213,79,.45);border-radius:8px;pointer-events:none';
    var frames = 0, last = performance.now(), shown = true;
    function loop(now) {
      frames++;
      if (now - last >= 500) {
        el.textContent = 'FPS ' + Math.round(frames * 1000 / (now - last));
        frames = 0; last = now;
      }
      requestAnimationFrame(loop);
    }
    function mount() {
      if (document.body && !el.parentNode) document.body.appendChild(el);
      requestAnimationFrame(loop);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
    else mount();
    window.addEventListener('keydown', function (e) {
      if (e.key === 'F9') { shown = !shown; el.style.display = shown ? '' : 'none'; }
    });
  } catch (e) { /* FPS-Zaehler darf nie das Spiel stoeren */ }
})();

/* Auralis Update-Button (Hotfix 28.1, Ronnys Wunsch): neue Version direkt
   laden, ohne Browser/Desktop-App neu zu starten.
   - Button „🔄 Update“ unten rechts über dem Cloud-Button.
   - Klick: prüft die Live-Datei auf GitHub Pages (HEAD, no-store),
     vergleicht Größe/Last-Modified mit dem Stand beim Laden der Seite
     und zusätzlich die Versionsnummer im Spiel mit der Live-Version.
   - Neue Version da: nach Bestätigung Spielstand-Uploads flushen und
     neu laden (Browser: Cache-Buster; PC-App: Launcher lädt per
     /__auralis/update die neue Datei lokal herunter, dann Reload).
   - Alle 5 Minuten dezenter Check: roter Punkt am Button, kein Popup. */
(function () {
  'use strict';
  if (window.__auralisUpdate) return;
  // Stufe 41: Im Editor kein Spiel-Update-Button (Editor v1.1 ist
  // unabhängig, aktualisiert sich über die live geladene editor.html).
  var IS_EDITOR = !!window.__AURALIS_EDITOR_APP || /editor/i.test(location.pathname) || /[?&]editor/.test(location.search);
  if (IS_EDITOR) { window.__auralisUpdate = { editor: true }; return; }
  var LIVE_URL = 'https://geforce008.github.io/RoV/index.html';
  var CHECK_INTERVAL_MS = 5 * 60 * 1000;
  var local = /^(127\.0\.0\.1|localhost|::1)$/.test(window.location.hostname);
  var baseline = null;      // Fingerabdruck der Live-Datei beim Seitenstart
  var updateAvailable = false;
  var busy = false;
  var btn = null, badge = null, label = null;

  function fingerprint(headers) {
    var size = headers.get('content-length') || '';
    var modified = headers.get('last-modified') || '';
    var etag = '';
    try { etag = headers.get('etag') || ''; } catch (e) { /* cross-origin nicht lesbar */ }
    return size + '|' + modified + '|' + etag;
  }
  function headLive() {
    if (typeof fetch !== 'function') return Promise.reject(new Error('fetch fehlt'));
    return fetch(LIVE_URL, { method: 'HEAD', cache: 'no-store' }).then(function (resp) {
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      return fingerprint(resp.headers);
    });
  }
  function runningVersion() {
    try {
      var m = document.body && document.body.textContent.match(/Auralis v(\d+(?:\.\d+)*)/);
      return m ? m[1] : null;
    } catch (e) { return null; }
  }
  function versionNewer(live, running) {
    if (!live || !running) return false;
    var a = live.split('.').map(Number), b = running.split('.').map(Number);
    for (var i = 0; i < Math.max(a.length, b.length); i++) {
      if ((a[i] || 0) > (b[i] || 0)) return true;
      if ((a[i] || 0) < (b[i] || 0)) return false;
    }
    return false;
  }
  // Nur beim Klick (nicht periodisch): Live-Version aus der Datei lesen,
  // falls die Seite selbst noch eine alte gecachte Version ist.
  function liveVersion() {
    if (typeof fetch !== 'function') return Promise.resolve(null);
    return fetch(LIVE_URL + '?v=' + Date.now(), { cache: 'no-store' })
      .then(function (resp) { return resp.ok ? resp.text() : ''; })
      .then(function (html) {
        var m = html.match(/Auralis v(\d+(?:\.\d+)*)/);
        return m ? m[1] : null;
      }).catch(function () { return null; });
  }
  function setBadge(on) {
    updateAvailable = on;
    if (badge) badge.style.display = on ? 'block' : 'none';
    if (btn) btn.title = on
      ? 'Neue Version verfügbar – klicken, um sie direkt zu laden'
      : 'Auf neue Version prüfen und direkt laden (ohne App-Neustart)';
  }
  function toast(text) {
    try {
      var el = document.getElementById('auralis-cloud-toast');
      if (!el) {
        el = document.createElement('div');
        el.id = 'auralis-cloud-toast';
        el.style.cssText = 'position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:100000;background:rgba(20,16,8,.95);color:#f5d67b;border:1px solid #b48a2f;border-radius:999px;padding:10px 18px;font:600 14px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.55);max-width:calc(100vw - 32px);text-align:center';
        document.body.appendChild(el);
      }
      el.textContent = text;
      el.style.display = 'block';
      clearTimeout(toast._timer);
      toast._timer = setTimeout(function () { el.style.display = 'none'; }, 5000);
    } catch (e) { /* Spiel nie stören */ }
  }
  function saveAndReload() {
    // Ausstehende Cloud-Uploads sofort losschicken; der Spielstand selbst
    // liegt persistent im localStorage und überlebt den Reload.
    try { if (window.__auralisCloud && window.__auralisCloud.flush) window.__auralisCloud.flush(); } catch (e) { /* ignorieren */ }
    toast('🔄 Neue Version wird geladen …');
    setTimeout(function () {
      if (local) {
        window.location.reload();
      } else {
        var url = window.location.pathname + '?v=' + Date.now();
        window.location.href = url;
      }
    }, 700);
  }
  function applyUpdate() {
    if (!local) { saveAndReload(); return Promise.resolve(true); }
    // PC-App: Launcher (ab v4) lädt die neue Spieldatei lokal herunter,
    // danach Reload – kein App-Neustart nötig.
    toast('🔄 Update wird heruntergeladen …');
    return fetch('/__auralis/update', { method: 'POST' }).then(function (resp) {
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      saveAndReload();
      return true;
    }).catch(function () {
      // Alter Launcher ohne Update-Endpoint: ehrlich sagen, was geht.
      window.alert('Neue Version verfügbar! Deine PC-App ist noch eine ältere Launcher-Version und kann das Update nicht im laufenden Spiel laden.\n\nBitte die PC-App einmal schließen und neu starten – dann lädt sie die neue Version automatisch. Danach geht es mit diesem Button ohne Neustart.');
      return false;
    });
  }
  function check(manual) {
    if (busy) return Promise.resolve(updateAvailable);
    busy = true;
    if (manual && label) label.textContent = '🔄 …';
    return headLive().then(function (fp) {
      if (baseline === null) baseline = fp;
      var changed = fp !== baseline;
      if (!manual) { setBadge(changed); busy = false; return changed; }
      // Manuell: zusätzlich Versionsnummern vergleichen (alte Cache-Seite).
      return liveVersion().then(function (live) {
        var running = runningVersion();
        var available = changed || versionNewer(live, running);
        setBadge(available);
        busy = false;
        if (label) label.textContent = '🔄 Update';
        if (!available) {
          toast('✅ Du hast schon die neueste Version' + (running ? ' (v' + running + ')' : '') + '.');
          return false;
        }
        var label = live && versionNewer(live, running) ? ' v' + live : '';
        if (window.confirm('Neue Version' + label + ' verfügbar!\n\nSpielstand wird gesichert und die neue Version direkt geladen – ohne die App neu zu starten. Weiter?')) {
          return applyUpdate();
        }
        return true;
      });
    }).catch(function () {
      busy = false;
      if (label) label.textContent = '🔄 Update';
      if (manual) toast('🔄 Update-Prüfung fehlgeschlagen – Internet prüfen.');
      return updateAvailable;
    });
  }
  function buildUi() {
    if (!document.body || btn) return;
    btn = document.createElement('button');
    btn.id = 'auralis-update-btn';
    btn.type = 'button';
    label = document.createElement('span');
    label.textContent = '🔄 Update';
    btn.appendChild(label);
    btn.style.cssText = 'position:fixed;right:12px;bottom:58px;z-index:99999;background:rgba(20,16,8,.92);color:#f5d67b;border:1px solid #b48a2f;border-radius:999px;padding:8px 14px;font:600 14px system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.5)';
    badge = document.createElement('span');
    badge.style.cssText = 'display:none;position:absolute;top:-3px;right:-3px;width:12px;height:12px;border-radius:50%;background:#e53935;border:2px solid #fff3e0';
    btn.appendChild(badge);
    btn.addEventListener('click', function () { check(true); });
    document.body.appendChild(btn);
    setBadge(updateAvailable);
    // Ausgangsstand merken + alle 5 Minuten dezent prüfen (nur Punkt).
    headLive().then(function (fp) { if (baseline === null) baseline = fp; }).catch(function () { /* offline ok */ });
    setInterval(function () { check(false); }, CHECK_INTERVAL_MS);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildUi);
  } else {
    buildUi();
  }
  window.__auralisUpdate = {
    check: function () { return check(true); },
    _test: { versionNewer: versionNewer, fingerprint: fingerprint, intervalMs: CHECK_INTERVAL_MS }
  };
})();
