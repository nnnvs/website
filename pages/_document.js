import React from 'react';
import Document, { Html, Head, Main, NextScript } from 'next/document';

export default class SiteDocument extends Document {
   render() {
      return (
         <Html lang="en">
            <Head>
               <script src="/theme.js" />
            </Head>
            <body>
               <Main />
               <NextScript />
            </body>
         </Html>
      );
   }
}
