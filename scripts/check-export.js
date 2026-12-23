// Run after next export. Check the HTML a browser receives before any JavaScript runs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { gzipSync } = require('node:zlib');

const out = path.resolve('out');
const html = (page) => fs.readFileSync(path.join(out, page + '.html'), 'utf8');
const staticPages = ['index', 'about', 'notes', '404'];

for (const page of staticPages) {
   const source = html(page);
   assert(!source.includes('/_next/static/chunks/'), page + ' loads the Next.js runtime');
   assert(
      source.includes('theme-toggle') && source.includes('nikhilvs-theme'),
      page + ' lacks theme support'
   );
}

for (const name of fs.readdirSync(out, { recursive: true })) {
   if (!name.endsWith('.html')) continue;
   const source = fs.readFileSync(path.join(out, name), 'utf8');
   const images = [...source.matchAll(/<img\s[^>]*>/gi)].map(([tag]) => tag);
   let eagerBytes = 0;
   for (const tag of images) {
      for (const [, attr, value] of tag.matchAll(/\s(src|srcset)="(\/[^"]+)"/gi)) {
         const url = value.replace(/ \d+x$/, '');
         const file = path.join(out, decodeURI(url));
         assert(fs.existsSync(file), name + ' references a missing image ' + url);
         if (attr === 'src' && !tag.includes('loading="lazy"')) {
            eagerBytes += fs.statSync(file).size;
         }
      }
   }
   if (name === 'bookshelf.html' || name === 'gallery.html') {
      assert(images.length && images.some((tag) => tag.includes('loading="lazy"')), name);
      assert(!images.some((tag) => /src="\/books\/.*\.jpg"/.test(tag)), 'Original jacket in grid');
   }
   if (name === 'games.html') {
      const posters = images.filter(tag => !tag.includes('src="/gamepad.svg"'));
      assert(posters.length && posters.every(tag => tag.includes('.webp"')), 'Missing or unoptimized game posters');
      assert(posters.some(tag => tag.includes('loading="lazy"')), 'Game posters should load on demand');
   }
   if (name === 'index.html') assert(eagerBytes < 64 * 1024, 'Homepage images exceed 64 KiB');
   console.log(
      name,
      gzipSync(source).length,
      'bytes gzipped HTML,',
      eagerBytes,
      'bytes eager images'
   );
}

const collections = html('index').match(/<nav [^>]*id="work"[^>]*>(.*?)<\/nav>/s);
assert(collections, 'Missing homepage collections');
for (const page of ['bookshelf', 'gallery', 'astronomy', 'games']) {
   assert(collections[1].includes('href="/' + page + '"'), 'Missing homepage tile for ' + page);
}

const bookshelf = html('bookshelf');
for (const id of ['reading', 'finished', 'unfinished']) {
   assert(bookshelf.includes('href="#' + id + '"'), 'Missing book section link for ' + id);
   assert(bookshelf.includes('<h2 id="' + id + '"'), 'Missing book section heading for ' + id);
}

const games = html('games');
assert(!games.includes('<iframe') && !games.includes('youtube.com/iframe_api'), 'Soundtrack loaded before play');
assert(games.includes('aria-haspopup="dialog"'), 'Missing game controls');

// The HTML alone can't tell us whether the player leaked into the initial JS.
const initialScripts = [...games.matchAll(/<script\b[^>]* src="(\/_next\/[^"]+\.js)"/g)]
   .map(([, url]) => fs.readFileSync(path.join(out, url), 'utf8'));
assert(initialScripts.length, 'No scripts found for the game grid');
const initialGames = [games, ...initialScripts].join('\n');
assert(!initialGames.includes('youtube-nocookie.com/embed/'), 'Game player loaded before selection');
assert(!initialGames.includes('Far Horizons'), 'Skyrim soundtrack loaded before selection');
assert(!initialGames.includes('skyrim-whiterun'), 'Scene rotation loaded before selection');

assert(!html('notes/computer-vision-fundamentals').includes('<iframe'), 'Video loaded before play');
assert(fs.existsSync(path.join(out, '_headers')), 'Missing static cache rules');
