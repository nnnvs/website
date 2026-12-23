import React, { useEffect, useRef, useState } from 'react';
import { atmosphere, hasAtmosphere } from './atmosphere';

const clips = {
   blur: '/worlds/blur-shunt.mp4',
   skyrim: '/worlds/aurora.mp4',
};

const rotations = {
   ac2: ['ac2', 'ac2-piazza', 'ac2-hills', 'ac2-canal', 'ac2-night'],
   arkham: ['arkham', 'arkham-theater', 'arkham-chapel', 'arkham-foundry', 'arkham-waterfront'],
   skyrim: ['skyrim', 'skyrim-whiterun', 'skyrim-riverwood', 'skyrim-blackreach', 'skyrim-high'],
   red: ['red', 'red-valentine', 'red-manor', 'red-colter', 'red-denis'],
   clair: ['clair', 'clair-lumiere', 'clair-meadows', 'clair-waters', 'clair-camp'],
   hogwarts: ['hogwarts', 'hogwarts-observatory', 'hogwarts-hogsmeade', 'hogwarts-hall', 'hogwarts-train'],
   mw2: ['mw2', 'mw2-favela', 'mw2-rust', 'mw2-gulag', 'mw2-dc'],
   halo: ['halo', 'halo-cartographer', 'halo-control', 'halo-swamp', 'halo-autumn'],
   val: ['val', 'val-haven', 'val-bind', 'val-icebox', 'val-pearl'],
};

export default function Environment({ scene, motion, className, staticImage }) {
   const video = useRef(null);
   const canvas = useRef(null);
   const upcoming = useRef(null);
   const effects = useRef(null);
   const [{ slide, previous }, setFrame] = useState({ slide: 0, previous: -1 });
   const [failed, setFailed] = useState([]);
   const [visible, setVisible] = useState(false);
   const run = motion && visible;
   const photos = rotations[scene] || [scene];
   const current = photos[slide];
   const clip = clips[current];
   let next = (slide + 1) % photos.length;
   while (next !== slide && failed.includes(next)) next = (next + 1) % photos.length;

   useEffect(() => {
      const update = () => setVisible(!document.hidden);
      update();
      document.addEventListener('visibilitychange', update);
      return () => document.removeEventListener('visibilitychange', update);
   }, []);

   // Keep just one frame ahead. Wait for a slow image instead of fading to black.
   useEffect(() => {
      const img = upcoming.current;
      if (!run || !img) return;
      const advance = () => setFrame({ slide: next, previous: slide });
      const timer = setTimeout(() => {
         if (img.complete && img.naturalWidth) advance();
         else img.addEventListener('load', advance);
      }, 10000);
      return () => {
         clearTimeout(timer);
         img.removeEventListener('load', advance);
      };
   }, [run, slide, next]);

   useEffect(() => {
      if (!canvas.current) return;
      const layer = atmosphere(canvas.current, current);
      effects.current = layer;
      return () => {
         layer.dispose();
         effects.current = null;
      };
   }, [current]);

   useEffect(() => {
      if (effects.current) effects.current.animate(run);
      const film = video.current;
      if (!film) return;
      if (run) {
         if (!film.src) film.src = clip;
         film.play().catch(() => {}); // Keep the still when autoplay is blocked.
      }
      return () => film.pause();
   }, [current, clip, run]);

   return (
      <div aria-hidden="true" className={className} data-scene={scene} data-rotating={photos.length > 1}>
         {photos.map((name, i) => {
            // Retain the outgoing image underneath the incoming one during the dissolve.
            if (i !== slide && !(motion && (i === next || i === previous))) return null;
            return (
               <img key={name} ref={i === next && i !== slide ? upcoming : null}
                  src={require('../../data/worlds/' + name + '.webp')} alt=""
                  onError={() => setFailed(ids => [...ids, i])}
                  data-photo={name} data-active={i === slide} />
            );
         })}
         {clip && <video ref={video} muted loop playsInline preload="none"
            onPlaying={e => { e.currentTarget.style.opacity = '1'; }}
            onError={e => { e.currentTarget.style.opacity = '0'; }} />}
         {!staticImage && hasAtmosphere(current) && <canvas ref={canvas} />}
      </div>
   );
}
