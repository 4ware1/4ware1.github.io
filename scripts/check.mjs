import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dom = new JSDOM(fs.readFileSync(path.join(root, 'index.html'), 'utf8'), {
  url: 'https://4ware1.github.io/',
  runScripts: 'outside-only',
  pretendToBeVisual: true
});
const { window } = dom;
const { document } = window;
assert.equal(document.documentElement.lang, 'en');
for (const filename of ['data.js', 'terminal-window.js', 'app.js']) {
  window.eval(fs.readFileSync(path.join(root, 'assets/js', filename), 'utf8'));
}
for (const asset of document.querySelectorAll('link[href], script[src]')) {
  const url = new URL(asset.getAttribute('href') || asset.getAttribute('src'), window.location.href);
  assert.ok(fs.existsSync(path.join(root, decodeURIComponent(url.pathname.slice(1)))));
}
for (const filename of ['data.js', 'terminal-window.js', 'app.js']) {
  const script = fs.readFileSync(path.join(root, 'assets/js', filename));
  const version = createHash('sha256').update(script).digest('hex').slice(0, 12);
  assert.equal(document.querySelector(`script[src^="assets/js/${filename}"]`).getAttribute('src'), `assets/js/${filename}?v=${version}`);
}
const nextRoute = () => new Promise(resolve => setTimeout(resolve, 15));
async function navigate(route) {
  window.location.hash = `#/${route}`;
  await nextRoute();
}
function command(text) {
  document.getElementById('terminal-input').value = text;
  document.getElementById('terminal-form').dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }));
}

assert.match(document.getElementById('view').textContent, /OSCP/);
assert.match(document.getElementById('view').textContent, /Location/);
await navigate('certificates');
assert.match(document.querySelector('#view h1').textContent, /Certificates/);
assert.ok(document.querySelector('a[href^="https://certs.ine.com/"]'));
assert.ok(fs.existsSync(path.join(root, document.querySelector('.certificate-image').getAttribute('src'))));
const searchShortcut = new window.KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
document.body.dispatchEvent(searchShortcut);
await nextRoute();
assert.equal(searchShortcut.defaultPrevented, true);
assert.equal(window.location.hash, '#/tryhackme');
assert.equal(document.activeElement, document.getElementById('machine-search'));
const focusedSearch = document.activeElement;
const typedSlash = new window.KeyboardEvent('keydown', { key: '/', bubbles: true, cancelable: true });
focusedSearch.dispatchEvent(typedSlash);
await nextRoute();
assert.equal(typedSlash.defaultPrevented, false);
assert.equal(document.activeElement, focusedSearch);
assert.equal(document.getElementById('machine-search'), focusedSearch);
await navigate('about');
document.querySelector('[data-focus-search]').click();
await nextRoute();
assert.equal(window.location.hash, '#/tryhackme');
assert.equal(document.activeElement, document.getElementById('machine-search'));
assert.equal(document.querySelectorAll('#machine-list tr').length, 13);
const search = document.getElementById('machine-search');
search.value = 'clipbucket';
search.dispatchEvent(new window.Event('input', { bubbles: true }));
assert.equal(document.querySelectorAll('#machine-list tr').length, 1);
const machineLink = document.querySelector('[data-open]');
assert.match(machineLink.textContent, /vulnnet-v1/);
await navigate('tryhackme/vulnnet-v1');
assert.match(document.getElementById('article').textContent, /Initial Reconnaissance/);
assert.match(document.getElementById('article').textContent, /Privilege Escalation/);
assert.equal(document.querySelectorAll('#article img').length, 2);
assert.equal(document.getElementById('article').lang, 'en');
for (const image of document.querySelectorAll('#article img')) {
  assert.ok(fs.existsSync(path.join(root, decodeURIComponent(image.getAttribute('src')))));
}
for (const machine of window.PORTFOLIO_DATA.machines) {
  const content = new JSDOM(machine.html).window.document;
  assert.ok(content.body.textContent.length > 600, `Writeup incompleto: ${machine.slug}`);
  assert.equal(content.querySelectorAll('script, iframe, object').length, 0);
  for (const element of content.querySelectorAll('*')) {
    assert.ok([...element.attributes].every(attribute => !attribute.name.startsWith('on')));
  }
}

document.getElementById('terminal-toggle').click();
assert.equal(document.getElementById('terminal-window').hidden, false);
command('whoami');
assert.match(document.querySelector('#terminal-output .terminal-line:last-child').textContent, /TryHackMe and Hack The Box:[\s\S]*OSCP/);
command('help');
assert.match(document.querySelector('#terminal-output .terminal-line:last-child').textContent, /Alt\+F7/);
command('ls about.txt');
assert.equal(document.querySelector('#terminal-output .terminal-line:last-child').textContent, 'about.txt');
command('cd writeups/tryhackme');
command('cat smol.md');
await nextRoute();
assert.match(document.getElementById('article').textContent, /Reconocimiento/);
assert.equal(document.getElementById('article').lang, 'es');
command('cd ../../certificates');
await nextRoute();
assert.match(document.getElementById('view').textContent, /eJPT/);
document.getElementById('terminal-maximize').click();
assert.equal(document.getElementById('terminal-maximize').getAttribute('aria-pressed'), 'true');
document.getElementById('terminal-maximize').click();
assert.equal(document.getElementById('terminal-maximize').getAttribute('aria-pressed'), 'false');
const handle = document.getElementById('terminal-handle');
const panel = document.getElementById('terminal-window');
const left = parseFloat(panel.style.left);
handle.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'F7', altKey: true, bubbles: true }));
handle.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
assert.ok(parseFloat(panel.style.left) < left);
handle.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
document.getElementById('terminal-minimize').click();
assert.equal(panel.hidden, true);
await navigate('hackthebox');
assert.equal(document.querySelectorAll('.pending-table tbody tr').length, 7);
assert.equal(document.querySelectorAll('.pending-table a').length, 0);
window.close();
console.log('Verified full writeups, local images, the certificate, navigation, and the floating terminal.');
