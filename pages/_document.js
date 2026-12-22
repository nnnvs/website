import React from 'react';
import { readFileSync } from 'fs';
import Document, { Html, Head, Main, NextScript } from 'next/document';

// Use the same small theme bootstrap as Astronomy, without a blocking request.
const theme = readFileSync('public/theme.js', 'utf8');

export default class SiteDocument extends Document {
   render() {
      return (
         <Html lang="en">
            <Head>
               <script dangerouslySetInnerHTML={{ __html: theme }} />
            </Head>
            <body>
               <Main />
               <NextScript />
            </body>
         </Html>
      );
   }
}
