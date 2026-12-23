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

   // Keep the navigation usable on pages exported without the React runtime.
   let openMenu;
   function closeMenu() {
      if (!openMenu) return;
      openMenu.setAttribute('aria-expanded', 'false');
      openMenu = null;
   }
   window.addEventListener('pagehide', closeMenu);
   document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && openMenu) {
         openMenu.focus();
         closeMenu();
      }
   });
   document.addEventListener('focusin', event => {
      if (openMenu && !event.target.closest('.menu-toggle, #site-links')) closeMenu();
   });
   document.addEventListener('click', event => {
      const button = event.target.closest('.menu-toggle');
      if (button && !openMenu) {
         openMenu = button;
         button.setAttribute('aria-expanded', 'true');
         return;
      }
      if (!event.target.closest('#site-links') || event.target.closest('a')) closeMenu();
      if (!event.target.closest('.theme-toggle')) return;
      root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
         localStorage.setItem(key, root.dataset.theme);
      } catch {
         // Keep the session usable even when the preference cannot be saved.
      }
   });
   const mobile = window.matchMedia('(max-width: 800px)');
   if (mobile.addEventListener) mobile.addEventListener('change', closeMenu);
   root.classList.add('has-menu');
})();
