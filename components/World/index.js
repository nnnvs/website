import React, { useEffect, useRef } from 'react';
import { atmosphere } from './atmosphere';

const clips = {
   nfs2se: '/worlds/canyon.mp4',
   red: '/worlds/frontier.mp4',
   skyrim: '/worlds/aurora.mp4',
};

export default function Environment({ scene, motion, className }) {
   const video = useRef(null);
   const canvas = useRef(null);
   const effects = useRef(null);
   const clip = clips[scene];
   const still = require('../../data/worlds/' + scene + '.webp');

   useEffect(() => {
      if (!canvas.current) return;
      effects.current = atmosphere(canvas.current, scene);
      return () => {
         effects.current.dispose();
         effects.current = null;
      };
   }, [scene]);

   useEffect(() => {
      const film = video.current;
      function update() {
         const run = motion && !document.hidden;
         if (effects.current) effects.current.animate(run);
         if (!film) return;
         if (run) {
            if (!film.src) film.src = clip;
            film.play().catch(() => {}); // The still remains visible if autoplay is blocked.
         } else {
            film.pause();
         }
      }
      update();
      document.addEventListener('visibilitychange', update);
      return () => {
         document.removeEventListener('visibilitychange', update);
         if (film) film.pause();
      };
   }, [scene, clip, motion]);

   return (
      <div aria-hidden="true" className={className} data-scene={scene}>
         <img src={still} alt="" />
         {clip && <video ref={video} muted loop playsInline preload="none"
            onPlaying={e => { e.currentTarget.style.opacity = '1'; }}
            onError={e => { e.currentTarget.style.opacity = '0'; }} />}
         {(!clip || scene === 'skyrim') && <canvas ref={canvas} />}
      </div>
   );
}
