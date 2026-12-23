import React, { useEffect, useRef, useState } from 'react';
import { NextSeo } from 'next-seo';
import Environment from '../../components/World';
import games from '../../data/games';
import styles from './index.module.scss';

const watch = item => 'https://www.youtube.com/watch?v=' + item.video +
   (item.start ? '&t=' + item.start + 's' : '');

function duration(seconds) {
   const mins = Math.floor(seconds / 60);
   const pad = n => String(n).padStart(2, '0');
   return (mins >= 60 ? Math.floor(mins / 60) + ':' + pad(mins % 60) : mins) + ':' + pad(seconds % 60);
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

// Start the embed directly on selection. The API adds automatic track changes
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

function World({ game, onClose }) {
   const dialog = useRef(null);
   const player = useRef(null);
   const menu = useRef(null);
   const [motion, setMotion] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !(navigator.connection && navigator.connection.saveData));
   const [open, setOpen] = useState(false);
   const [status, setStatus] = useState('loading');
   const playing = status === 'playing';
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
      const node = dialog.current;
      node.showModal();
      return () => node.close();
   }, []);
   useEffect(() => {
      if (open) dialog.current.querySelector('[aria-current]').scrollIntoView({ block: 'nearest' });
   }, [open, current]);

   return (
      <dialog ref={dialog} className={styles.world} data-cinema={cinema} data-fallback={status === 'failed' || status === 'native'} data-silent={!current} onClose={onClose}
         onCancel={event => { if (open) { event.preventDefault(); dismiss(); } }}
         aria-label={game.title} style={{ '--accent': game.accent }}>
         <Environment scene={game.scene} className={styles.environment} staticImage={game.still} motion={motion && !cinema} />
         <div className={styles.bar}>
            <button onClick={() => dialog.current.close()}><Icon name="back" /> All games</button>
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
            <h2>{game.title}</h2>
            {current && <div className={styles.controls}>
               {last > 0 && <button aria-label="Previous track" onClick={previous}><Icon name="previous" /></button>}
               {status === 'loading' && <span role="status" className={styles.loading}>Connecting…</span>}
               {(playing || status === 'paused') && (
                  <button className={styles.toggle} aria-label={playing ? 'Pause' : 'Play'} onClick={toggle}>
                     <Icon name={playing ? 'pause' : 'play'} />
                  </button>
               )}
               {last > 0 && <button aria-label="Next track" onClick={next}><Icon name="next" /></button>}
               <strong aria-live="polite">{current.title}</strong>
            </div>}
         </div>}
         {current && <Player key={current.video} item={current} onEnd={next} controls={player} status={status} onStatus={setStatus} />}
      </dialog>
   );
}

const posterStyles = {
   firered: styles.boxArt,
   nfs2se: styles.boxArt,
   roadrash: styles.boxArt,
   smb2: styles.mario,
};

export default function Games() {
   const [selected, setSelected] = useState(null);
   return (
      <div className={'page ' + styles.library}>
         <NextSeo title="Games" description="Explore animated scenes inspired by my favorite games, with ranked soundtrack picks where available." canonical="https://nikhilvs.com/games" />
         <h1>Games <img src="/gamepad.svg" alt="" /></h1>
         <p className={styles.intro}>Click a title to step back into its world and relive the nostalgia.</p>
         <div className={styles.grid}>
            {games.map((game, i) => (
               <button key={game.scene} aria-haspopup="dialog"
                  aria-label={(game.tracks.length ? 'Play ' : 'Explore ') + game.title + (game.posterTitle ? ' (' + game.posterTitle + ')' : '')}
                  title={game.title} onClick={() => setSelected(game)}>
                  <img className={posterStyles[game.scene]}
                     src={game.cover} loading={i < 4 ? 'eager' : 'lazy'} alt={game.title} width="300" height="450" />
                  {game.posterTitle && <span className={styles.posterTitle} aria-hidden="true">{game.posterTitle}</span>}
               </button>
            ))}
         </div>
         {selected && <World game={selected} onClose={() => setSelected(null)} />}
      </div>
   );
}
