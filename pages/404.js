import React from 'react';
import Link from '../components/Link';
import { NextSeo } from 'next-seo';

export const config = { unstable_runtimeJS: false };

export default function Missing() {
   return (
      <div className="page">
         <NextSeo title="Page not found — Nikhil Vinay Sharma" noindex />
         <h1>Page not found</h1>
         <p>
            The address may have changed. Head <Link href="/">home</Link>, browse{' '}
            <Link href="/notes">Notes</Link> or open the <a href="/astronomy">astronomy log</a>.
         </p>
      </div>
   );
}
