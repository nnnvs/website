// Webpack only passes preview assets here. Original photos and book jackets stay intact.
const sharp = require('sharp');

module.exports = function preview(input) {
   const done = this.async();
   const { size, quality } = this.query;
   sharp(input)
      .rotate()
      .resize(size, size, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality })
      .toBuffer()
      .then((output) => done(null, output), done);
};

module.exports.raw = true;
