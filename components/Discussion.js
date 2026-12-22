import React, { useState } from 'react';
import dynamic from 'next/dynamic';

const DiscussionEmbed = dynamic(() => import('disqus-react').then((mod) => mod.DiscussionEmbed), {
   ssr: false,
   loading: ({ error }) => (
      <p role="status">{error ? 'Comments unavailable.' : 'Loading comments…'}</p>
   ),
});

export default function Discussion({ config, className }) {
   const [open, setOpen] = useState(false);
   return (
      <details className={className} onToggle={(event) => setOpen(event.currentTarget.open)}>
         <summary>Discussion</summary>
         {open && <DiscussionEmbed shortname="nikhilvs" config={config} />}
      </details>
   );
}
