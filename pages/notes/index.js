import React from 'react';
import { NextSeo } from 'next-seo';
import writing from '../../data/writing';
import BlogTile from '../../components/BlogTile/BlogTile';

export const config = { unstable_runtimeJS: false };

export default function Notes() {
   return (
      <div className="page">
         <NextSeo
            title="Notes — Nikhil Vinay Sharma"
            description="Writing about machine learning, computer vision and graduate school."
            canonical="https://nikhilvs.com/notes"
         />
         <h1>Notes</h1>
         {writing.map((post) => (
            <BlogTile writing={post} key={post.slug || post.url} />
         ))}
      </div>
   );
}
