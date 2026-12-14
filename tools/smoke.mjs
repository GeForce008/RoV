import fs from 'node:fs';
import { JSDOM } from '/home/hatch/workspace/tools/uitest/node_modules/jsdom/lib/api.js';

async function load(path, label) {
  const html = fs.readFileSync(path, 'utf8');
  const errors = [];
  const vc = new (await import('/home/hatch/workspace/tools/uitest/node_modules/jsdom/lib/jsdom/virtual-console.js')).default();
  vc.on('jsdomError', e => errors.push(String(e.detail?.message || e.message).slice(0, 200)));
  vc.on('error', m => errors.push(String(m).slice(0, 200)));
  const dom = new JSDOM(html, {
    url: 'https://geforce008.github.io/RoV/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
  });
  await new Promise(r => setTimeout(r, 4000));
  const w = dom.window;
  console.log(label, 'title:', w.document.title);
  console.log(label, 'voice runtime:', !!w.__auralisVoice, 'audio count:', w.__auralisVoice?._test.audioCount);
  console.log(label, 'body text sample:', w.document.body.textContent.replace(/\s+/g, ' ').slice(0, 200));
  console.log(label, 'errors:', errors.length);
  for (const e of [...new Set(errors)].slice(0, 8)) console.log('  ERR', e);
  dom.window.close();
}
await load(new URL('./index-before-voice.html', import.meta.url).pathname, 'BEFORE');
await load(new URL('./publish/index.html', import.meta.url).pathname, 'AFTER');
