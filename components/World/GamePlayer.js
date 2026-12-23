import React, { useEffect, useRef, useState } from 'react';
import Environment from './index';
import styles from './GamePlayer.module.scss';

const watch = item => 'https://www.youtube.com/watch?v=' + item.video +
   (item.start ? '&t=' + item.start + 's' : '');

function duration(seconds) {
   seconds = Math.floor(seconds);
   const mins = Math.floor(seconds / 60);
   const pad = n => String(n).padStart(2, '0');
   return (mins >= 60 ? Math.floor(mins / 60) + ':' + pad(mins % 60) : mins) + ':' + pad(seconds % 60);
}

function SeekBar({ player, item, ready }) {
   const [position, setPosition] = useState(item.start || 0);
   const [length, setLength] = useState(item.seconds);
   const dragging = useRef(false);

   useEffect(() => {
      if (!ready) return;
      function sync() {
         if (dragging.current || !player.current || document.hidden) return;
         const total = player.current.getDuration();
         if (total >= 1) setLength(Math.floor(total));
         setPosition(Math.floor(player.current.getCurrentTime() || 0));
      }
      sync();
      const timer = setInterval(sync, 500);
      return () => clearInterval(timer);
   }, [player, ready]);

   function seek(value) {
      setPosition(value);
      if (player.current) player.current.seekTo(value, true);
   }

   const elapsed = Math.min(length, position);
   return (
      <div className={styles.timeline}>
         <span>{duration(elapsed)}</span>
         <input type="range" min="0" max={length} value={elapsed} step="1" disabled={!ready}
            aria-label="Seek" aria-valuetext={duration(elapsed) + ' of ' + duration(length)}
            style={{ '--progress': (100 * elapsed / length) + '%' }}
            onPointerDown={event => {
               event.currentTarget.setPointerCapture(event.pointerId);
               dragging.current = true;
            }}
            onChange={event => {
               const value = event.currentTarget.valueAsNumber;
               if (dragging.current) setPosition(value);
               else seek(value);
            }}
            onPointerUp={event => {
               dragging.current = false;
               seek(event.currentTarget.valueAsNumber);
            }}
            onLostPointerCapture={() => { dragging.current = false; }} />
         <span>{duration(length)}</span>
      </div>
   );
}

function views(n) {
   if (n < 1000) return n;
   const millions = n >= 1000000;
   return Number((n / (millions ? 1000000 : 1000)).toFixed(1)) + (millions ? 'M' : 'K');
}

const paths = {
   back: 'M20 12H4m7 7-7-7 7-7',
   film: 'M3 5h18v14H3zM7 5v14M17 5v14M3 10h4m10 0h4M3 14h4m10 0h4',
   queue: 'M4 6h16M4 12h16M4 18h9',
   audio: 'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4',
   play: 'M7 4v16l13-8z',
   pause: 'M5 4h5v16H5zM14 4h5v16h-5z',
   wind: 'M3 8h10a3 3 0 1 0-3-3M3 12h16a2 2 0 1 0-2-2M4 16h9a3 3 0 1 1-3 3',
   next: 'M5 5v14l11-7zM17 5h2v14h-2z',
   previous: 'M19 5v14L8 12zM5 5h2v14H5z',
};
function Icon({ name }) {
   const solid = ['play', 'pause', 'next', 'previous'].includes(name);
   return (
      <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true"
         fill={solid ? 'currentColor' : 'none'} stroke={solid ? 'none' : 'currentColor'}
         strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
         <path d={paths[name]} />
      </svg>
   );
}

let api;
function youtubeReady() {
   if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
   if (!api) {
      api = new Promise((resolve, reject) => {
         window.onYouTubeIframeAPIReady = () => resolve(window.YT);
         const script = document.createElement('script');
         script.src = 'https://www.youtube.com/iframe_api';
         script.onerror = () => {
            api = null;
            script.remove();
            reject(new Error('YouTube controls unavailable'));
         };
         document.head.appendChild(script);
      });
   }
   return api;
}

