# Game environments

The poster grid at `/games` links to one static page per game. Give each entry in
`data/games.js` a unique, stable `slug` for its public URL. At build time,
`pages/games/[slug].js` includes only that game's playlist from `data/soundtracks/`.
Silent games omit the soundtrack import.

Each scene opens with local artwork. Fifty-three
original backgrounds were produced with the built-in image generator using
[these prompts](prompts.json), then converted to WebP. Lighting and weather are
drawn separately in the browser.

Skyrim, Red Dead Redemption 2, Clair Obscur: Expedition 33, Hogwarts Legacy,
Modern Warfare 2, Halo: Combat Evolved, VALORANT, Assassin’s Creed II and Batman: Arkham City each cycle through five
views at ten-second intervals. The player loads one view ahead and holds the
current image until the next one is ready. Freezing the scene leaves the
soundtrack playing.

The [Assassin’s Creed II poster](https://store.steampowered.com/app/33230/)
and the [Far Cry 4 poster and screenshot](https://store.steampowered.com/app/298110/) come from Ubisoft’s Steam listings.
Assassin’s Creed II plays Jesper Kyd’s soundtrack from Ubisoft Music, starting with
[Ezio’s Family](https://www.youtube.com/watch?v=FSVHx23ByhM). Far Cry 4 uses one silent view of Kyrat.

Cuphead pairs the [Steam poster](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/268910/library_600x900_2x.jpg)
with a [carnival screenshot](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/268910/ss_615455299355eaf552c638c7ea5b24a8b46e02dd.1920x1080.jpg)
and [Kristofer Maddigan’s original soundtrack](https://www.youtube.com/playlist?list=OLAK5uy_kQEA6u7fhi0TwxhUI-uJlq4sceB9NZzB8).

Assassin’s Creed II moves from Florence through Tuscany to Venice. Batman: Arkham City
is silent and visits a snowy skyline, a theater, a chapel, a steel mill and a waterfront.
Both sequences use original illustrations. The [Arkham City poster](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/200260/library_600x900_2x.jpg)
comes from the [Game of the Year Edition on Steam](https://store.steampowered.com/app/200260/).

Blur uses the muted MP4 version of [Bboneboy65’s racing GIF](https://tenor.com/view/blur-racing-game-racing-game-missile-gif-1903843292385171991)
and a still from the same clip for reduced motion. The [poster comes from IGDB](https://www.igdb.com/games/blur).

Need for Speed II SE displays a static [main menu image](https://www.youtube.com/watch?v=BPgiCaUkzu8)
without sound or interactive game controls. The Mario poster is a supplied
image of Super Mario Bros. World 1-1. Road Rash uses the supplied poster of two riders.

Cricket 07 pairs its [PC cover](https://en.wikipedia.org/wiki/File:Cricket07.png)
with an [in-match screenshot from IGDB](https://images.igdb.com/igdb/image/upload/t_original/sc8eo6.jpg).
FIFA Football 2005 uses [cover art from IGDB](https://images.igdb.com/igdb/image/upload/t_original/co207g.jpg)
and a [match screenshot from Gamepressure](https://www.gamepressure.com/games/fifa-football-2005/z917a).
Both show a single 4:3 frame while the soundtrack plays.

Pokémon FireRed pairs the [Game Boy Advance box art](https://github.com/libretro-thumbnails/Nintendo_-_Game_Boy_Advance/blob/master/Named_Boxarts/Pokemon%20-%20FireRed%20Version%20%28USA%2C%20Europe%29.png)
with the silent [Snorlax encounter from Nintendo’s FireRed gallery](https://www.nintendo.com/us/store/products/english-pokemon-firered-version-switch/).
VALORANT uses a supplied poster featuring Jett and Phoenix.
Naruto: The Setting Dawn uses a supplied Naruto Shippuden poster with an NTSD
wordmark set in [Ninja Naruto by sk89q](https://www.dafont.com/ninja-naruto.font),
a [Stage 1-1 gameplay screenshot](https://cartfasr902.weebly.com/uploads/1/2/6/3/126392228/406265636.jpg)
and a playlist of recordings and arrangements of themes from the anime.

The [Pexels clip](https://www.pexels.com/license/) was encoded as
H.264 with no audio track and fast-start metadata for inline playback.

- [Aurora borealis](https://www.pexels.com/video/time-lapse-video-of-aurora-borealis-852435/) — aurora.mp4, slowed and looped forward and backward for the sky layer

The soundtrack and ambience videos play through a single YouTube embed.
Reduced motion and data saver default to the still artwork.
