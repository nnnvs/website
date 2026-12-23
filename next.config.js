const config = {
   webpack(config, { dev, isServer }) {
      // Next 9's loader prefers node-sass when a build cache or optional peer
      // supplies it, even if its native binding cannot run on this Node version.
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

      function imageFile(extension) {
         return {
            loader: require.resolve('file-loader'),
            options: {
               name: '[name]-[sha256:hash:hex:16].' + extension,
               publicPath: '/_next/static/images/',
               outputPath: 'static/images/',
               emitFile: !isServer,
               esModule: false,
            },
         };
      }

      function preview(test, size, quality, resourceQuery) {
         return {
            test,
            resourceQuery,
            use: [
               imageFile('webp'),
               {
                  loader: require.resolve('./scripts/preview-loader'),
                  options: { size, quality },
               },
            ],
         };
      }

      config.module.rules.push({
         test: /\.(jpe?g|png|gif|webp|svg)$/i,
         oneOf: [
            ...(!dev
               ? [
                    preview(/\.jpg$/, 246, 79, /^\?compact$/),
                    preview(/[\\/]data[\\/]scenes[\\/]/, 1680, 83, /^\?wide$/),
                    preview(/[\\/]data[\\/]scenes[\\/]/, 600, 78),
                    preview(/[\\/]data[\\/]games[\\/](?!.*-header)/, 150, 80),
                    preview(/[\\/]public[\\/]books[\\/]/, 430, 79),
                    preview(/[\\/]design[\\/]thumbnails[\\/]/, 480, 78),
                    preview(/Nikhil__Notion_square\.jpg$/, 440, 87),
                    preview(/lane_detection\.jpeg$/, 864, 78),
                    preview(/computer-vision-fundamentals[\\/].+\.jpeg$/, 432, 86),
                 ]
               : []),
            { use: [imageFile('[ext]')] },
         ],
      });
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

module.exports = config;