// Start the embed when the game page opens. The API adds automatic track changes
// once available, so even a blocked API script leaves native playback controls.
function Player({ item, onEnd, controls, status, onStatus }) {
   const host = useRef(null);
   useEffect(() => {
      const container = host.current;
      const frame = document.createElement('iframe');
      frame.title = item.title;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      const params = new URLSearchParams({
         autoplay: 1, playsinline: 1, rel: 0, enablejsapi: 1,
         origin: window.location.origin, start: item.start || 0,
      });
      frame.src = 'https://www.youtube-nocookie.com/embed/' + item.video + '?' + params;
      container.appendChild(frame);
      let player;
      let disposed = false;
      // The embed can play even when its separate control script is blocked.
      function useNativePlayer() {
         if (!disposed && !controls.current) onStatus('native');
      }
      const timeout = setTimeout(useNativePlayer, 8000);
      youtubeReady().then(YT => {
         if (disposed) return;
         player = new YT.Player(frame, {
            events: {
               onReady({ target }) {
                  if (disposed) return;
                  clearTimeout(timeout);
                  controls.current = target;
                  // Autoplay can start before the API has registered the state listener.
                  onStatus(target.getPlayerState() === YT.PlayerState.PLAYING ? 'playing' : 'paused');
               },
               onStateChange(event) {
                  if (disposed || !controls.current || event.data === YT.PlayerState.BUFFERING) return;
                  onStatus(event.data === YT.PlayerState.PLAYING ? 'playing' : 'paused');
                  if (event.data === YT.PlayerState.ENDED) onEnd();
               },
               onError() {
                  if (disposed) return;
                  clearTimeout(timeout);
                  controls.current = null;
                  onStatus('failed');
               },
            },
         });
      }).catch(useNativePlayer);
      return () => {
         disposed = true;
         clearTimeout(timeout);
         controls.current = null;
         if (player) player.destroy();
         frame.remove();
      };
   }, [item, onEnd, controls, onStatus]);

   return (
      <div className={styles.video}>
         <div ref={host} />
         {(status === 'native' || status === 'failed') && (
            <p role="status">
               {status === 'native' ? 'Use the video controls.' : 'Playback unavailable.'}{' '}
               <a href={watch(item)} target="_blank" rel="noreferrer">Open on YouTube ↗</a>
            </p>
         )}
      </div>
   );
}

