import React from 'react';
import { NextSeo } from 'next-seo';
import games from '../../data/games';
import styles from './index.module.scss';

export const config = { unstable_runtimeJS: false };

const posterStyles = {
   firered: styles.boxArt,
   nfs2se: styles.boxArt,
   smb2: styles.mario,
};

export default function Games() {
   return (
      <div className={'page ' + styles.library}>
         <NextSeo title="Games" description="Explore animated scenes inspired by my favorite games, with ranked soundtrack picks where available." canonical="https://nikhilvs.com/games" />
         <h1>Games <img src="/gamepad.svg" alt="" /></h1>
         <p className={styles.intro}>Click a title to step back into its world and relive the nostalgia.</p>
         <div className={styles.grid}>
            {games.map((game, i) => (
               <a key={game.slug} id={game.slug} href={'/games/' + game.slug} title={game.title}
                  aria-label={(game.soundtrack ? 'Play ' : 'Explore ') + game.title + (game.posterTitle ? ' (' + game.posterTitle + ')' : '')}>
                  <img className={posterStyles[game.scene]}
                     src={game.cover} loading={i < 4 ? 'eager' : 'lazy'} alt={game.title} width="300" height="450" />
                  {game.scene === 'ntsd' && <span className={styles.ntsdTitle} aria-hidden="true" />}
               </a>
            ))}
         </div>
      </div>
   );
}
