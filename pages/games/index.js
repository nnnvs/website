import React, { useEffect, useRef, useState } from 'react';
import { NextSeo } from 'next-seo';
import games from '../../data/games';
import styles from './index.module.scss';

const watch = game => 'https://www.youtube.com/watch?v=' + game.video;
const pageviews =
   'https://pageviews.wmcloud.org/?project=en.wikipedia.org&platform=all-access&agent=user' +
   '&start=2025-12-01&end=2026-11-30&pages=';

// Pageviews Analysis accepts up to ten articles per comparison.
const groupSize = Math.ceil(games.length / Math.ceil(games.length / 10));
const sources = [];
for (let start = 0; start < games.length; start += groupSize) {
   const group = games.slice(start, start + groupSize);
   sources.push({
      range: `${start + 1}–${start + group.length}`,
      url: pageviews + group.map(game => encodeURIComponent(game.article || game.title)).join('|'),
   });
}

function PlayIcon({ stop }) {
   return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
         {stop ? <rect x="6" y="6" width="12" height="12" rx="2" /> : <path d="M7 4v16l13-8z" />}
      </svg>
   );
}

function Soundtrack({ game, active, onSelect }) {
   const player = useRef(null);
   useEffect(() => {
      if (active) player.current.scrollIntoView({ block: 'nearest' });
   }, [active, game]);

   return (
      <div ref={player} className={styles.player} data-active={active}>
         {active ? (
            <iframe
               title={game.title + ' — ' + game.track}
               src={'https://www.youtube-nocookie.com/embed/' + game.video + '?autoplay=1&playsinline=1&rel=0'}
               allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
               referrerPolicy="strict-origin-when-cross-origin"
               allowFullScreen
            />
         ) : (
            <a href={watch(game)} className={styles.poster} onClick={onSelect} aria-label={'Play ' + game.track}>
               <img src={game.poster || game.cover} alt="" loading="lazy" />
               <span><PlayIcon /></span>
            </a>
         )}
         <div className={styles.caption}>
            <h2>{game.track}</h2>
            <p>{game.title}</p>
            {active && <a href={watch(game)} target="_blank" rel="noopener noreferrer">Open on YouTube ↗</a>}
         </div>
      </div>
   );
}

export default function Games() {
   const [selected, setSelected] = useState(null);
   return (
      <div className={'page ' + styles.games}>
         <NextSeo
            title="Games"
            description="Pick a game to play a track from its soundtrack."
            canonical="https://nikhilvs.com/games"
         />
         <h1>Games <img src="/gamepad.svg" alt="" /></h1>
         <p>Pick a game to play a track from its soundtrack.</p>
         <ol className={styles.list} role="list" style={{ '--count': games.length }}>
            {games.map((game, index) => {
               const active = selected === game;
               function select(event) {
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                  event.preventDefault();
                  setSelected(active ? null : game);
               }
               return (
                  <li key={game.video} role="listitem">
                     <a
                        className={styles.row}
                        href={watch(game)}
                        onClick={select}
                        aria-current={active || undefined}
                     >
                        <span className={styles.rank} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                        <img src={game.cover} width="42" height="60" alt="" />
                        <span>
                           <span className="sr-only">{active ? 'Stop ' : 'Play '}</span>
                           <strong>{game.title}</strong>
                           {game.track}
                        </span>
                        <span className={styles.icon}><PlayIcon stop={active} /></span>
                     </a>
                     {(active || (!selected && index === 0)) && (
                        <Soundtrack game={game} active={active} onSelect={select} />
                     )}
                  </li>
               );
            })}
         </ol>
         <p className={styles.source}>
            Ranked by English Wikipedia pageviews · Dec 2025 – Nov 2026
            {sources.map(({ range, url }) => (
               <span key={range}> · <a href={url}>Ranks {range}</a></span>
            ))}
         </p>
      </div>
   );
}
