import React, { useState } from 'react';
import { NextSeo } from 'next-seo';
import Disqus from 'disqus-react';
import { displayDate } from '../../data/writing';
import Link from '../Link';
import styles from './Post.module.scss';

export default function Post({ config, children }) {
   const { title, date, description, slug } = config;
   const url = 'https://nikhilvs.com/notes/' + slug;
   const [discussion, setDiscussion] = useState(false);
   return (
      <article className={'page ' + styles.post}>
         <NextSeo title={title} description={description} canonical={url} />
         <header>
            <Link href="/notes">← All notes</Link>
            <time dateTime={date}>{displayDate(date)}</time>
         </header>
         <h1>{title}</h1>
         {children}
         <details onToggle={(event) => setDiscussion(event.currentTarget.open)}>
            <summary>Discussion</summary>
            {discussion && (
               <Disqus.DiscussionEmbed
                  shortname="nikhilvs"
                  config={{ url, identifier: slug, title }}
               />
            )}
         </details>
      </article>
   );
}
