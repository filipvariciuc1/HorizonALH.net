// Checks the four care pages: node checks/care-pages-check.mjs
// Reads the files in this repo, or a live site: node checks/care-pages-check.mjs https://www.horizonalh.net
import { readFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const SLUGS = ['altcs', 'memory-care', 'respite-care', 'cost'];
const site = process.argv[2]?.replace(/\/$/, '');
const root = fileURLToPath(new URL('..', import.meta.url));

async function load(path) {
  if (!site) return readFile(root + path, 'utf8');
  const res = await fetch(`${site}/${path.replace(/index\.html$/, '')}`);
  if (!res.ok) throw new Error(`${path} answered ${res.status}`);
  return res.text();
}
const csp = (h) => h.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
const visible = (h) => h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
  .replace(/<[^>]+>/g, ' ').replace(/&mdash;|&#8212;|&#x2014;/gi, '\u2014').replace(/\s+/g, ' ');

let failed = 0, total = 0;
function check(name, problem) {
  total++;
  if (problem) failed++;
  console.log(problem ? `FAIL  ${name}\n      ${problem}` : `PASS  ${name}`);
}

const home = await load('index.html');
const contact = await load('contact/index.html');
const sitemap = await load('sitemap.xml');
const titles = new Set(), descriptions = new Set();

for (const slug of SLUGS) {
  const url = `https://www.horizonalh.net/${slug}/`;
  let html;
  try { html = await load(`${slug}/index.html`); } catch (err) { check(`${slug}: page exists`, err.message); continue; }
  const text = visible(html);
  const all = text + ' ' + [...html.matchAll(/(?:content|alt|aria-label)="([^"]*)"/g)].map((m) => m[1]).join(' ');
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1] ?? '';
  const desc = html.match(/<meta name="description" content="([^"]+)"/)?.[1] ?? '';

  check(`${slug}: one h1 that names Glendale`, (() => {
    const h = [...html.matchAll(/<h1[\s\S]*?<\/h1>/g)];
    if (h.length !== 1) return `${h.length} h1 tags`;
    if (!/Glendale/.test(h[0][0])) return 'no Glendale in the h1';
  })());
  check(`${slug}: own title, 65 characters or less`, !title ? 'no title' : title.length > 65 ? `${title.length} characters` : titles.has(title) ? 'same as another page' : '');
  check(`${slug}: own description, 70 to 165 characters`, desc.length < 70 || desc.length > 165 ? `${desc.length} characters` : descriptions.has(desc) ? 'same as another page' : '');
  titles.add(title); descriptions.add(desc);
  check(`${slug}: canonical and og:url`, html.includes(`<link rel="canonical" href="${url}">`) && html.includes(`<meta property="og:url" content="${url}">`) ? '' : 'missing or wrong');
  check(`${slug}: same security policy as the contact page`, csp(html) && csp(html) === csp(contact) ? '' : 'different');
  check(`${slug}: no inline script or structured data`, /<script(?![^>]*\ssrc=)[^>]*>/.test(html) ? 'found a script without src' : '');
  check(`${slug}: no price`, all.match(/\$\s?\d/)?.[0]);
  check(`${slug}: no licence number`, all.match(/\bAL\s?-?\s?\d{4,}|\blicen[sc]e\s*(?:#|no\.?|number)/i)?.[0]);
  check(`${slug}: no em-dash or en-dash`, all.match(/.{0,20}[\u2013\u2014].{0,20}/)?.[0]);
  check(`${slug}: Medicaid is never named without ALTCS`, /Medicaid/.test(all) && !/ALTCS/.test(all) ? 'Medicaid alone' : '');
  check(`${slug}: no promise about night staff or visiting hours`, all.match(/overnight|awake|visiting hours/i)?.[0]);
  check(`${slug}: links home, to contact and to the other three`, ['/', '/contact/', ...SLUGS.filter((s) => s !== slug).map((s) => `/${s}/`)].filter((h) => !html.includes(`href="${h}"`)).join(', '));
  check(`${slug}: linked from the home page`, home.includes(`href="/${slug}/"`) ? '' : 'no link');
  check(`${slug}: in the sitemap`, sitemap.includes(`<loc>${url}</loc>`) ? '' : 'missing');
  if (!site) {
    const files = [...html.matchAll(/(?:src|href)="(\/(?:images|assets)\/[^"]+)"/g)].map((m) => m[1])
      .concat([...html.matchAll(/srcset="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(' ')[0])));
    const missing = [];
    for (const f of files) await access(root + f.slice(1)).catch(() => missing.push(f));
    check(`${slug}: every picture and file exists`, missing.join(', '));
  }
}
console.log(`\n${total - failed} of ${total} passed`);
process.exit(failed ? 1 : 0);
