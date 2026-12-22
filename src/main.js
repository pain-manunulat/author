import { supabase } from './config/supabase.js';
import { startAdminApp } from './admin/app.js';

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

const currentPath = (
  window.location.pathname
    .replace(/^\/author(?=\/|$)/, '')
    .replace(/\/+$/, '') || '/'
);

const params = new URLSearchParams(window.location.search);

const path =
  currentPath === '/admin/works' && params.has('edit')
    ? '/admin/works/edit'
    : currentPath === '/admin/works' && params.has('new')
      ? '/admin/works/new'
      : currentPath;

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
