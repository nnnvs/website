import React from 'react';
import { NextSeo } from 'next-seo';
import Link from '../components/Link';
import Socials from '../components/Socials/Socials';
import BlogTile from '../components/BlogTile/BlogTile';
import writing from '../data/writing';
import portrait from '../components/HeaderBanner/Nikhil__Notion_square.jpg';
import hills from '../data/design/thumbnails/IMG_3586_e.jpg';
import styles from './index.module.scss';

export const config = { unstable_runtimeJS: false };

export default function Home() {
   return (
      <div className="page">
         <NextSeo
            title="Nikhil Vinay Sharma"
            description="Machine learning engineer in New York. Notes on computer vision, an astronomy research log and a collection of photographs."
            canonical="https://nikhilvs.com/"
         />
         <header className={styles.intro}>
            <img src={portrait} width="210" height="210" alt="" />
            <div>
               <h1>Hi, I’m Nikhil.</h1>
               <p>
                  I’m a <Link href="/about">machine learning engineer</Link> in New York. I spend my
                  free time searching telescope archives for distant worlds and taking photographs
                  closer to home.
               </p>
               <Socials />
            </div>
         </header>
         <nav id="work" className={styles.collections} aria-label="Collections">
            <Link href="/bookshelf">
               <span className={styles.books}>
                  <img src={require('../public/books/ikigai.jpg?compact')} alt="" />
                  <img src={require('../public/books/dune.jpg?compact')} alt="" />
                  <img src={require('../public/books/little-prince.jpg?compact')} alt="" />
               </span>
               Bookshelf
            </Link>
            <Link href="/gallery">
               <img src={hills} alt="" />
               Gallery
            </Link>
            <a href="/astronomy">
               <img className={styles.sky} src="/astronomy/sky.svg" alt="" />
               Astronomy
            </a>
            <Link href="/games">
               <img src={require('../data/worlds/red.webp?tile')} alt="" />
               Games
            </Link>
         </nav>
         <h2 className="section-title">Writing</h2>
         {writing.slice(0, 3).map((post) => (
            <BlogTile key={post.slug || post.url} writing={post} />
         ))}
         <Link className={styles.all} href="/notes">
            All notes →
         </Link>
      </div>
   );
}
