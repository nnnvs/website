# Nikhil’s website

Use Node 22 and npm. Run `npm ci` and `npm run dev` to start the local site.

## Kindle progress

The daily Codex task **Sync Kindle progress** reads the Mac Kindle app’s local library in read-only mode.
It works in a separate checkout and publishes only changes to `data/reading-progress.json`.
Only Currently reading cover slugs and rounded percentages appear in the snapshot.
Missing or ambiguous positions retain the last known percentage while the book stays on the shelf.
Sync only advances progress so a stale Mac marker cannot undo a manual update from another device.

For a manual refresh, sync Kindle on the Mac and run `npm run kindle:sync` with Node 22.13 or newer.
Review the JSON before publishing. Phone progress appears once Kindle syncs it to the Mac.
Site builds never access Kindle.

## Production preview

Run these commands in a clean checkout. Export replaces the contents of `out/`, which still contains tracked files from an older deployment.

```sh
npm ci
npm run build
npm run export
npm run check:export
```

Netlify serves `out/`. Only files under `/_next/static/` get immutable browser caching. The build gives them content hashes or build-specific paths. HTML and replaceable assets under `public/` can revalidate on each deploy.

## Performance notes

- The homepage, About, Notes index, Games grid and 404 page export as HTML without React hydration. Their theme switch uses the same small script as Astronomy. Remove the page’s `unstable_runtimeJS` setting before adding React interactions.
- Each game has a static URL under `/games/` and loads its own player and playlist when opened. See [game environments](data/worlds/README.md) for the catalog and media sources.
- The production build generates WebP previews from imported jackets and thumbnails. Keep original book JPEGs in `public/books/` and add entries in `data/books.js`. The cover dialog loads the original JPEG on demand. The gallery also keeps full-size files for its viewer.
- Use a fresh browser cache and compare the same viewport and pixel ratio when measuring a production export. Development serves the original images. The export check reports HTML and eager image sizes separately. Browser lazy loading can also fetch nearby images.
- Next 9 uses an older build toolchain. The dev and build commands scope Node’s compatibility flag to those processes. Keep the deployment static and plan a framework upgrade separately.
