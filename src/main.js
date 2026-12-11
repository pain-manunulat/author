import { supabase } from './config/supabase.js';
import { startAdminApp } from './admin/app.js';

// Route all admin navigation through the existing admin/index.html.
document.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!link) return;

  const href = link.getAttribute('href');
  if (!href) return;

  if (href === '/') {
    event.preventDefault();
    window.location.href = '/author/';
    return;
  }

  if (href.startsWith('/admin') || href.startsWith('/author/admin')) {
    event.preventDefault();

    const url = new URL(href, window.location.origin);
    const route = url.pathname
      .replace(/^\/author/, '')
      .replace(/^\/admin\/?/, '')
      .replace(/\/+$/, '');

    const params = new URLSearchParams(url.search);
    if (route) {
      params.set('page', route);
    }

    window.location.href = '/author/admin/?' + params.toString();
  }
});

const app = document.querySelector('#app');

const params = new URLSearchParams(window.location.search);
const requestedPage = params.get('page');

const path = requestedPage
  ? '/admin/' + requestedPage.replace(/^\/+|\/+$/g, '')
  : '/admin';

async function startApp() {
  if (!app) {
    throw new Error('Application container not found.');
  }

  await startAdminApp(app, supabase, path);
}

startApp().catch(error => {
  console.error('Admin application error:', error);

  app.innerHTML = `
    <main style="min-height:100vh;display:grid;place-items:center;padding:30px;text-align:center;font-family:Arial,sans-serif;color:#805568;background:#fff0f6">
      <div>
        <h2>Unable to load admin</h2>
        <p>Please refresh the page and try again.</p>
      </div>
    </main>
  `;
});
