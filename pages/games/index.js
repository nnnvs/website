import React, { useEffect, useState } from 'react';
import { NextSeo } from 'next-seo';
import games from '../../data/games';
import styles from './index.module.scss';

const posterStyles = {
   firered: styles.boxArt,
   nfs2se: styles.boxArt,
   smb2: styles.mario,
};

export default function Games() {
   const [pending, setPending] = useState(null);
   const [view, setView] = useState(null);
   const [failed, setFailed] = useState(null);

   useEffect(() => {
      if (!pending) return;
      let cancelled = false;
      // Load the player and the chosen playlist in parallel. A second click wins.
      Promise.all([
         import('../../components/World/GameDialog'),
         pending.soundtrack ? pending.soundtrack() : null,
      ]).then(([player, music]) => {
         if (cancelled) return;
         const game = { ...pending, tracks: [], ...music?.default };
         game.tracks = game.tracks.slice().sort((a, b) =>
            Number(!!b.favorite) - Number(!!a.favorite) || b.views - a.views
         );
         setView({ Dialog: player.default, game });
         setPending(null);
      }).catch(() => {
         if (cancelled) return;
         setFailed(pending);
         setPending(null);
      });
      return () => { cancelled = true; };
   }, [pending]);

   return (
      <div className={'page ' + styles.library}>
         <NextSeo title="Games" description="Explore animated scenes inspired by my favorite games, with ranked soundtrack picks where available." canonical="https://nikhilvs.com/games" />
         <h1>Games <img src="/gamepad.svg" alt="" /></h1>
         <p className={styles.intro}>Click a title to step back into its world and relive the nostalgia.</p>
         <div className={styles.grid} onKeyDown={e => { if (e.key === 'Escape') setPending(null); }}>
            {games.map((game, i) => (
               <button key={game.scene} aria-haspopup="dialog"
                  aria-label={(game.soundtrack ? 'Play ' : 'Explore ') + game.title + (game.posterTitle ? ' (' + game.posterTitle + ')' : '')}
                  aria-busy={pending === game || undefined}
                  title={game.title} onClick={() => { setFailed(null); setPending(game); }}>
                  <img className={posterStyles[game.scene]}
                     src={game.cover} loading={i < 4 ? 'eager' : 'lazy'} alt={game.title} width="300" height="450" />
                  {game.scene === 'ntsd' && <span className={styles.ntsdTitle} aria-hidden="true" />}
                  {pending === game && <span className={styles.status}>Loading…</span>}
                  {failed === game && <span className={styles.status} role="alert">Couldn’t load. Try again</span>}
               </button>
            ))}
         </div>
         {view && <view.Dialog game={view.game} onClose={() => setView(null)} />}
      </div>
   );
}
