// English Wikipedia user pageviews, all platforms, Dec 2025 through Nov 2026.
// Wikimedia REST metrics/pageviews/per-article/en.wikipedia.org/all-access/user/{article}/monthly/20251201/20261130
const games = [
   {
      title: 'Clair Obscur: Expedition 33',
      track: 'Lumière',
      cover: require('./games/clair.jpg'),
      poster: require('./games/clair-header.jpg'),
      video: 'LpNVf8sczqU',
      views: 2568609,
   },
   {
      title: 'Red Dead Redemption 2',
      track: 'That’s the Way It Is',
      cover: require('./games/red.jpg'),
      video: 'gxRFL-v-_-E',
      views: 1524973,
   },
   {
      title: 'The Elder Scrolls V: Skyrim',
      track: 'Dragonborn',
      cover: require('./games/skyrim.jpg'),
      video: '813-3iL5OsE',
      views: 635437,
   },
   {
      title: 'Hogwarts Legacy',
      track: 'Overture to the Unwritten',
      cover: require('./games/hogwarts.jpg'),
      video: 'NAesuW6qZU8',
      views: 541845,
   },
   {
      title: 'Call of Duty: Modern Warfare 2',
      track: 'Opening Titles',
      cover: require('./games/mw2.jpg'),
      video: 'FXLY_5xaYFo',
      views: 504569,
   },
   {
      title: 'Halo: Combat Evolved',
      track: 'Opening Suite',
      cover: require('./games/halo.jpg'),
      video: 'p4mRgxIYtE0',
      views: 414086,
   },
   {
      title: 'VALORANT',
      article: 'Valorant',
      track: 'Ignition',
      cover: require('./games/val.jpg'),
      video: 'R3-azKvigvU',
      views: 309938,
   },
   {
      title: 'Portal',
      article: 'Portal (video game)',
      track: 'Still Alive',
      cover: require('./games/portal.jpg'),
      video: 'Y6ljFaKRTrI',
      views: 287318,
   },
   {
      title: 'Portal 2',
      track: 'Want You Gone',
      cover: require('./games/portal2.jpg'),
      video: 'dVVZaZ8yO6o',
      views: 231156,
   },
   {
      title: 'Rocket League',
      track: 'Rocket League Theme',
      cover: require('./games/rocket.jpg'),
      video: 'jrB6DLpIDaA',
      views: 230513,
   },
   {
      title: 'Counter-Strike 1.6',
      article: 'Counter-Strike (video game)',
      track: 'Main Menu Theme',
      cover: require('./games/cs.jpg'),
      video: '0lDfQT0yiwc',
      views: 201699,
   },
   {
      title: 'VVVVVV',
      track: 'Positive Force',
      cover: require('./games/vvvvvv.jpg'),
      video: '18pqyuWqtb8',
      views: 126723,
   },
];

export default games.sort((a, b) => b.views - a.views);
