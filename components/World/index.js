import React, { useEffect, useRef, useState } from 'react';
import { atmosphere } from './atmosphere';

const clips = {
   blur: '/worlds/blur-shunt.mp4',
   skyrim: '/worlds/aurora.mp4',
};

const frontier = ['red', 'red-valentine', 'red-manor'];

export default function Environment({ scene, motion, className, staticImage }) {
   const video = useRef(null);
   const canvas = useRef(null);
   const effects = useRef(null);
   const clip = clips[scene];
   const [slide, setSlide] = useState(0);
   const rotating = scene === 'red';
   const photos = rotating ? frontier : [scene];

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
      let timer;
      function update() {
         const run = motion && !document.hidden;
         if (rotating) {
            clearInterval(timer);
            if (run) timer = setInterval(() => setSlide(i => (i + 1) % frontier.length), 10000);
         }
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
         clearInterval(timer);
         document.removeEventListener('visibilitychange', update);
         if (film) film.pause();
      };
   }, [rotating, clip, motion]);

   return (
      <div aria-hidden="true" className={className} data-scene={scene}>
         {photos.map((name, i) => (motion || i === slide) && (
            <img key={name} src={require('../../data/worlds/' + name + '.webp')} alt=""
               data-photo={name} data-active={i === slide} />
         ))}
         {clip && <video ref={video} muted loop playsInline preload="none"
            onPlaying={e => { e.currentTarget.style.opacity = '1'; }}
            onError={e => { e.currentTarget.style.opacity = '0'; }} />}
         {!staticImage && !rotating && scene !== 'blur' && <canvas ref={canvas} />}
      </div>
   );
}
