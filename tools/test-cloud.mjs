import fs from 'node:fs';
import assert from 'node:assert';
import nodeCrypto from 'node:crypto';
import { JSDOM } from '/home/hatch/workspace/tools/uitest/node_modules/jsdom/lib/api.js';

const overlay = fs.readFileSync(new URL('./cloud-overlay.js', import.meta.url), 'utf8');
const dom = new JSDOM('<!doctype html><html><head><title>t</title></head><body><div id="game"></div></body></html>', {
  url: 'https://geforce008.github.io/RoV/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
});
const w = dom.window;
Object.defineProperty(w, 'crypto', { value: globalThis.crypto, configurable: true });
w.eval(overlay);

const cloud = w.__auralisCloud;
assert.ok(cloud, 'cloud api exists');
assert.ok(w.document.querySelector('#auralis-cloud-btn'), 'button rendered');
assert.ok(w.document.querySelector('#auralis-cloud-panel'), 'panel rendered');
assert.ok(w.document.querySelector('#auralis-cloud-account'), 'account input rendered');
assert.ok(w.document.querySelector('#auralis-cloud-account-load'), 'account load button rendered');

const store = new Map(); // "collection/name" -> doc
const setCalls = { cloudSaves: 0, accounts: 0 };
cloud._test.setDbAdapter({
  get: async (collection, name) => {
    const k = collection + '/' + name;
    return store.has(k) ? { ...store.get(k) } : null;
  },
  set: async (collection, name, obj) => {
    setCalls[collection] = (setCalls[collection] || 0) + 1;
    store.set(collection + '/' + name, { ...obj });
  },
});

const accRonny = { id: 'acc-ronny', username: 'Ronny', email: 'ronny@example.de', salt: 'aa11', hash: 'hash-ronny', algo: 'pbkdf2-sha256', iterations: 150000, createdAt: 1, lastLoginAt: 2 };
const accSanny = { id: 'acc-sanny', username: 'Sanny', email: 'sanny@example.de', salt: 'bb22', hash: 'hash-sanny', algo: 'pbkdf2-sha256', iterations: 150000, createdAt: 3, lastLoginAt: 4 };
const charRonny = { id: 'char-r', accountId: 'acc-ronny', accountName: 'Ronny', name: 'HeldRonny', data: JSON.stringify({ accountId: 'acc-ronny', level: 12, gold: 500 }) };
const charSanny = { id: 'char-s', accountId: 'acc-sanny', accountName: 'Sanny', name: 'HeldinSanny', data: JSON.stringify({ accountId: 'acc-sanny', level: 9, gold: 77 }) };

w.localStorage.setItem('auralis-accounts-v1', JSON.stringify([accRonny, accSanny]));
w.localStorage.setItem('auralis-characters-v1', JSON.stringify([charRonny, charSanny]));
w.localStorage.setItem('auralis-session-v1', 'session-xyz');

// --- Konto-Sync: getrennt pro Account, nur Hash ---
const res = await cloud.syncAccounts();
assert.deepEqual(res.synced.sort(), ['Ronny', 'Sanny']);
assert.deepEqual(res.conflicts, []);
const docR = store.get('accounts/ronny');
const docS = store.get('accounts/sanny');
assert.ok(docR && docS, 'separate account docs');
assert.equal(docR.accountId, 'acc-ronny');
assert.equal(docS.accountId, 'acc-sanny');
assert.ok(docR.characters.includes('HeldRonny') && !docR.characters.includes('HeldinSanny'), 'ronny doc only ronny progress');
assert.ok(docS.characters.includes('HeldinSanny') && !docS.characters.includes('HeldRonny'), 'sanny doc only sanny progress');
assert.ok(docR.account.includes('hash-ronny') && docR.account.includes('aa11'), 'hash+salt stored');
assert.ok(!JSON.stringify(docR).toLowerCase().includes('password'), 'no password field');
console.log('account sync separated ok');

// --- Fremdschutz: andere Konto-id überschreibt nicht ---
w.localStorage.setItem('auralis-accounts-v1', JSON.stringify([{ ...accRonny, id: 'acc-fremd', hash: 'hash-fremd' }, accSanny]));
const res2 = await cloud.syncAccounts();
assert.deepEqual(res2.conflicts, ['Ronny']);
assert.equal(store.get('accounts/ronny').accountId, 'acc-ronny', 'foreign account not overwritten');
assert.ok(store.get('accounts/ronny').account.includes('hash-ronny'));
w.localStorage.setItem('auralis-accounts-v1', JSON.stringify([accRonny, accSanny]));
console.log('foreign account protection ok');

