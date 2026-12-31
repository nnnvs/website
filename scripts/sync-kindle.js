// Run on the Mac with Kindle installed. The website only uses the JSON snapshot.
const { readFileSync, writeFileSync } = require('node:fs');
const { homedir } = require('node:os');
const { join } = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { reading } = require('../data/books');

const snapshot = join(__dirname, '../data/reading-progress.json');
const original = readFileSync(snapshot, 'utf8');
const previous = JSON.parse(original);
const path = join(homedir(), 'Library/Containers/com.amazon.Lassen/Data/Library/Protected/BookData.sqlite');
const db = new DatabaseSync(path, { readOnly: true });
const progress = {};
let matched = 0;
try {
   // Personal documents can use "Author - Title" and append details in parentheses.
   const positions = db.prepare(`
      SELECT ZRAWCURRENTPOSITION AS position, ZRAWMAXPOSITION AS total
      FROM ZBOOK WHERE lower(ZDISPLAYTITLE) = lower(:title)
         OR instr(lower(ZDISPLAYTITLE), lower(:title) || ' (') = 1
         OR lower(ZDISPLAYTITLE) = lower(:authorTitle)
         OR instr(lower(ZDISPLAYTITLE), lower(:authorTitle) || ' (') = 1
   `);
   for (const { title, author, cover } of reading) {
      // An incomplete sync should not clear a published marker or restore a book off the shelf.
      const last = previous[cover];
      if (Number.isInteger(last) && last >= 0 && last <= 100) progress[cover] = last;
      const matches = positions.all({ title, authorTitle: `${author} - ${title}` });
      if (matches.length !== 1) {
         console.warn(`Skipping ${title} (${matches.length} matches)`);
         continue;
      }
      const { position, total } = matches[0];
      if (!Number.isFinite(position) || !Number.isFinite(total) || total <= 0 || position < 0 || position > total) {
         console.warn(`No usable position for ${title}`);
         continue;
      }
      // The Mac may lag behind a reading position reported from another device.
      progress[cover] = Math.max(progress[cover] ?? 0, Math.round(100 * position / total));
      matched++;
   }
} finally {
   db.close();
}

if (reading.length && !matched) {
   throw new Error('No usable Kindle positions. Sync the Mac app and retry. Snapshot unchanged.');
}
const next = JSON.stringify(progress, null, 3) + '\n';
if (next !== original) {
   writeFileSync(snapshot, next);
   console.log('Updated Kindle progress', progress);
} else {
   console.log('Kindle progress unchanged.');
}
