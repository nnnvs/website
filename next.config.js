const withVideos = require('next-videos');
const withImages = require('next-images');

const config = {
   // Next 9 otherwise prefers the obsolete native node-sass binding.
   webpack(config) {
      for (const group of config.module.rules) {
         for (const rule of group.oneOf || []) {
            if (!Array.isArray(rule.use)) continue;
            for (const loader of rule.use) {
               if (loader.loader && loader.loader.includes('sass-loader')) {
                  loader.options.implementation = require('sass');
               }
            }
         }
      }
      return config;
   },
};
// Mirror the static host’s redirects and clean URLs in the Next 9 dev server.
if (process.env.NODE_ENV === 'development') {
   config.experimental = {
      redirects: async () => [
         ...['/writing', '/writing/'].map((source) => ({
            source,
            destination: '/notes',
            statusCode: 301,
         })),
         ...['/projects', '/projects/'].map((source) => ({
            source,
            destination: '/#work',
            statusCode: 301,
         })),
         { source: '/:path+/', destination: '/:path+', statusCode: 301 },
      ],
      rewrites: async () => [{ source: '/astronomy', destination: '/astronomy/index.html' }],
   };
}

module.exports = withImages(withVideos(config));