// --- Konto-Import: nur dieses Konto, anderes bleibt ---
w.localStorage.setItem('auralis-accounts-v1', JSON.stringify([accSanny]));
w.localStorage.setItem('auralis-characters-v1', JSON.stringify([charSanny]));
const imported = await cloud.loadAccount('RONNY', true);
assert.equal(imported, 'Ronny');
const accountsAfter = JSON.parse(w.localStorage.getItem('auralis-accounts-v1'));
assert.deepEqual(accountsAfter.map(a => a.username).sort(), ['Ronny', 'Sanny'], 'other local account kept');
const charsAfter = JSON.parse(w.localStorage.getItem('auralis-characters-v1'));
assert.deepEqual(charsAfter.map(c => c.name).sort(), ['HeldRonny', 'HeldinSanny']);
assert.equal(w.localStorage.getItem('auralis-session-v1'), null, 'session cleared');
await assert.rejects(() => cloud.loadAccount('niemand', true), /noch kein Konto in der Cloud/);
console.log('account import ok');

// --- Bestehende cloudSaves-Funktion unverändert ---
await cloud.save('Ronny', '1234');
assert.ok(store.has('cloudSaves/ronny'), 'cloudSave doc created');
const doc = store.get('cloudSaves/ronny');
assert.match(doc.pinHash, /^[0-9a-f]{64}$/);
assert.ok(!JSON.stringify(doc).includes('"1234"'), 'pin not stored plaintext');
assert.equal(cloud._test.getMeta().name, 'ronny');
const before = store.get('cloudSaves/ronny').data;
await assert.rejects(() => cloud.save('ronny', '9999'), /vergeben oder PIN falsch/);
assert.equal(store.get('cloudSaves/ronny').data, before);
await assert.rejects(() => cloud.save('ronny', '12'), /mindestens 4/);
await assert.rejects(() => cloud.load('ronny', '0000', true), /PIN falsch/);
await assert.rejects(() => cloud.load('niemand', '1234', true), /noch keinen Cloud-Spielstand/);
console.log('cloudSaves unchanged ok');

// --- Auto-Sync entprellt (Konten + cloudSaves): 3 Änderungen -> je 1 Runde ---
await new Promise(r => setTimeout(r, 5500)); // ausstehende Timer auslaufen lassen
const savesBefore = setCalls.cloudSaves;
const accBefore = setCalls.accounts;
const charRonny2 = { ...charRonny, data: JSON.stringify({ accountId: 'acc-ronny', level: 13, gold: 900 }) };
w.localStorage.setItem('auralis-characters-v1', JSON.stringify([charRonny2, charSanny]));
w.localStorage.setItem('auralis-characters-v1', JSON.stringify([charRonny2, charSanny]));
w.localStorage.setItem('auralis-accounts-v1', JSON.stringify([accRonny, accSanny]));
await new Promise(r => setTimeout(r, 1500));
assert.equal(setCalls.cloudSaves, savesBefore, 'no cloudSave upload before debounce');
assert.equal(setCalls.accounts, accBefore, 'no account upload before debounce');
// Performance-Drosselung: Uploads höchstens alle 60 s, Flush beim Schließen
assert.equal(cloud._test.minUploadIntervalMs, 60000, 'upload throttle 60s');
cloud._test.flushPendingUploads();
await new Promise(r => setTimeout(r, 500));
assert.equal(setCalls.cloudSaves, savesBefore + 1, 'exactly one debounced cloudSave upload');
assert.equal(setCalls.accounts, accBefore + 4, 'one debounced sync round (2 accounts x username+email doc)');
assert.ok(store.has('accounts/ronny@example.de'), 'email doc synced for email login');
assert.ok(store.has('accounts/sanny@example.de'), 'email doc synced for sanny');
assert.ok(JSON.parse(JSON.parse(store.get('accounts/ronny').characters)[0].data).level === 13, 'new progress synced');
assert.ok(!store.get('accounts/sanny').characters.includes('13'), 'progress stays separated');
assert.equal(w.document.querySelector('#auralis-cloud-btn').textContent, '☁️ ✓');
console.log('auto-sync debounce ok');

