import React, { useEffect, useRef, useState } from 'react';
import { NextSeo } from 'next-seo';
import games from '../../data/games';
import styles from './index.module.scss';

const featured = games.find(game => game.featured);
const library = games.filter(game => game !== featured);
const count = games.reduce((sum, game) => sum + game.tracks.length, 0);
const opening = game => game.openWithTrack ? game.tracks[0] : game.mix;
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
   external: 'M6 18 18 6M7 6h11v11',
   expand: 'M9 4H3v5m12-5h6v5M3 15v5h6m6 0h6v-5',
   queue: 'M4 6h16M4 12h16M4 18h9',
   audio: 'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4',
   play: 'M7 4v16l13-8z',
   next: 'M5 5v14l11-7zM17 5h2v14h-2z',
   previous: 'M19 5v14L8 12zM5 5h2v14H5z',
};
function Icon({ name }) {
   const solid = ['play', 'next', 'previous'].includes(name);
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
      api = new Promise(resolve => {
         window.onYouTubeIframeAPIReady = () => resolve(window.YT);
         const script = document.createElement('script');
         script.src = 'https://www.youtube.com/iframe_api';
         script.onerror = () => { api = null; };
         document.head.appendChild(script);
      });
   }
   return api;
}

// Start the embed directly on selection. The API adds automatic track changes
// once available, so even a blocked API script leaves native playback controls.
function Player({ item, onEnd, controls, onPlaying }) {
   const host = useRef(null);
   const [failed, setFailed] = useState(false);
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
      youtubeReady().then(YT => {
         if (disposed) return;
         player = new YT.Player(frame, {
            events: {
               onReady({ target }) {
                  if (!disposed) controls.current = target;
               },
               onStateChange(event) {
                  if (disposed) return;
                  onPlaying(event.data === YT.PlayerState.PLAYING);
                  if (event.data === YT.PlayerState.ENDED) onEnd();
               },
               onError() {
                  if (!disposed) setFailed(true);
               },
            },
         });
      });
      return () => {
         disposed = true;
         controls.current = null;
         if (player) player.destroy();
         frame.remove();
      };
   }, [item, onEnd, controls, onPlaying]);

   return (
      <div className={styles.video}>
         <div ref={host} />
         {failed && <p role="alert">Playback unavailable. <a href={watch(item)} target="_blank" rel="noreferrer">Open on YouTube ↗</a></p>}
      </div>
   );
}

function World({ game, onClose }) {
   const dialog = useRef(null);
   const player = useRef(null);
   const [playing, setPlaying] = useState(false);
   const [current, setCurrent] = useState(opening(game));
   const [theater, setTheater] = useState(false);
   const index = game.tracks.indexOf(current);
   const last = game.tracks.length - 1;
   const next = React.useCallback(() => {
      setCurrent(game.tracks[index === last ? 0 : index + 1]);
   }, [game, index, last]);
   const previous = () => setCurrent(game.tracks[index <= 0 ? last : index - 1]);
   function select(item) {
      if (item !== current) return setCurrent(item);
      if (!player.current) return;
      if (playing) player.current.pauseVideo();
      else player.current.playVideo();
   }
   const action = item => item === current && playing ? 'Pause' : 'Play';

   useEffect(() => {
      const node = dialog.current;
      node.showModal();
      return () => node.close();
   }, []);
   useEffect(() => {
      const selected = dialog.current.querySelector('[aria-current]');
      if (selected && !theater) selected.scrollIntoView({ block: 'nearest' });
   }, [current, theater]);

   return (
      <dialog ref={dialog} className={styles.world} onClose={onClose}
         aria-label={game.title + ' soundtrack'} data-theater={theater}
         data-track={index >= 0} style={{ '--accent': game.accent }}>
         <img className={styles.landscape} src={game.landscape} alt="" />
         <div className={styles.room}>
            <div className={styles.bar}>
               <button onClick={() => dialog.current.close()}><Icon name="back" /> All games</button>
               <button onClick={() => setTheater(!theater)} aria-pressed={theater}>
                  <Icon name={theater ? 'queue' : 'expand'} />
                  {theater ? 'Show tracks' : 'Theater'}
               </button>
            </div>
            <div className={styles.stage}>
               <div className={styles.screen}>
                  <h2>{game.title}</h2>
                  <Player key={current.video} item={current} onEnd={next} controls={player} onPlaying={setPlaying} />
                  <div className={styles.controls}>
                     <div aria-live="polite">
                        <strong>{current.title}</strong>
                        <a href={watch(current)} target="_blank" rel="noreferrer">
                           YouTube <Icon name="external" />
                        </a>
                     </div>
                     <button aria-label="Previous track" onClick={previous}><Icon name="previous" /></button>
                     <button aria-label="Next track" onClick={next}><Icon name="next" /></button>
                  </div>
               </div>
               <section className={styles.queue} aria-label="Soundtrack" hidden={theater}>
                  <button className={styles.mix} aria-current={index === -1 || undefined}
                     aria-label={action(game.mix) + ' ' + game.mix.title} onClick={() => select(game.mix)}>
                     <img src={game.cover} alt="" width="38" height="54" />
                     <span><small>{game.mix.label || 'Music & ambience'} · {duration(game.mix.seconds)}</small>{game.mix.title}</span>
                     <Icon name={index === -1 && playing ? 'audio' : 'play'} />
                  </button>
                  <div className={styles.tracks}>
                     <h3>Popular tracks</h3>
                     <p>Ranked by YouTube views · Dec 2026</p>
                     <ol>
                        {game.tracks.map((song, i) => (
                           <li key={song.video}>
                              <button aria-current={i === index || undefined} onClick={() => select(song)}
                                 aria-label={action(song) + ' ' + song.title + ', rank ' + (i + 1) + ', ' + song.views + ' views'}>
                                 <span>{i === index ? <Icon name={playing ? 'audio' : 'play'} /> : i + 1}</span>
                                 <span>{song.title}<small>{views(song.views)} views</small></span>
                                 <span>{duration(song.seconds)}</span>
                              </button>
                           </li>
                        ))}
                     </ol>
                  </div>
               </section>
            </div>
         </div>
      </dialog>
   );
}

export default function Games() {
   const [selected, setSelected] = useState(null);
   const enter = game => event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      setSelected(game);
   };

   return (
      <div className="page">
         <NextSeo title="Games" description="Step into a game through its music. Listen to long mixes and explore each soundtrack’s popular tracks." canonical="https://nikhilvs.com/games" />
         <div className={styles.intro}>
            <h1>Games <img src="/gamepad.svg" alt="" /></h1>
            <span>{games.length} games · {count} tracks</span>
         </div>
         <a className={styles.feature} href={watch(featured.mix)} onClick={enter(featured)}>
            <img src={featured.landscape} alt="" />
            <span className={styles.kicker}><Icon name="audio" /> Music &amp; ambience</span>
            <h2>{featured.mix.title}</h2>
            <span className={styles.listen}><Icon name="play" /> Listen</span>
            <span className={styles.credit}>{featured.mix.creator} · 1 hour</span>
         </a>
         <div className={styles.grid}>
            {library.map(game => (
               <a key={game.title} href={watch(opening(game))} onClick={enter(game)}>
                  <img loading="lazy" src={game.preview} alt="" />
                  <span><strong>{game.title}</strong>{game.tracks.length} tracks</span>
                  <span className={styles.play}><Icon name="play" /></span>
               </a>
            ))}
         </div>
         {selected && <World game={selected} onClose={() => setSelected(null)} />}
      </div>
   );
}
