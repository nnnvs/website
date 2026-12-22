import Link from 'next/link';
import React from 'react';
const ImprovedLink = ({ href, children, ...props }) => (
   <Link href={href}>
      <a {...props}>{children}</a>
   </Link>
);
export default ImprovedLink;
