import React from 'react';
import Link from '../Link';
import { useRouter } from 'next/router';

const Navigation = () => {
   const { pathname } = useRouter();
   const current = (page) => (pathname.split('/')[1] === page ? 'page' : undefined);

   return (
      <nav className="site-nav" aria-label="Main">
         <Link href="/" aria-current={current('')} className="site-name">
            Nikhil Vinay Sharma
         </Link>
         <button
            type="button"
            className="menu-toggle"
            aria-label="Menu"
            aria-controls="site-links"
            aria-expanded="false"
         >
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
               <path d="M3 6h18M3 12h18M3 18h18" />
               <path d="M5 5l14 14M19 5 5 19" />
            </svg>
         </button>
         <div className="site-actions" id="site-links">
            <Link className="about-link" href="/about" aria-current={current('about')}>
               About
            </Link>
            <Link className="notes-link" href="/notes" aria-current={current('notes')}>
               Notes
            </Link>
            <Link className="gallery-link" href="/gallery" aria-current={current('gallery')}>
               Gallery
            </Link>
            <Link className="bookshelf-link" href="/bookshelf" aria-current={current('bookshelf')}>
               Bookshelf
            </Link>
            <Link className="games-link" href="/games" aria-current={current('games')}>
               Games
            </Link>
            <a className="astronomy-link" href="/astronomy">
               Astronomy
            </a>
         </div>
         <button type="button" className="theme-toggle">
            <span className="moon">Switch to dark mode</span>
            <span className="sun">Switch to light mode</span>
         </button>
      </nav>
   );
};

export default Navigation;
