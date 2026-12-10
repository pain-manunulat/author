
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
import { renderLibrary } from './pages/library.js';
import { renderStory } from './pages/story.js';
import { renderReader } from './pages/reader.js';
import { renderAbout } from './pages/about.js';
import { renderContact } from './pages/contact.js';

// GITHUB PAGES CONFIGURATION
const BASE_PATH = '/author';

const app = document.querySelector('#app');

const path = (
  window.location.pathname
    .replace(new RegExp(`^${BASE_PATH}(?=/|$)`), '')
    .replace(/\/+$/, '') || '/'
);

// Automatically add /author to internal website links.
document.addEventListener('click', (event) => {
  const link = event.target instanceof Element
    ? event.target.closest('a[href]')
    : null;

  if (
    !link ||
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    link.target === '_blank' ||
    link.hasAttribute('download')
  ) {
    return;
  }

  const href = link.getAttribute('href');

  if (!href || href.startsWith('#')) return;

  const destination = new URL(href, window.location.href);

  if (destination.origin !== window.location.origin) return;

  if (
    destination.pathname === BASE_PATH ||
    destination.pathname.startsWith(BASE_PATH + '/')
  ) {
    return;
  }

  event.preventDefault();

  window.location.href =
    BASE_PATH +
    destination.pathname +
    destination.search +
    destination.hash;
});

async function startApp() {

  if (path === '/admin/profile') {
    await renderProfile(app, supabase);
    return;
  }

  if (path === '/admin') {
    await renderAdminLogin(app, supabase);
    return;
  }

  if (path === '/admin/dashboard') {
    await renderDashboard(app, supabase);
    return;
  }

  if (path === '/admin/works') {
    await renderWorks(app, supabase);
    return;
  }

  if (
    path === '/admin/works/new' ||
    path === '/admin/works/edit'
  ) {
    await renderWorkEditor(app, supabase);
    return;
  }

  if (path === '/admin/chapters') {
    await renderChapters(app, supabase);
    return;
  }

  if (
    path === '/admin/chapters/new' ||
    path === '/admin/chapters/edit'
  ) {
    await renderChapterEditor(app, supabase);
    return;
  }

  if (path === '/admin/reviews') {
    await renderReviews(app, supabase);
    return;
  }

  if (path === '/admin/announcements') {
    await renderAnnouncements(app, supabase);
    return;
  }

  if (path === '/library') {
    await renderLibrary(app, supabase);
    return;
  }

  if (path === '/story') {
    await renderStory(app, supabase);
    return;
  }

  if (path === '/read') {
    await renderReader(app, supabase);
    return;
  }

  if (path === '/about') {
    await renderAbout(app, supabase);
    return;
  }

  if (path === '/contact') {
    await renderContact(app, supabase);
    return;
  }

  // FALLBACK HOMEPAGE
  await renderHome();
}

