import React, { useCallback, useRef, useState } from 'react';
import { NextSeo } from 'next-seo';
import photos from '../../components/Gallery/Gallery';
import styles from './index.module.scss';

// Share the width of each row in proportion to each photograph's aspect ratio.
function widths(columns) {
   const ratios = photos.map((photo) => photo.width / photo.height);
   const sizes = [];
   while (ratios.length) {
      const row = ratios.splice(0, ratios.length === columns + 1 ? columns + 1 : columns);
      const total = row.reduce((a, b) => a + b);
      row.forEach((ratio) => sizes.push(((100 * ratio) / total).toFixed(4) + '%'));
   }
   return sizes;
}
const wide = widths(4);
const medium = widths(3);
const narrow = widths(2);

// Navigating the viewer should only update the open photograph.
const PhotoGrid = React.memo(function PhotoGrid({ onOpen }) {
   return (
      <div className={styles.photos}>
         {photos.map(({ thumbnail, width, height, alt }, i) => (
            <button
               type="button"
               key={thumbnail}
               aria-haspopup="dialog"
               style={{ '--wide': wide[i], '--medium': medium[i], '--narrow': narrow[i] }}
               onClick={() => onOpen(i)}
            >
               <img
                  src={thumbnail}
                  alt={alt}
                  width={width}
                  height={height}
                  loading={i < 4 ? 'eager' : 'lazy'}
                  decoding="async"
               />
            </button>
         ))}
      </div>
   );
});

export default function Gallery() {
   const [index, setIndex] = useState(null);
   const dialog = useRef(null);
   const swipe = useRef(null);
   const [caption, setCaption] = useState(false);
   const current = photos[index];
   const openPhoto = useCallback((i) => {
      setCaption(false);
      setIndex(i);
      dialog.current.showModal();
   }, []);
   function step(offset) {
      setIndex((i) => (i + offset + photos.length) % photos.length);
   }
   function finishSwipe(event) {
      const start = swipe.current;
      swipe.current = null;
      if (!start || event.touches.length) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.clientX;
      const dy = end.clientY - start.clientY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > 1.5 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
   }
   return (
      <div className={'page ' + styles.gallery}>
         <NextSeo
            title="Gallery — Nikhil Vinay Sharma"
            description="Photographs and visual studies by Nikhil Vinay Sharma."
            canonical="https://nikhilvs.com/gallery"
         />
         <h1>Gallery</h1>
         <PhotoGrid onOpen={openPhoto} />
         <dialog
            ref={dialog}
            aria-label="Photo viewer"
            className={styles.viewer}
            onClick={(e) => {
               if (e.target === dialog.current) dialog.current.close();
            }}
            onKeyDown={(e) => {
               if (e.key === 'ArrowLeft') step(-1);
               if (e.key === 'ArrowRight') step(1);
            }}
            onClose={() => setIndex(null)}
         >
            <button type="button" aria-label="Close" onClick={() => dialog.current.close()}>
               ×
            </button>
            {current && (
               <figure>
                  <img
                     key={current.src}
                     onTouchStart={e => { swipe.current = e.touches.length === 1 ? e.touches[0] : null; }}
                     onTouchCancel={() => { swipe.current = null; }}
                     onTouchEnd={finishSwipe}
                     src={current.src}
                     alt={current.alt}
                     decoding="async"
                     style={{ backgroundImage: `url("${current.thumbnail}")` }}
                     onError={({ currentTarget }) => {
                        if (currentTarget.getAttribute('src') !== current.thumbnail) {
                           currentTarget.src = current.thumbnail;
                        }
                     }}
                  />
                  <figcaption>
                     <button type="button" aria-label="Previous photo" onClick={() => step(-1)}>
                        ←
                     </button>
                     <span aria-live="polite" className={styles.caption} data-expanded={caption}>
                        <span>{index + 1} / {photos.length}</span>
                        <span id="photo-description">{current.alt}</span>
                     </span>
                     <button type="button" aria-label="Next photo" onClick={() => step(1)}>
                        →
                     </button>
                     <button type="button" className={styles.info} aria-label="Photo caption"
                        aria-controls="photo-description" aria-expanded={caption} onClick={() => setCaption(!caption)}>
                        ⓘ
                     </button>
                  </figcaption>
               </figure>
            )}
         </dialog>
      </div>
   );
}
