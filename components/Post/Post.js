import React from 'react';
import { NextSeo } from 'next-seo';
import Discussion from '../Discussion';
import { displayDate } from '../../data/writing';
import Link from '../Link';
import styles from './Post.module.scss';

export default function Post({ config, children }) {
   const { title, date, description, slug } = config;
   const url = 'https://nikhilvs.com/notes/' + slug;
   return (
      <article className={'page ' + styles.post}>
         <NextSeo title={title} description={description} canonical={url} />
         <header>
            <Link href="/notes">← All notes</Link>
            <time dateTime={date}>{displayDate(date)}</time>
         </header>
         <h1>{title}</h1>
         {children}
         <Discussion config={{ url, identifier: slug, title }} />
      </article>
   );
}
