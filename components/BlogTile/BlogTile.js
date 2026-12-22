import React from 'react';
import Link from '../Link';
import { displayDate } from '../../data/writing';
import styles from './BlogTile.module.scss';

export default function BlogTile({ writing }) {
   const { title, url, date, slug } = writing;
   const Anchor = url ? 'a' : Link;
   return (
      <Anchor className={styles.row} href={url || '/notes/' + slug}>
         <time dateTime={date}>{displayDate(date)}</time>
         <span>{title}</span>
         <small>{url ? 'Medium ↗' : 'Read note →'}</small>
      </Anchor>
   );
}
