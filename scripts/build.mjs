import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'writeups/catalog.json'), 'utf8'));
const seen = new Set();

const machines = catalog.map((machine) => {
  if (!/^[a-z0-9-]+$/.test(machine.slug) || seen.has(machine.slug)) {
    throw new Error(`Invalid or duplicate slug: ${machine.slug}`);
  }
  seen.add(machine.slug);
  const relativeDirectory = `writeups/tryhackme/${machine.slug}`;
  const directory = path.join(root, relativeDirectory);
  const markdown = fs.readFileSync(path.join(directory, 'README.md'), 'utf8');
  const rendered = marked.parse(markdown, { gfm: true }).replace(/^<h1>[\s\S]*?<\/h1>\s*/, '');
  const html = sanitizeHtml(rendered, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'details', 'summary'],
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'loading'],
      code: ['class']
    },
    allowedSchemes: ['https', 'http', 'mailto'],
    transformTags: {
      a: (_tag, attributes) => {
        let href = attributes.href || '';
        if (href && !/^[a-z]+:|^#|^\/\//i.test(href)) {
          href = `https://github.com/4ware1/4ware1.github.io/blob/main/${relativeDirectory}/${href}`;
        }
        return { tagName: 'a', attribs: { ...attributes, href, target: '_blank', rel: 'noopener noreferrer' } };
      },
      img: (_tag, attributes) => {
        const src = attributes.src || '';
        if (/^https:\/\//i.test(src)) {
          return { tagName: 'img', attribs: { ...attributes, loading: 'lazy' } };
        }
        const decoded = decodeURIComponent(src);
        const resolved = path.resolve(directory, decoded);
        if (!src || !resolved.startsWith(`${directory}${path.sep}`) || !fs.existsSync(resolved)) {
          throw new Error(`Invalid image in ${machine.slug}: ${src}`);
        }
        return {
          tagName: 'img',
          attribs: { ...attributes, src: `${relativeDirectory}/${decoded.split('/').map(encodeURIComponent).join('/')}`, loading: 'lazy' }
        };
      }
    }
  });
  return {
    ...machine,
    html,
    searchText: [machine.title, machine.summary, ...machine.tags].join(' ').toLocaleLowerCase(),
    sourceUrl: `https://github.com/4ware1/4ware1.github.io/blob/main/${relativeDirectory}/README.md`
  };
});

// These entries came from the existing site and do not yet have a linked writeup.
const pendingHtb = [
  { slug: 'lame', title: 'Lame', difficulty: 'Easy', tags: ['Linux'] },
  { slug: 'blue', title: 'Blue', difficulty: 'Easy', tags: ['Windows'] },
  { slug: 'nibbles', title: 'Nibbles', difficulty: 'Easy', tags: ['Linux', 'Web'] },
  { slug: 'valentine', title: 'Valentine', difficulty: 'Easy', tags: ['Linux', 'Heartbleed'] },
  { slug: 'tartarsauce', title: 'TartarSauce', difficulty: 'Medium', tags: ['Linux', 'Web'] },
  { slug: 'bastard', title: 'Bastard', difficulty: 'Medium', tags: ['Windows', 'Drupal'] },
  { slug: 'devel', title: 'Devel', difficulty: 'Easy', tags: ['Windows', 'FTP'] }
];
const dataScript = `window.PORTFOLIO_DATA = ${JSON.stringify({ machines, pendingHtb })};\n`;
fs.writeFileSync(path.join(root, 'assets/js/data.js'), dataScript);

const indexPath = path.join(root, 'index.html');
let index = fs.readFileSync(indexPath, 'utf8');
for (const filename of ['data.js', 'terminal-window.js', 'app.js']) {
  const script = fs.readFileSync(path.join(root, 'assets/js', filename));
  const version = createHash('sha256').update(script).digest('hex').slice(0, 12);
  const scriptTag = new RegExp(`src="assets/js/${filename.replace('.', '\\.')}([^" ]*)"`, 'g');
  if ([...index.matchAll(scriptTag)].length !== 1) {
    throw new Error(`Expected exactly one reference to assets/js/${filename} in index.html`);
  }
  index = index.replace(scriptTag, `src="assets/js/${filename}?v=${version}"`);
}
fs.writeFileSync(indexPath, index);
console.log(`Generated ${machines.length} full writeups.`);
