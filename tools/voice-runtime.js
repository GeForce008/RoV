/* Auralis Sprachausgabe: vorproduzierte deutsche Stimmen fuer Questgeber & NPCs.
   Abschaltbar in Hilfe & Einstellungen (Sprachausgabe An/Aus + Sprach-Lautstaerke). */
(function () {
  'use strict';
  var AUDIO = __AUDIO_MAP__;
  var SPEAKER_PERSONA = __SPEAKER_PERSONA__;
  var THANKS = __THANKS__;
  var settings = { enabled: true, volume: 0.9, muted: false };
  var current = null;      // {audio, kind, key}
  var queue = [];          // {persona, spoken, kind, vol, key}
  var lastDialog = null;   // {name, raw}
  var forced = false;      // Vorlesen/Test-Button: auch bei 'Aus' einmal sprechen

  function spokenText(raw) {
    var t = String(raw == null ? '' : raw);
    t = t.replace(/Ich bin \{name\}\.\s*/g, '');
    t = t.split('{player}').join('Reisender');
    t = t.split('{name}').join('');
    t = t.replace('(Menü → Haus & Wohnen)', 'im Menü Haus und Wohnen');
    t = t.replace(/\(([^)]*)\)/g, ', $1,');
    t = t.split('×').join(' mal ');
    t = t.split('→').join(' ');
    t = t.split('&').join(' und ');
    t = t.replace(/(\w)\/(\w)/g, '$1 oder $2');
    t = t.replace(/\bShift\b/g, 'Umschalttaste');
    t = t.replace(/[„“”"]/g, '');
    t = t.replace(/\s+/g, ' ').replace(/\s+([,.!?;:])/g, '$1').replace(/,\s*,/g, ',').trim();
    if (t === 'Honig, goldener Honig!') t = 'Honig! Goldener Honig, frisch aus Rebenhain!';
    return t;
  }
  function fnv1a(str) {
    var bytes = new TextEncoder().encode(str);
    var h = 0x811c9dc5;
    for (var i = 0; i < bytes.length; i++) { h ^= bytes[i]; h = Math.imul(h, 0x01000193) >>> 0; }
    return ('0000000' + h.toString(16)).slice(-8);
  }
  function personaOf(name) { return SPEAKER_PERSONA[name] || 'f_warm'; }
  function active() { return (settings.enabled || forced) && !settings.muted && settings.volume > 0; }

  function stop(keepForce) {
    queue = [];
    if (!keepForce) forced = false;
    if (current) {
      try { current.audio.pause(); current.audio.removeAttribute('src'); } catch (e) {}
      current = null;
    }
  }
  function startNext() {
    if (current || !queue.length) return;
    if (!active()) { queue = []; return; }
    var item = queue.shift();
    var data = AUDIO[fnv1a(item.persona + '|' + item.spoken)];
    if (!data) { startNext(); return; }
    var audio = new Audio('data:audio/mpeg;base64,' + data);
    audio.volume = Math.max(0, Math.min(1, settings.volume * (item.vol == null ? 1 : item.vol)));
    current = { audio: audio, kind: item.kind, key: item.key || null };
    audio.onended = function () { if (current && current.audio === audio) { current = null; if (!queue.length) forced = false; startNext(); } };
    audio.onerror = function () { if (current && current.audio === audio) { current = null; startNext(); } };
    var p = audio.play();
    if (p && p.catch) p.catch(function () {
      // Autoplay blockiert (z. B. Greeting vor erster Interaktion): leise verwerfen.
      if (current && current.audio === audio) { current = null; if (item.kind !== 'greeting') startNext(); else queue = []; }
    });
  }
  function enqueue(items, interrupt) {
    if (!active()) return false;
    if (interrupt) stop(true);
    for (var i = 0; i < items.length; i++) queue.push(items[i]);
    startNext();
    return true;
  }
  function line(speaker, raw, kind, vol, key) {
    return { persona: personaOf(speaker), spoken: spokenText(raw), kind: kind, vol: vol, key: key || null };
  }
  function dialogueItems(lines) {
    var items = [];
    (lines || []).forEach(function (d) {
      var m = String(d).match(/^([^:]+):\s*([\s\S]*)$/);
      if (m) items.push(line(m[1].trim(), m[2], 'story'));
      else items.push(line('Seherin Ylva', d, 'story'));
    });
    return items;
  }

  window.__auralisVoice = {
    setSettings: function (s) {
      if (!s) return;
      settings.enabled = s.voice !== false && s.voiceEnabled !== false;
      settings.volume = Math.max(0, Math.min(1, s.voiceVolume == null ? 0.9 : s.voiceVolume));
      settings.muted = !!s.muted;
      if (!active()) stop();
      else if (current) current.audio.volume = Math.max(0, Math.min(1, settings.volume));
    },
    playDialog: function (name, rawText) {
      lastDialog = { name: name, raw: rawText };
      enqueue([line(name, rawText, 'dialog')], true);
    },
    playGreeting: function (name, text, distance) {
      if (!active() || current || queue.length) return;
      if (text === 'o7') return;
      var vol = Math.max(0.25, Math.min(0.8, 1 - (distance || 12) / 32));
      enqueue([line(name, text, 'greeting', vol)], false);
    },
    playQuest: function (giver, title, desc, dialogue) {
      var key = 'quest:' + giver + ':' + title;
      if (current && current.key === key) { stop(); return; }
      var items = [line(giver, title + '. ' + desc, 'quest', 1, key)];
      items = items.concat(dialogueItems(dialogue));
      items.forEach(function (it) { it.key = key; });
      enqueue(items, true);
    },
    playStoryDialogue: function (lines, force) { if (force) forced = true; enqueue(dialogueItems(lines), true); },
    playThanks: function (giver, force) {
      var text = THANKS[giver];
      if (force) forced = true;
      if (text) enqueue([line(giver, text, 'thanks')], true);
    },
    replayOrStop: function (force) {
      if (current || queue.length) { stop(); return; }
      if (force) forced = true;
      if (lastDialog) enqueue([line(lastDialog.name, lastDialog.raw, 'dialog')], true);
    },
    stop: stop,
    isPlaying: function () { return !!current || queue.length > 0; },
    _test: { spokenText: spokenText, fnv1a: fnv1a, personaOf: personaOf, has: function (speaker, raw) {
      return !!AUDIO[fnv1a(personaOf(speaker) + '|' + spokenText(raw))];
    }, audioCount: Object.keys(AUDIO).length }
  };
})();