async function renderHome() {

  const escapeHTML = (value = '') =>
    String(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    })[char]);

  app.innerHTML = `
    <header class="navbar">
      <a href="/" class="brand">
        <span class="brand-icon">P.</span>
        <span>PAIN <strong>MANUNULAT</strong></span>
      </a>

      <nav class="nav-links">
        <a href="/">Home</a>
        <a href="/library">Library</a>
        <a href="/about">About</a>
        <a href="/contact">Contact</a>
      </nav>

      <a href="/library" class="nav-button">Explore stories ↗</a>
    </header>

    <main>
      <section class="hero" id="home">
        <div class="hero-content">
          <span class="eyebrow">A LITTLE SPACE FOR BIG FEELINGS</span>
          <h1>Some stories are<br>meant to be <em>felt.</em></h1>
          <p id="homepage-intro">
            A home for stories, poetry, and the words
            we sometimes find difficult to say.
          </p>

          <div class="hero-actions">
            <a href="/library" class="primary-button">Discover stories ↗</a>
            <a href="/about" class="secondary-button">Meet the author</a>
          </div>

          <div class="hero-note">
            <span>♡</span>
            Written with feeling. Shared with purpose.
          </div>
        </div>

        <div class="hero-art">
          <div class="art-decoration decoration-one">✳</div>
          <div class="art-decoration decoration-two">♡</div>
          <div class="book-card">
            <span class="book-small">A COLLECTION OF WORDS</span>
            <div class="book-flower">✿</div>
            <h2>Between<br>the Lines</h2>
            <p>Every feeling has a story.</p>
            <span class="book-author">PAIN MANUNULAT</span>
          </div>
          <span class="art-caption">Stories that stay with you.</span>
        </div>
      </section>

      <section class="intro-section" id="about">
        <div class="section-label">A NOTE FROM THE AUTHOR</div>
        <div id="homepage-author">
          <h2>Welcome to my little<br><em>corner of words.</em></h2>
          <p>Discover the person behind the stories.</p>
        </div>
        <a href="/about" class="text-link">Meet the author ↗</a>
      </section>

      <section class="library-section" id="library">
        <div class="section-heading">
          <div>
            <span class="eyebrow">THE READING ROOM</span>
            <h2>Featured <em>stories.</em></h2>
          </div>
          <a href="/library" class="text-link">View all ↗</a>
        </div>

        <div id="homepage-works" class="public-grid">
          <p>Loading stories...</p>
        </div>
      </section>

      <section id="homepage-announcements" class="intro-section">
        <div class="section-label">FROM THE AUTHOR</div>
        <h2>Little <em>announcements.</em></h2>
        <div id="announcement-list">
          <p>Loading updates...</p>
        </div>
      </section>

      <section class="quote-section">
        <span>“</span>
        <h2>Rewrite the Unwanted.</h2>
        <p>Because even the quietest words deserve a place to exist.</p>
      </section>

      <section class="contact-section" id="contact">
        <span class="eyebrow">LET'S CONNECT</span>
        <h2>Words bring us <em>together.</em></h2>
        <p>Have something to share? We'd love to hear from you.</p>
        <a href="/contact" class="primary-button">Get in touch ↗</a>
      </section>
    </main>

    <footer class="footer">
      <a href="/" class="brand">
        <span class="brand-icon">P.</span>
        <span>PAIN <strong>MANUNULAT</strong></span>
      </a>
      <p>© ${new Date().getFullYear()} PAIN MANUNULAT. Made with ♡ and words.</p>
      <a href="#home">Back to top ↑</a>
    </footer>
  `;

  const [profileResult, worksResult, announcementsResult] =
    await Promise.all([
      supabase.from('author_profile')
        .select('*')
        .eq('id', 1)
        .maybeSingle(),

      supabase.from('works')
        .select('id, title, slug, synopsis, category, cover_url, featured')
        .eq('status', 'published')
        .order('featured', { ascending: false })
        .order('published_at', { ascending: false })
        .limit(6),

      supabase.from('announcements')
        .select('id, title, body, published_at')
        .eq('status', 'published')
        .order('published_at', { ascending: false })
        .limit(3)
    ]);

  const profile = profileResult.data;
  const works = worksResult.data || [];
  const announcements = announcementsResult.data || [];

  if (profileResult.error) console.error(profileResult.error);
  if (worksResult.error) console.error(worksResult.error);
  if (announcementsResult.error) console.error(announcementsResult.error);

  if (profile) {
    const intro = document.querySelector('#homepage-intro');
    const author = document.querySelector('#homepage-author');

    if (profile.homepage_intro) {
      intro.textContent = profile.homepage_intro;
    }

    author.innerHTML = `
      ${
        profile.profile_photo_url
          ? `<img src="${escapeHTML(profile.profile_photo_url)}"
              alt="Author profile"
              style="width:120px;height:120px;object-fit:cover;border-radius:50%;margin-bottom:20px">`
          : ''
      }
      <h2>Welcome to my little<br><em>corner of words.</em></h2>
      <h3>${escapeHTML(profile.display_name || '')}</h3>
      <p>${escapeHTML(profile.tagline || '')}</p>
    `;
  }

  const worksContainer = document.querySelector('#homepage-works');

  if (worksResult.error) {
    worksContainer.textContent = 'Stories could not be loaded.';
  } else if (!works.length) {
    worksContainer.innerHTML = `
      <div class="empty-library">
        <span class="empty-icon">✿</span>
        <h3>Every book begins with a page.</h3>
        <p>New stories and chapters will find their home here.</p>
      </div>
    `;
  } else {
    worksContainer.innerHTML = works.map(work => `
      <article class="public-card">
        ${
          work.cover_url
            ? `<img src="${escapeHTML(work.cover_url)}"
                alt="${escapeHTML(work.title)} cover">`
            : ''
        }
        <div class="public-card-content">
          <span class="eyebrow">${escapeHTML(work.category || 'Story')}</span>
          <h3>${escapeHTML(work.title)}</h3>
          <p>${escapeHTML(work.synopsis || '')}</p>
          <a href="/story?slug=${encodeURIComponent(work.slug)}">
            Read story ↗
          </a>
        </div>
      </article>
    `).join('');
  }

  const announcementContainer =
    document.querySelector('#announcement-list');

  if (announcementsResult.error) {
    announcementContainer.textContent = 'Updates could not be loaded.';
  } else if (!announcements.length) {
    announcementContainer.innerHTML =
      '<p>No announcements yet. Stay tuned! ♡</p>';
  } else {
    announcementContainer.innerHTML = announcements.map(item => `
      <article class="public-card" style="margin:15px 0;padding:20px">
        <h3>${escapeHTML(item.title)}</h3>
        <p>${escapeHTML(item.body || '')}</p>
        ${
          item.published_at
            ? `<small>${escapeHTML(new Date(item.published_at).toLocaleDateString())}</small>`
            : ''
        }
      </article>
    `).join('');
  }
}

startApp().catch((error) => {
  console.error('Application startup error:', error);

  app.innerHTML = `
    <main style="padding:40px;text-align:center">
      <h2>Something went wrong.</h2>
      <p>Please refresh the page or try again later.</p>
    </main>
  `;
});
        
