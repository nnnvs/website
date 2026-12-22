import React from 'react';
import Link from '../Link';
import { useRouter } from 'next/router';

const pages = ['gallery', 'notes', 'about'];

const Navigation = () => {
   const router = useRouter();

   return (
      <nav className="site-nav" aria-label="Main">
         <Link
            href="/"
            aria-current={router.pathname === '/' ? 'page' : undefined}
            className="site-name"
         >
            Nikhil Vinay Sharma
         </Link>
         <div>
            {pages.map((page) => (
               <Link
                  key={page}
                  aria-current={router.pathname.split('/')[1] === page ? 'page' : undefined}
                  href={`/${page}`}
               >
                  {page}
               </Link>
            ))}
         </div>
         <div className="site-actions">
            <Link
               aria-current={router.pathname === '/bookshelf' ? 'page' : undefined}
               className="bookshelf-link"
               href="/bookshelf"
            >
               Bookshelf
            </Link>
            <a className="astronomy-link" href="/astronomy">
               Astronomy
            </a>
         </div>
      </nav>
   );
};

export default Navigation;
