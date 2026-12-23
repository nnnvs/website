import React from 'react';
import '../styles/app.scss';
import '../public/site-nav.css';
import Navigation from '../components/Navigation/Navigation';
import Footer from '../components/Footer/Footer';

export default function App({ Component, pageProps }) {
   if (Component.fullScreen) return <Component {...pageProps} />;

   return (
      <div className="app">
         <a className="skip" href="#main">
            Skip to content
         </a>
         <Navigation />
         <main id="main">
            <Component {...pageProps} />
         </main>
         <Footer />
      </div>
   );
}
