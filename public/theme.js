// Run before the first paint on both Next.js pages and the standalone astronomy page.
(() => {
   const root = document.documentElement;
   const key = 'nikhilvs-theme';

   function restore() {
      try {
         root.dataset.theme = localStorage.getItem(key) === 'dark' ? 'dark' : 'light';
      } catch {
         // Storage can be disabled. The switch still works for this page.
      }
   }

   restore();
   window.addEventListener('pageshow', event => {
      if (event.persisted) restore();
   });
   window.addEventListener('storage', event => {
      if (event.key === key || event.key === null) restore();
   });
   document.addEventListener('click', event => {
      if (!event.target.closest('.theme-toggle')) return;
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
         localStorage.setItem(key, root.dataset.theme);
      } catch {
         // Keep the session usable even when the preference cannot be saved.
      }
   });
})();
