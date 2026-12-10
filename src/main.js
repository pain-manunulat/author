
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

// FIX INTERNAL LINKS FOR GITHUB PAGES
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

// MAIN ROUTER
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

  await renderHome();
}

// HOMEPAGE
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

      <nav class="nav-links" id="main-nav">
        <a href="/">Home</a>
        <a href="/library">Library</a>
        <a href="/about">About</a>
        <a href="/contact">Contact</a>
      </nav>

      <button
        type="button"
        class="menu-toggle"
        id="menu-toggle"
        aria-label="Open navigation menu"
        aria-expanded="false"
        aria-controls="main-nav"
      >
        ☰
      </button>

      <a href="/library" class="nav-button">
        Explore stories ↗
      </a>

    </header>

    <main>

      <section class="hero" id="home">

        <div class="hero-content">

          <span class="eyebrow">
            A LITTLE SPACE FOR BIG FEELINGS
          </span>

          <h1>
            Some stories are<br>
            meant to be <em>felt.</em>
          </h1>

          <p id="homepage-intro">
            A home for stories, poetry, and the words
            we sometimes find difficult to say.
          </p>

          <div class="hero-actions">
            <a href="/library" class="primary-button">
              Discover stories ↗
            </a>

            <a href="/about" class="secondary-button">
              Meet the author
            </a>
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

          <span class="art-caption">
            Stories that stay with you.
          </span>

        </div>

      </section>

      <section class="intro-section" id="about">

        <div class="section-label">
          A NOTE FROM THE AUTHOR
        </div>

        <div id="homepage-author">
          <h2>
            Welcome to my little<br>
            <em>corner of words.</em>
          </h2>

          <p>Discover the person behind the stories.</p>
        </div>

        <a href="/about" class="text-link">
          Meet the author ↗
        </a>

      </section>

      <section class="library-section" id="library">

        <div class="section-heading">

          <div>
            <span class="eyebrow">THE READING ROOM</span>
            <h2>Featured <em>stories.</em></h2>
          </div>

          <a href="/library" class="text-link">
            View all ↗
          </a>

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
        <p>
          Because even the quietest words deserve
          a place to exist.
        </p>
      </section>

      <section class="contact-section" id="contact">

        <span class="eyebrow">LET'S CONNECT</span>

        <h2>Words bring us <em>together.</em></h2>

        <p>
          Have something to share?
          We'd love to hear from you.
        </p>

        <a href="/contact" class="primary-button">
          Get in touch ↗
        </a>

      </section>

    </main>

    <footer class="footer">

      <a href="/" class="brand">
        <span class="brand-icon">P.</span>
        <span>PAIN <strong>MANUNULAT</strong></span>
      </a>

      <p>
        © ${new Date().getFullYear()}
        PAIN MANUNULAT. Made with ♡ and words.
      </p>

      <a href="#home">Back to top ↑</a>

    </footer>
  `;

  // MOBILE MENU STYLES
  if (!document.querySelector('#pain-mobile-menu-styles')) {

    const menuStyles = document.createElement('style');

    menuStyles.id = 'pain-mobile-menu-styles';

    menuStyles.textContent = `
      .menu-toggle {
        display: none;
        width: 42px;
        height: 42px;
        align-items: center;
        justify-content: center;
        border: 1px solid #efd5e0;
        border-radius: 10px;
        background: #fff5f8;
        color: #914966;
        font-size: 23px;
        cursor: pointer;
        transition: background 0.25s, transform 0.25s;
      }

      .menu-toggle:active {
        transform: scale(0.94);
      }

      @media (max-width: 760px) {

        .navbar {
          position: sticky;
          justify-content: space-between;
        }

        .menu-toggle {
          display: flex;
        }

        .navbar .nav-button {
          display: none;
        }

        .navbar .nav-links {
          display: none;
        }

        .navbar.menu-open .nav-links {
          display: flex;
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          flex-direction: column;
          gap: 0;
          padding: 12px 6% 20px;
          background: #fffafc;
          border-bottom: 1px solid #f1dce6;
          box-shadow: 0 12px 22px rgba(120, 70, 90, 0.09);
          z-index: 20;
        }

        .navbar.menu-open .nav-links a {
          display: block;
          padding: 15px 10px;
          border-bottom: 1px solid #f5e8ee;
          color: #806b78;
        }

        .navbar.menu-open .nav-links a:last-child {
          border-bottom: none;
        }
      }
    `;

    document.head.appendChild(menuStyles);
  }

  // MOBILE MENU FUNCTIONALITY
  const navbar = app.querySelector('.navbar');
  const menuToggle = app.querySelector('#menu-toggle');
  const navLinks = app.querySelector('#main-nav');

  menuToggle.addEventListener('click', () => {

    const isOpen = navbar.classList.toggle('menu-open');

    menuToggle.textContent = isOpen ? '✕' : '☰';

    menuToggle.setAttribute(
      'aria-expanded',
      String(isOpen)
    );

    menuToggle.setAttribute(
      'aria-label',
      isOpen
        ? 'Close navigation menu'
        : 'Open navigation menu'
    );

  });

  navLinks.querySelectorAll('a').forEach(link => {

    link.addEventListener('click', () => {

      navbar.classList.remove('menu-open');

      menuToggle.textContent = '☰';

      menuToggle.setAttribute(
        'aria-expanded',
        'false'
      );

      menuToggle.setAttribute(
        'aria-label',
        'Open navigation menu'
      );

    });

  });

  // LOAD HOMEPAGE DATA
  const [
    profileResult,
    worksResult,
    announcementsResult
  ] = await Promise.all([

    supabase.from('author_profile')
      .select('*')
      .eq('id', 1)
      .maybeSingle(),

    supabase.from('works')
      .select(
        'id, title, slug, synopsis, category, cover_url, featured'
      )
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
  if (announcementsResult.error) {
    console.error(announcementsResult.error);
  }

  // AUTHOR PROFILE
  if (profile) {

    const intro = app.querySelector('#homepage-intro');
    const author = app.querySelector('#homepage-author');

    if (profile.homepage_intro) {
      intro.textContent = profile.homepage_intro;
    }

    author.innerHTML = `
      ${
        profile.profile_photo_url
          ? `<img
              src="${escapeHTML(profile.profile_photo_url)}"
              alt="Author profile"
              style="width:120px;height:120px;object-fit:cover;border-radius:50%;margin-bottom:20px"
            >`
          : ''
      }

      <h2>
        Welcome to my little<br>
        <em>corner of words.</em>
      </h2>

      <h3>${escapeHTML(profile.display_name || '')}</h3>

      <p>${escapeHTML(profile.tagline || '')}</p>
    `;
  }

  // FEATURED STORIES
  const worksContainer = app.querySelector('#homepage-works');

  if (worksResult.error) {

    worksContainer.textContent =
      'Stories could not be loaded.';

  } else if (!works.length) {

    worksContainer.innerHTML = `
      <div class="empty-library">
        <span class="empty-icon">✿</span>
        <h3>Every book begins with a page.</h3>
        <p>
          New stories and chapters will find their home here.
        </p>
      </div>
    `;

  } else {

    worksContainer.innerHTML = works.map(work => `
      <article class="public-card">

        ${
          work.cover_url
            ? `<img
                src="${escapeHTML(work.cover_url)}"
                alt="${escapeHTML(work.title)} cover"
              >`
            : ''
        }

        <div class="public-card-content">

          <span class="eyebrow">
            ${escapeHTML(work.category || 'Story')}
          </span>

          <h3>${escapeHTML(work.title)}</h3>

          <p>${escapeHTML(work.synopsis || '')}</p>

          <a href="/story?slug=${encodeURIComponent(work.slug)}">
            Read story ↗
          </a>

        </div>

      </article>
    `).join('');

  }

  // ANNOUNCEMENTS
  const announcementContainer =
    app.querySelector('#announcement-list');

  if (announcementsResult.error) {

    announcementContainer.textContent =
      'Updates could not be loaded.';

  } else if (!announcements.length) {

    announcementContainer.innerHTML =
      '<p>No announcements yet. Stay tuned! ♡</p>';

  } else {

    announcementContainer.innerHTML =
      announcements.map(item => `
        <article
          class="public-card"
          style="margin:15px 0;padding:20px"
        >

          <h3>${escapeHTML(item.title)}</h3>

          <p>${escapeHTML(item.body || '')}</p>

          ${
            item.published_at
              ? `<small>
                  ${escapeHTML(
                    new Date(item.published_at).toLocaleDateString()
                  )}
                </small>`
              : ''
          }

        </article>
      `).join('');

  }
}

// START APPLICATION
startApp().catch((error) => {

  console.error('Application startup error:', error);

  app.innerHTML = `
    <main style="padding:40px;text-align:center">
      <h2>Something went wrong.</h2>
      <p>Please refresh the page or try again later.</p>
    </main>
  `;

});
  
