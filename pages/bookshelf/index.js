import React, { useRef, useState } from 'react';
import { NextSeo } from 'next-seo';
import Discussion from '../../components/Discussion';
import Container from '../../components/Container/Container';
import { reading, finished, unfinished } from '../../data/books';
import progress from '../../data/reading-progress.json';
import styles from './index.module.scss';

export const config = {
   title: 'Bookshelf',
   description: 'What I’m reading, what I’ve finished, and what I put down.',
   url: 'https://nikhilvs.com/bookshelf',
   slug: 'bookshelf',
};

const shelves = [
   { id: 'reading', title: 'Currently reading', books: reading, featured: true },
   { id: 'finished', title: 'Finished', books: finished },
   { id: 'unfinished', title: 'Did not finish', books: unfinished },
];

const discussion = {
   url: config.url,
   identifier: config.slug,
   title: config.title,
};
const normalize = (text) =>
   text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/['’.\s-]/g, '');

const searchable = new Map();
function matches(book, terms) {
   if (!searchable.has(book)) {
      searchable.set(book, normalize(`${book.title} ${book.author} ${book.alias || ''}`));
   }
   const text = searchable.get(book);
   return terms.every((term) => text.includes(term));
}

function Book({ book, onOpen, eager, compact, percent }) {
   const small = require(`../../public/books/${book.cover}.jpg?compact`);
   const large = compact ? null : require(`../../public/books/${book.cover}.jpg`);
   return (
      <li>
         <button
            type="button"
            aria-haspopup="dialog"
            className={styles.book}
            onClick={() => onOpen(book)}
         >
            <span className={styles.cover}>
               <img
                  src={small}
                  srcSet={large ? `${large} 2x` : undefined}
                  alt=""
                  loading={eager ? 'eager' : 'lazy'}
                  decoding="async"
               />
            </span>
            <span>
               <span className={styles.title}>{book.title}</span>
               <span className={styles.author}>{book.author}</span>
               {Number.isFinite(percent) && (
                  <span className={styles.progress} title="Last synced Kindle position">
                     <span aria-hidden="true"><span style={{ width: percent + '%' }} /></span>
                     <span className="sr-only">Kindle position </span>
                     {percent}%
                  </span>
               )}
               {book.recommended && <span className={styles.recommended}>★ Recommended</span>}
            </span>
         </button>
      </li>
   );
}

function Bookshelf() {
   const [query, setQuery] = useState('');
   const [list, setList] = useState(false);
   const [selected, setSelected] = useState(null);
   const dialog = useRef(null);
   const input = useRef(null);
   const terms = query.trim().split(/\s+/).map(normalize);
   const results = query.trim()
      ? shelves
           .map((shelf) => ({
              ...shelf,
              books: shelf.books.filter((book) => matches(book, terms)),
           }))
           .filter((shelf) => shelf.books.length)
      : shelves;

   const count = results.reduce((sum, shelf) => sum + shelf.books.length, 0);

   function openCover(book) {
      setSelected(book);
      dialog.current.showModal();
   }

   return (
      <>
         <NextSeo title={config.title} description={config.description} canonical={config.url} />
         <Container className={styles.page}>
            <div className={styles.header}>
               <h1>
                  Bookshelf <img src="/books/stack.svg" alt="" />
               </h1>
               <div className={styles.intro}>
                  <p>
                     When we were kids, my brother and I dreamed of owning every book we loved,
                     that endeavor continues here.
                  </p>
                  <p>
                     Inspired by <a href="https://patrickcollison.com/bookshelf">Patrick Collison’s bookshelf</a>.
                  </p>
               </div>
               <div className={styles.tools}>
                  <label className={styles.search}>
                     <svg viewBox="0 0 24 24" aria-hidden="true">
                        <circle cx="10.5" cy="10.5" r="7" />
                        <path d="m16 16 5 5" />
                     </svg>
                     <input
                        ref={input}
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Search library"
                        aria-label="Search books or authors"
                     />
                  </label>
                  <div className={styles.views} role="group" aria-label="View">
                     <button
                        type="button"
                        aria-pressed={!list}
                        title="Grid view"
                        aria-label="Grid view"
                        onClick={() => setList(false)}
                     >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                           <rect x="3" y="3" width="7" height="7" rx="1" />
                           <rect x="14" y="3" width="7" height="7" rx="1" />
                           <rect x="3" y="14" width="7" height="7" rx="1" />
                           <rect x="14" y="14" width="7" height="7" rx="1" />
                        </svg>
                     </button>
                     <button
                        type="button"
                        aria-pressed={list}
                        title="List view"
                        aria-label="List view"
                        onClick={() => setList(true)}
                     >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                           <path d="M3 5h1m5 0h12M3 12h1m5 0h12M3 19h1m5 0h12" />
                        </svg>
                     </button>
                  </div>
               </div>
            </div>

            {results.length > 0 && (
               <nav id="shelves" className={styles.jumps} aria-label="Bookshelves" tabIndex={-1}>
                  {results.map(({ id, title, books, featured }) => (
                     <a key={id} href={'#' + id}>
                        {featured ? 'Reading' : title} <span>{books.length}</span>
                     </a>
                  ))}
               </nav>
            )}
            <span role="status" className="sr-only">
               {count} matching {count === 1 ? 'book' : 'books'}
            </span>
            <div>
               {results.map(({ id, title, books, featured }) => (
                  <section key={title}>
                     <div className={styles.heading}>
                        <h2 id={id} tabIndex={-1}>
                           {title} <span>{books.length}</span>
                        </h2>
                        {!featured && <a href="#shelves" aria-label="Back to shelves" title="Back to shelves">↑</a>}
                     </div>
                     <ul className={list ? styles.list : featured ? styles.reading : styles.grid}>
                        {books.map((book) => (
                           <Book
                              key={book.cover}
                              book={book}
                              compact={list || featured}
                              eager={featured}
                              percent={featured ? progress[book.cover] : undefined}
                              onOpen={openCover}
                           />
                        ))}
                     </ul>
                  </section>
               ))}
               {!results.length && (
                  <p className={styles.empty}>
                     No matching books.{' '}
                     <button
                        onClick={() => {
                           setQuery('');
                           input.current.focus();
                        }}
                     >
                        Clear search
                     </button>
                  </p>
               )}
            </div>

            <dialog
               className={styles.preview}
               ref={dialog}
               aria-label="Book cover"
               onClick={(event) => {
                  if (event.target === dialog.current) dialog.current.close();
               }}
            >
               <button type="button" aria-label="Close" onClick={() => dialog.current.close()}>
                  ×
               </button>
               {selected && (
                  <figure>
                     <img src={`/books/${selected.cover}.jpg`} alt={selected.title} />
                     <figcaption>
                        {selected.title}
                        <span className={styles.author}>{selected.author}</span>
                     </figcaption>
                  </figure>
               )}
            </dialog>

            <Discussion className={styles.discussion} config={discussion} />
         </Container>
      </>
   );
}

export default Bookshelf;
