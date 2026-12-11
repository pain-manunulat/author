
import { supabase } from '../src/config/supabase.js';

const app = document.getElementById('app');
const readerId = localStorage.getItem('pain_manunulat_reader_id');

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[char]);
}

function renderPage(progressItems, bookmarkItems) {
  app.innerHTML = `
    <main class="reader-dashboard">
      <header class="dashboard-heading">
        <span>♡ YOUR PERSONAL READING SPACE ♡</span>
        <h1>Reader Dashboard</h1>
        <p>Welcome to your little reading room. 🌷</p>
      </header>

      <section class="dashboard-section">
        <h2>✿ Continue Reading</h2>
        <div class="dashboard-grid">
          ${progressItems.length ? progressItems.map(item => `
            <article class="dashboard-card">
              <h3>${escapeHTML(item.title || 'Untitled Story')}</h3>
              <p>Chapter ${escapeHTML(String(item.chapter_number || 1))}</p>
              <a href="/author/reader/?story=${encodeURIComponent(item.slug)}&chapter=${encodeURIComponent(item.chapter_number || 1)}">
                Continue Reading ♡
              </a>
            </article>
          `).join('') : '<p class="dashboard-empty">Your reading progress will appear here when you start reading. ♡</p>'}
        </div>
      </section>

      <section class="dashboard-section">
        <h2>♡ Saved Bookmarks</h2>
        <div class="dashboard-grid">
          ${bookmarkItems.length ? bookmarkItems.map(item => `
            <article class="dashboard-card">
              <h3>${escapeHTML(item.title || 'Untitled Story')}</h3>
              <p>${escapeHTML(item.synopsis || 'A story saved to your collection.')}</p>
              <a href="/author/reader/?story=${encodeURIComponent(item.slug || '')}">
                Read Story ♡
              </a>
            </article>
          `).join('') : '<p class="dashboard-empty">You have no bookmarked stories yet. ♡</p>'}
        </div>
        <a class="dashboard-more" href="/author/bookmarks/">View all bookmarks →</a>
      </section>

      <p class="dashboard-library-link">
        <a href="/author/library/">Explore the Library ♡</a>
      </p>
    </main>
  `;
}

async function loadDashboard() {
  app.innerHTML = '<main class="reader-dashboard"><p>Preparing your reading room... 🌷</p></main>';

  try {
    const progress = JSON.parse(
      localStorage.getItem('pain_manunulat_reading_progress') || '{}'
    );

    const progressItems = Object.values(progress);

    let bookmarkItems = [];

    if (readerId) {
      const { data: saved, error: savedError } = await supabase.rpc(
        'get_my_bookmarks',
        { p_reader_id: readerId }
      );

      if (savedError) throw savedError;

      const ids = (saved || []).map(item => item.work_id);

      if (ids.length) {
        const { data: works, error: worksError } = await supabase
          .from('works')
          .select('id, title, slug, synopsis')
          .in('id', ids)
          .eq('status', 'published');

        if (worksError) throw worksError;

        bookmarkItems = ids
          .map(id => (works || []).find(work => work.id === id))
          .filter(Boolean);
      }
    }

    renderPage(progressItems, bookmarkItems);
  } catch (error) {
    console.error('Reader dashboard error:', error);
    app.innerHTML = `
      <main class="reader-dashboard">
        <h1>Reader Dashboard</h1>
        <p>We couldn't load your dashboard. Please refresh and try again.</p>
        <a href="/author/library/">Back to Library ♡</a>
      </main>
    `;
  }
}

const style = document.createElement('style');
style.textContent = `
  .reader-dashboard {
    max-width: 1050px;
    min-height: 80vh;
    margin: auto;
    padding: 60px 25px;
  }

  .dashboard-heading {
    text-align: center;
    margin-bottom: 55px;
  }

  .dashboard-heading > span {
    color: #d77da1;
    font-size: 11px;
    letter-spacing: 2px;
    font-weight: 700;
  }

  .dashboard-heading h1 {
    color: #a94f76;
    font-family: 'Playfair Display', serif;
    font-size: clamp(35px, 6vw, 52px);
    margin: 14px 0;
  }

  .dashboard-heading p,
  .dashboard-empty {
    color: #a97990;
    line-height: 1.8;
  }

  .dashboard-section {
    margin: 35px 0;
  }

  .dashboard-section h2 {
    color: #a94f76;
    font-family: 'Playfair Display', serif;
    margin-bottom: 20px;
  }

  .dashboard-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 18px;
  }

  .dashboard-card {
    padding: 22px;
    background: #fff0f6;
    border: 1px solid #f7d2e1;
    border-radius: 18px;
  }

  .dashboard-card h3 {
    color: #a94f76;
    font-family: 'Playfair Display', serif;
  }

  .dashboard-card p {
    color: #927285;
    font-size: 13px;
    line-height: 1.7;
  }

  .dashboard-card a,
  .dashboard-more,
  .dashboard-library-link a {
    color: #c85f8d;
    font-weight: 700;
    text-decoration: none;
  }

  .dashboard-more {
    display: inline-block;
    margin-top: 20px;
  }

  .dashboard-library-link {
    text-align: center;
    margin-top: 45px;
  }
`;
document.head.appendChild(style);

loadDashboard();
