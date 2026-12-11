
import { supabase } from '../src/config/supabase.js';

const app = document.getElementById('app');

function getReaderId() {
  let readerId = localStorage.getItem('pain_manunulat_reader_id');

  if (!readerId) {
    readerId = crypto.randomUUID();
    localStorage.setItem('pain_manunulat_reader_id', readerId);
  }

  return readerId;
}

const readerId = getReaderId();

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[char]);
}

async function loadBookmarks() {
  app.innerHTML = `
    <main class="bookmarks-page">
      <div class="bookmarks-heading">
        <span>♡ YOUR LITTLE COLLECTION ♡</span>
        <h1>My Bookmarks</h1>
        <p>Stories you've saved close to your heart.</p>
      </div>
      <p class="bookmarks-message">Preparing your saved stories... 🌷</p>
    </main>
  `;

  try {
    const { data: saved, error: savedError } = await supabase
      .rpc('get_my_bookmarks', {
        p_reader_id: readerId
      });

    if (savedError) throw savedError;

    const savedItems = saved || [];

    if (!savedItems.length) {
      renderEmpty();
      return;
    }

    const ids = savedItems.map(item => item.work_id);

    const { data: works, error: worksError } = await supabase
      .from('works')
      .select('id, title, slug, synopsis, category, cover_url')
      .in('id', ids)
      .eq('status', 'published');

    if (worksError) throw worksError;

    const orderedWorks = ids
      .map(id => works.find(work => work.id === id))
      .filter(Boolean);

    renderBookmarks(orderedWorks);

  } catch (error) {
    console.error('Bookmarks loading error:', error);

    app.innerHTML = `
      <main class="bookmarks-page">
        <h1>My Bookmarks</h1>
        <p class="bookmarks-message">
          We couldn't load your bookmarks. Please refresh and try again.
        </p>
        <a href="/author/library/">Back to Library ♡</a>
      </main>
    `;
  }
}

function renderEmpty() {
  app.innerHTML = `
    <main class="bookmarks-page">
      <div class="bookmarks-heading">
        <span>♡ YOUR LITTLE COLLECTION ♡</span>
        <h1>My Bookmarks</h1>
        <p>Stories you've saved close to your heart.</p>
      </div>

      <div class="bookmarks-empty">
        <div>🎀</div>
        <h2>No saved stories yet</h2>
        <p>
          When you find a story you love, tap its Bookmark button
          and it will appear here.
        </p>
        <a href="/author/library/">Explore the Library ♡</a>
      </div>
    </main>
  `;
}

function renderBookmarks(works) {
  app.innerHTML = `
    <main class="bookmarks-page">
      <div class="bookmarks-heading">
        <span>♡ YOUR LITTLE COLLECTION ♡</span>
        <h1>My Bookmarks</h1>
        <p>You have saved ${works.length} ${works.length === 1 ? 'story' : 'stories'}.</p>
      </div>

      <div class="bookmarks-grid">
        ${works.map(work => `
          <article class="bookmark-card">
            <a href="/author/reader/?story=${encodeURIComponent(work.slug || '')}">
              <div class="bookmark-cover">
                ${work.cover_url
                  ? `<img src="${escapeHTML(work.cover_url)}" alt="${escapeHTML(work.title)}">`
                  : '<span>🌸</span>'
                }
              </div>

              <div class="bookmark-info">
                <span>${escapeHTML(work.category || 'Literature')}</span>
                <h2>${escapeHTML(work.title || 'Untitled Story')}</h2>
                <p>${escapeHTML(work.synopsis || '')}</p>
                <strong>Read Story ♡ →</strong>
              </div>
            </a>
          </article>
        `).join('')}
      </div>

      <p class="bookmarks-back">
        <a href="/author/library/">← Explore more stories</a>
      </p>
    </main>
  `;
}

const styles = document.createElement('style');

styles.textContent = `
  .bookmarks-page {
    max-width: 1100px;
    margin: 0 auto;
    padding: 65px 25px;
    min-height: 80vh;
  }

  .bookmarks-heading {
    text-align: center;
    margin-bottom: 45px;
  }

  .bookmarks-heading span {
    color: #d77da1;
    font-size: 11px;
    letter-spacing: 2px;
    font-weight: 700;
  }

  .bookmarks-heading h1 {
    color: #a94f76;
    font-family: 'Playfair Display', serif;
    font-size: clamp(36px, 6vw, 55px);
    margin: 15px 0;
  }

  .bookmarks-heading p,
  .bookmarks-message {
    color: #a97990;
    line-height: 1.8;
  }

  .bookmarks-message {
    text-align: center;
  }

  .bookmarks-empty {
    text-align: center;
    background: #fff0f6;
    border: 1px solid #f7d2e1;
    border-radius: 22px;
    padding: 45px 20px;
  }

  .bookmarks-empty div {
    font-size: 42px;
  }

  .bookmarks-empty h2 {
    color: #a94f76;
    font-family: 'Playfair Display', serif;
  }

  .bookmarks-empty p {
    color: #a97990;
    line-height: 1.8;
    max-width: 430px;
    margin: 12px auto 25px;
  }

  .bookmarks-empty a,
  .bookmarks-back a {
    color: #c85f8d;
    font-weight: 700;
    text-decoration: none;
  }

  .bookmarks-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
    gap: 24px;
  }

  .bookmark-card {
    overflow: hidden;
    background: white;
    border: 1px solid #f5d5e2;
    border-radius: 18px;
    box-shadow: 0 5px 20px rgba(190,105,145,.08);
  }

  .bookmark-card a {
    display: block;
    color: inherit;
    text-decoration: none;
  }

  .bookmark-cover {
    height: 230px;
    background: #fff0f6;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .bookmark-cover img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .bookmark-cover span {
    font-size: 45px;
  }

  .bookmark-info {
    padding: 20px;
  }

  .bookmark-info > span {
    color: #d77da1;
    font-size: 11px;
    text-transform: uppercase;
  }

  .bookmark-info h2 {
    color: #a94f76;
    font-family: 'Playfair Display', serif;
    font-size: 21px;
  }

  .bookmark-info p {
    color: #927285;
    font-size: 13px;
    line-height: 1.7;
  }

  .bookmark-info strong {
    display: inline-block;
    margin-top: 10px;
    color: #c85f8d;
    font-size: 13px;
  }

  .bookmarks-back {
    text-align: center;
    margin-top: 40px;
  }
`;

document.head.appendChild(styles);

loadBookmarks();
