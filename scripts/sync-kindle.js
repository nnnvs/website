// Run manually on the Mac with Kindle installed. The website only uses the JSON snapshot.
const { writeFileSync } = require('node:fs');
const { homedir } = require('node:os');
const { join } = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { reading } = require('../data/books');

const path = join(homedir(), 'Library/Containers/com.amazon.Lassen/Data/Library/Protected/BookData.sqlite');
const db = new DatabaseSync(path, { readOnly: true });
const progress = {};
try {
   // Some personal documents append the author in parentheses. Skip ambiguous editions.
   const positions = db.prepare(`
      SELECT ZRAWCURRENTPOSITION AS position, ZRAWMAXPOSITION AS total
      FROM ZBOOK WHERE lower(ZDISPLAYTITLE) = lower(:title)
         OR instr(lower(ZDISPLAYTITLE), lower(:title) || ' (') = 1
   `);
   for (const { title, cover } of reading) {
      const matches = positions.all({ title });
      if (matches.length !== 1) {
         console.warn(`Skipping ${title} (${matches.length} matches)`);
         continue;
      }
      const { position, total } = matches[0];
      if (!Number.isFinite(position) || !Number.isFinite(total) || total <= 0 || position < 0 || position > total) {
         console.warn(`No usable position for ${title}`);
         continue;
      }
      progress[cover] = Math.round(100 * position / total);
   }
} finally {
   db.close();
}

if (reading.length && !Object.keys(progress).length) {
   throw new Error('No usable Kindle positions. Sync the Mac app and retry. Snapshot unchanged.');
}
writeFileSync(join(__dirname, '../data/reading-progress.json'), JSON.stringify(progress, null, 3) + '\n');
console.log(progress);
