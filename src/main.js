
import { supabase } from './config/supabase.js';
import { startAdminApp } from './admin/app.js';

// Correct old admin links across every admin page.
document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link) return;

  const href = link.getAttribute('href');

  if (href === '/') {
    event.preventDefault();
    window.location.href = '/author/';
    return;
  }

  if (href === '/admin' || href.startsWith('/admin/')) {
    event.preventDefault();
    window.location.href = '/author' + href;
  }
});

const app = document.querySelector('#app');

const path = (
  window.location.pathname
    .replace(/^\/author(?=\/|$)/, '')
    .replace(/\/+$/, '') || '/'
);

async function startApp() {
  if (!app) {
    throw new Error('Application container not found.');
  }

  await startAdminApp(app, supabase, path);
}

startApp().catch(error => {
  console.error('Admin application error:', error);

  app.innerHTML = `
    <main style="
      min-height:100vh;
      display:grid;
      place-items:center;
      padding:30px;
      text-align:center;
      font-family:Arial,sans-serif;
      color:#805568;
      background:#fff0f6;
    ">
      <div>
        <h2>Unable to load admin</h2>
        <p>Please refresh the page and try again.</p>
      </div>
    </main>
  `;
});
