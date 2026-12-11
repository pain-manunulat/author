import { supabase } from './config/supabase.js';

import { renderAdminLogin } from './admin/login.js';
import { renderDashboard } from './admin/dashboard.js';
import { renderWorks } from './admin/works.js';
import { renderWorkEditor } from './admin/work-editor.js';
import { renderChapters } from './admin/chapters.js';
import { renderChapterEditor } from './admin/chapter-editor.js';
import { renderProfile } from './admin/profile.js';
import { renderReviews } from './admin/reviews.js';
import { renderAnnouncements } from './admin/announcements.js';

const app = document.querySelector('#app');

const BASE_PATH = '/author';

const path = (
  window.location.pathname
    .replace(/^\/author(?=\/|$)/, '')
    .replace(/\/+$/, '') || '/'
);

async function startApp() {
  if (!app) {
    throw new Error('The admin application container was not found.');
  }

  switch (path) {
    case '/admin':
      await renderAdminLogin(app, supabase);
      break;

    case '/admin/dashboard':
      await renderDashboard(app, supabase);
      break;

    case '/admin/works':
      await renderWorks(app, supabase);
      break;

    case '/admin/works/new':
    case '/admin/works/edit':
      await renderWorkEditor(app, supabase);
      break;

    case '/admin/chapters':
      await renderChapters(app, supabase);
      break;

    case '/admin/chapters/new':
    case '/admin/chapters/edit':
      await renderChapterEditor(app, supabase);
      break;

    case '/admin/profile':
      await renderProfile(app, supabase);
      break;

    case '/admin/reviews':
      await renderReviews(app, supabase);
      break;

    case '/admin/announcements':
      await renderAnnouncements(app, supabase);
      break;

    default:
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
            <h2>Admin page not found</h2>
            <a href="/author/admin/">Return to login</a>
          </div>
        </main>
      `;
  }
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
        <p style="font-size:12px;color:#a94f76">
          Check the browser console for the technical error.
        </p>
      </div>
    </main>
  `;
});