export default function GamePlayer({ game }) {
   const back = useRef(null);
   const player = useRef(null);
   const menu = useRef(null);
   const [motion, setMotion] = useState(false);
   const [open, setOpen] = useState(false);
   const [status, setStatus] = useState('loading');
   const playing = status === 'playing';
   const ready = playing || status === 'paused';
   const [current, setCurrent] = useState(game.tracks[0]);
   const hasAmbience = game.mix && game.mix.label !== 'Full album';
   const cinema = Boolean(hasAmbience && current === game.mix);
   const lastSong = useRef(current);
   const index = game.tracks.indexOf(current);
   const last = game.tracks.length - 1;
   const select = React.useCallback(item => {
      if (item.views) lastSong.current = item;
      setStatus('loading');
      setCurrent(item);
   }, []);
   const next = React.useCallback(() => {
      if (last === 0 && index === 0 && player.current) {
         player.current.seekTo(0, true);
         player.current.playVideo();
         return;
      }
      select(game.tracks[index === last ? 0 : index + 1]);
   }, [game, index, last, select]);
   const previous = () => select(game.tracks[index <= 0 ? last : index - 1]);
   function toggle() {
      if (!player.current) return;
      if (playing) player.current.pauseVideo();
      else player.current.playVideo();
   }
   function dismiss() {
      setOpen(false);
      menu.current.focus();
   }

   useEffect(() => {
      setMotion(!window.matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData);
   }, []);
   useEffect(() => {
      function escape(event) {
         if (event.key !== 'Escape') return;
         if (open) dismiss();
         else back.current.click();
      }
      document.addEventListener('keydown', escape);
      return () => document.removeEventListener('keydown', escape);
   }, [open]);
   useEffect(() => {
      if (open) document.querySelector('#tracks [aria-current]').scrollIntoView({ block: 'nearest' });
   }, [open, current]);

   return (
      <main id="main" className={styles.world} data-cinema={cinema} data-fallback={status === 'failed' || status === 'native'} data-silent={!current}
         aria-label={game.title} style={{ '--accent': game.accent }}>
         <Environment scene={game.scene} className={styles.environment} staticImage={game.still} motion={motion && !cinema} />
         <div className={styles.bar}>
            <a ref={back} className={styles.back} href={'/games#' + game.slug}><Icon name="back" /> All games</a>
            {hasAmbience && (
               <button aria-label={cinema ? 'Back to soundtrack' : 'Watch ambience video'}
                  title={cinema ? 'Back to soundtrack' : game.mix.title}
                  onClick={() => { setOpen(false); select(cinema ? lastSong.current : game.mix); }}>
                  <Icon name={cinema ? 'audio' : 'film'} />
                  <span>{cinema ? 'Soundtrack' : 'Ambience'}</span>
               </button>
            )}
            {!cinema && !game.still && <button aria-label="Animate scene" title={motion ? 'Freeze scene' : 'Animate scene'}
               onClick={() => setMotion(!motion)} aria-pressed={motion}><Icon name="wind" /></button>}
            {current && last > 0 && !cinema && (
               <button ref={menu} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="tracks">
                  <Icon name="queue" /> Tracks
               </button>
            )}
         </div>
         {current && last > 0 && <section id="tracks" className={styles.queue} aria-label="Soundtrack" hidden={!open}>
            <p>{game.tracks[0].favorite ? 'My pick first, then by YouTube views' : 'Ranked by YouTube views'} · Dec 2026</p>
            <ol>
               {game.tracks.concat(game.mix || []).map((song, i) => (
                  <li key={song.video + i}>
                     <button aria-current={song === current || undefined}
                        onClick={() => { if (current !== song) select(song); else if (!playing) toggle(); dismiss(); }}>
                        <span>{song === current ? <Icon name="audio" /> : song.views ? i + 1 : '＋'}</span>
                        <span>{song.title}<small>{song.favorite && '★ My pick · '}{song.views ? views(song.views) + ' views' : hasAmbience ? 'Ambience video' : 'Extended mix'}</small></span>
                        <span>{duration(song.seconds)}</span>
                     </button>
                  </li>
               ))}
            </ol>
            {game.external && (
               <div className={styles.external}>
                  <p>Listen on YouTube</p>
                  {game.external.map(song => (
                     <a key={song.video} href={watch(song)} target="_blank" rel="noreferrer">
                        {song.title} ↗
                     </a>
                  ))}
               </div>
            )}
         </section>}
         {!cinema && <div className={styles.now}>
            <h1>{game.title}</h1>
            {current && <>
               <strong aria-live="polite">{current.title}</strong>
               <SeekBar key={current.video} item={current} player={player} ready={ready} />
               <div className={styles.controls}>
                  {last > 0 && <button aria-label="Previous track" onClick={previous}><Icon name="previous" /></button>}
                  <button className={styles.toggle} aria-label={playing ? 'Pause' : 'Play'} disabled={!ready} onClick={toggle}>
                     <Icon name={playing ? 'pause' : 'play'} />
                  </button>
                  {last > 0 && <button aria-label="Next track" onClick={next}><Icon name="next" /></button>}
               </div>
            </>}
         </div>}
         {current && <Player key={current.video} item={current} onEnd={next} controls={player} status={status} onStatus={setStatus} />}
      </main>
   );
}
