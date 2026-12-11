
import { renderAdminLogin } from './login.js';
import { renderDashboard } from './dashboard.js';
import { renderWorks } from './works.js';
import { renderWorkEditor } from './work-editor.js';
import { renderChapters } from './chapters.js';
import { renderChapterEditor } from './chapter-editor.js';
import { renderProfile } from './profile.js';
import { renderReviews } from './reviews.js';
import { renderAnnouncements } from './announcements.js';

export async function startAdminApp(app, supabase, path) {
  if (!app) {
    throw new Error('The application container was not found.');
  }

  const routes = {
    '/admin': () => renderAdminLogin(app, supabase),
    '/admin/dashboard': () => renderDashboard(app, supabase),
    '/admin/works': () => renderWorks(app, supabase),
    '/admin/works/new': () => renderWorkEditor(app, supabase),
    '/admin/works/edit': () => renderWorkEditor(app, supabase),
    '/admin/chapters': () => renderChapters(app, supabase),
    '/admin/chapters/new': () => renderChapterEditor(app, supabase),
    '/admin/chapters/edit': () => renderChapterEditor(app, supabase),
    '/admin/profile': () => renderProfile(app, supabase),
    '/admin/reviews': () => renderReviews(app, supabase),
    '/admin/announcements': () => renderAnnouncements(app, supabase)
  };

  const renderPage = routes[path];

  if (!renderPage) {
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
          <h2>Page not found 🌷</h2>
          <p>The admin page could not be found.</p>
          <a href="/author/admin/">Return to admin login</a>
        </div>
      </main>
    `;
    return;
  }

  await renderPage();
}
