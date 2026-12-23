import React from 'react';
import { NextSeo } from 'next-seo';
import Socials from '../../components/Socials/Socials';
import portrait from '../../components/HeaderBanner/Nikhil__Notion_square.jpg';
import Link from '../../components/Link';
import styles from './index.module.scss';

export const config = { unstable_runtimeJS: false };

export default function About() {
   return (
      <div className={'page ' + styles.about}>
         <NextSeo
            title="About — Nikhil Vinay Sharma"
            description="Nikhil Vinay Sharma, machine learning engineer at Meta in New York."
            canonical="https://nikhilvs.com/about"
         />
         <img src={portrait} width="190" height="190" alt="Illustrated portrait of Nikhil" />
         <h1>About me</h1>
         <p>
            I’m Nikhil Vinay Sharma, a machine learning engineer at Meta in New York. I’m interested
            in large language models and building &amp; running machine learning systems.
         </p>
         <Socials />
         <p>
            Outside work, I look for objects in archival telescope images. I keep an{' '}
            <a href="/astronomy">astronomy research log</a> and share results on{' '}
            <a href="https://skydex.org/u/nnnvs">SkyDex</a>. I also enjoy{' '}
            <Link href="/gallery">photography</Link>, <Link href="/bookshelf">reading</Link>,
            running and <Link href="/games">video games</Link>.
         </p>
         <p>
            I studied electronics and electrical engineering at{' '}
            <a href="https://www.bits-pilani.ac.in/">BITS Pilani</a> and earned my master’s in
            computer science at <a href="https://cims.nyu.edu/">NYU Courant</a>. Before Meta, I
            worked on machine learning and backend engineering at Capital One,{' '}
            <a href="https://www.joveo.com/">Joveo</a> and{' '}
            <a href="https://www.here.com/">HERE Technologies</a>. I write about some of that work
            in my <Link href="/notes">notes</Link>.
         </p>
         <h2 className="section-title">Patents</h2>
         <p>
            <a href="https://patents.google.com/patent/US20210270629A1/">
               Finding the last mile of a route using audio and GPS data
            </a>
            <small>February 2020 · US20210270629A1</small>
         </p>
         <p>
            <a href="https://patents.google.com/patent/US20200355515A1/">
               Locating on-street parking using unsupervised learning on GPS data
            </a>
            <small>May 2019 · US20200355515A1</small>
         </p>
         <small>My views are my own and do not represent my employers or their affiliates.</small>
      </div>
   );
}
