import React from 'react';
import { NextSeo } from 'next-seo';
import GamePlayer from '../../components/World/GamePlayer';
import games from '../../data/games';

export function getStaticPaths() {
   return {
      paths: games.map(({ slug }) => ({ params: { slug } })),
      fallback: false,
   };
}

export async function getStaticProps({ params }) {
   const { soundtrack, ...game } = games.find(entry => entry.slug === params.slug);
   const music = soundtrack ? (await soundtrack()).default : { tracks: [] };
   const tracks = music.tracks.slice().sort((a, b) =>
      Number(!!b.favorite) - Number(!!a.favorite) || b.views - a.views
   );
   return { props: { game: { ...game, ...music, tracks } } };
}

export default function GamePage({ game }) {
   const url = 'https://nikhilvs.com/games/' + game.slug;
   const description = game.tracks.length
      ? 'Step into ' + game.title + ' and listen to its soundtrack, starting with ' + game.tracks[0].title + '.'
      : 'Revisit ' + game.title + ' in Nikhil Vinay Sharma’s games collection.';
   return (
      <>
         <NextSeo title={game.title + ' — Games'} description={description} canonical={url}
            openGraph={{ url, images: [{ url: 'https://nikhilvs.com' + game.cover, alt: game.title }] }} />
         <GamePlayer key={game.slug} game={game} />
      </>
   );
}

GamePage.fullScreen = true;