// --- Login-Fallback: Nutzer nur in Cloud -> Auto-Import, Passwort prüft das Spiel ---
function gameHash(password, saltHex, iterations) {
  return nodeCrypto.pbkdf2Sync(password, Buffer.from(saltHex, 'hex'), iterations, 32, 'sha256').toString('hex');
}
const loginSalt = '0123456789abcdef0123456789abcdef';
const accLogin = {
  id: 'acc-login', username: 'LoginHeld', email: 'login@example.de', salt: loginSalt,
  hash: gameHash('geheim123', loginSalt, 150000), algo: 'pbkdf2-sha256', iterations: 150000,
  createdAt: 5, lastLoginAt: 6,
};
const charLogin = { id: 'char-l', accountId: 'acc-login', accountName: 'LoginHeld', name: 'HeldLogin', data: JSON.stringify({ accountId: 'acc-login', level: 20 }) };
// Registrierung auf Gerät A: lokal anlegen + in Cloud syncen
w.localStorage.setItem('auralis-accounts-v1', JSON.stringify([accLogin]));
w.localStorage.setItem('auralis-characters-v1', JSON.stringify([charLogin]));
await cloud.syncAccounts();
assert.ok(store.has('accounts/loginheld'), 'username doc in cloud');
assert.ok(store.has('accounts/login@example.de'), 'email doc in cloud');
// Gerät B / Launcher: lokal nur Sanny, LoginHeld existiert lokal nicht
w.localStorage.setItem('auralis-accounts-v1', JSON.stringify([accSanny]));
w.localStorage.setItem('auralis-characters-v1', JSON.stringify([charSanny]));
assert.equal(cloud._test.findLocalAccount('LoginHeld'), null, 'not local before fallback');
const fb1 = await cloud.ensureLocalAccount('loginheld'); // Kleinschreibung egal
assert.equal(fb1.status, 'imported');
assert.equal(fb1.username, 'LoginHeld');
let accs = JSON.parse(w.localStorage.getItem('auralis-accounts-v1'));
assert.deepEqual(accs.map(a => a.username).sort(), ['LoginHeld', 'Sanny'], 'import keeps other account');
let chs = JSON.parse(w.localStorage.getItem('auralis-characters-v1'));
assert.deepEqual(chs.map(c => c.name).sort(), ['HeldLogin', 'HeldinSanny'], 'only own characters imported');
// Spiel-Hash-Check: richtiges Passwort geht, falsches scheitert (kein Bypass)
const importedAcc = accs.find(a => a.username === 'LoginHeld');
assert.equal(gameHash('geheim123', importedAcc.salt, importedAcc.iterations), importedAcc.hash, 'correct password passes');
assert.notEqual(gameHash('falsch123', importedAcc.salt, importedAcc.iterations), importedAcc.hash, 'wrong password fails');
assert.ok(!JSON.stringify(store.get('accounts/loginheld')).includes('geheim123'), 'password never in cloud plaintext');
// Schon lokal vorhanden -> kein Import nötig
assert.equal((await cloud.ensureLocalAccount('LOGINHELD')).status, 'local');
// Login per E-Mail (Großschreibung egal) nach lokalem Entfernen
w.localStorage.setItem('auralis-accounts-v1', JSON.stringify([accSanny]));
w.localStorage.setItem('auralis-characters-v1', JSON.stringify([charSanny]));
const fb2 = await cloud.ensureLocalAccount('LOGIN@EXAMPLE.DE');
assert.equal(fb2.status, 'imported', 'email login fallback imports');
accs = JSON.parse(w.localStorage.getItem('auralis-accounts-v1'));
assert.ok(accs.some(a => a.username === 'LoginHeld') && accs.some(a => a.username === 'Sanny'));
// Unbekannter Nutzer bleibt unbekannt, lokale Daten unverändert
const beforeUnknown = w.localStorage.getItem('auralis-accounts-v1');
assert.equal((await cloud.ensureLocalAccount('gibtsnicht')).status, 'not-found');
assert.equal(w.localStorage.getItem('auralis-accounts-v1'), beforeUnknown, 'unknown user changes nothing');
console.log('login fallback ok');

// --- DOM: Login-Klick wird abgefangen, Import, dann normaler Login ---
w.localStorage.setItem('auralis-accounts-v1', JSON.stringify([accSanny]));
w.localStorage.setItem('auralis-characters-v1', JSON.stringify([charSanny]));
const form = w.document.createElement('div');
form.innerHTML = '<input name="identifier" value="LoginHeld"><input name="password" type="password" value="falsch123">' +
  '<button type="button">Einloggen &amp; Server wählen</button><div id="login-error"></div>';
w.document.body.appendChild(form);
let loginClicks = 0;
form.querySelector('button').addEventListener('click', () => {
  loginClicks++;
  // Spiel-Login simulieren: nur lokal suchen + Hash prüfen
  const idf = form.querySelector('input[name="identifier"]').value.trim().toLowerCase();
  const pw = form.querySelector('input[name="password"]').value;
  const acc = JSON.parse(w.localStorage.getItem('auralis-accounts-v1'))
    .find(a => a.username.toLowerCase() === idf || a.email.toLowerCase() === idf);
  form.querySelector('#login-error').textContent = !acc
    ? 'Account nicht gefunden'
    : (gameHash(pw, acc.salt, acc.iterations) === acc.hash ? 'OK' : 'Falsches Passwort');
});
form.querySelector('button').click();
await new Promise(r => setTimeout(r, 800));
assert.equal(loginClicks, 1, 'login continued exactly once after import');
assert.equal(form.querySelector('#login-error').textContent, 'Falsches Passwort',
  'account found via cloud, wrong password still rejected');
form.querySelector('input[name="password"]').value = 'geheim123';
form.querySelector('button').click();
await new Promise(r => setTimeout(r, 300));
assert.equal(form.querySelector('#login-error').textContent, 'OK', 'correct password logs in');
console.log('login DOM intercept ok');

console.log('ALL CLOUD TESTS PASSED');
dom.window.close();
