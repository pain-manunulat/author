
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

// =========================================
// PAIN MANUNULAT — ANIMATION SYSTEM
// =========================================

function setupSiteAnimations() {
  const isReader = path === '/read';
  const isAdmin = path.startsWith('/admin');
  const isHome = path === '/';
  const isLibrary = path === '/library';

  // Add animation styles once
  if (!document.querySelector('#pm-animation-styles')) {
    const style = document.createElement('style');
    style.id = 'pm-animation-styles';

    style.textContent = `
      .pm-page-enter {
        animation: pm-page-appear .65s ease both;
      }

      @keyframes pm-page-appear {
        from {
          opacity: 0;
          transform: translateY(9px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .pm-butterflies,
      .pm-petals {
        position: fixed;
        inset: 0;
        overflow: hidden;
        pointer-events: none;
      }

      .pm-butterflies {
        z-index: 30;
      }

      .pm-petals {
        z-index: 15;
      }

      .pm-butterfly {
        position: absolute;
        left: -10vw;
        top: 18vh;
        font-size: 22px;
        opacity: .72;
        filter: drop-shadow(0 3px 5px #a85e7d22);
        animation: pm-butterfly-flight 24s linear infinite;
      }

      .pm-butterfly-2 {
        top: 42vh;
        animation-duration: 31s;
        animation-delay: -9s;
        font-size: 17px;
      }

      .pm-butterfly-3 {
        top: 68vh;
        animation-duration: 28s;
        animation-delay: -17s;
        font-size: 20px;
      }

      .pm-butterfly-4 {
        top: 83vh;
        animation-duration: 36s;
        animation-delay: -5s;
        font-size: 15px;
      }

      @keyframes pm-butterfly-flight {
        0% {
          transform: translate3d(-10vw, 0, 0) rotate(-12deg);
        }
        25% {
          transform: translate3d(30vw, -8vh, 0) rotate(12deg);
        }
        50% {
          transform: translate3d(58vw, 5vh, 0) rotate(-8deg);
        }
        75% {
          transform: translate3d(83vw, -7vh, 0) rotate(10deg);
        }
        100% {
          transform: translate3d(115vw, 2vh, 0) rotate(-10deg);
        }
      }

      .pm-petal {
        position: absolute;
        top: -8vh;
        left: var(--petal-left);
        color: #d995b2;
        font-size: var(--petal-size);
        opacity: .48;
        animation:
          pm-petal-fall
          var(--petal-duration)
          linear
          var(--petal-delay)
          infinite;
      }

      @keyframes pm-petal-fall {
        0% {
          transform: translate3d(0, -5vh, 0) rotate(0deg);
          opacity: 0;
        }
        12% {
          opacity: .55;
        }
        50% {
          transform: translate3d(35px, 52vh, 0) rotate(190deg);
        }
        88% {
          opacity: .45;
        }
        100% {
          transform: translate3d(-20px, 110vh, 0) rotate(360deg);
          opacity: 0;
        }
      }

      .pm-reveal-ready {
        opacity: 0;
        transform: translateY(22px);
        transition:
          opacity .75s ease,
          transform .75s cubic-bezier(.2,.7,.2,1);
      }

      .pm-reveal-ready.pm-revealed {
        opacity: 1;
        transform: translateY(0);
      }

      #app button,
      #app a,
      #app .primary-button,
      #app .nav-button {
        transition:
          transform .25s ease,
          box-shadow .25s ease,
          color .25s ease,
          background-color .25s ease;
      }

      #app button:hover,
      #app .primary-button:hover,
      #app .nav-button:hover {
        transform: translateY(-2px);
      }

      #app button:active,
      #app .primary-button:active,
      #app .nav-button:active {
        transform: translateY(1px) scale(.985);
      }

      /* Flower-shaped reader progress indicator */
      .reader-progress-track {
        overflow: visible !important;
      }

      #reader-progress {
        position: relative;
        background: linear-gradient(
          90deg,
          #d78eae,
          #a94f76
        ) !important;
        border-radius: 0 999px 999px 0;
      }

      #reader-progress::after {
        content: "✿";
        position: absolute;
        right: -11px;
        top: 50%;
        transform: translateY(-50%);
        color: #b45e83;
        font-size: 19px;
        text-shadow: 0 1px 5px #fff;
      }

      .reader-navigation a:hover,
      .chapter-list-item:hover {
        transform: translateY(-2px);
      }

      /* Gentle floating homepage decorations */
      #app:has(.hero) .decoration-one,
      #app:has(.hero) .decoration-two {
        animation: pm-decoration-float 6s ease-in-out infinite;
      }

      @keyframes pm-decoration-float {
        0%, 100% {
          transform: translateY(0) rotate(0);
        }
        50% {
          transform: translateY(-12px) rotate(8deg);
        }
      }

      /* Loading shimmer */
      #homepage-works:has(> p) {
        animation: pm-loading-pulse 1.5s ease-in-out infinite;
      }

      @keyframes pm-loading-pulse {
        0%, 100% {
          opacity: .55;
        }
        50% {
          opacity: 1;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .pm-butterflies,
        .pm-petals {
          display: none !important;
        }

        .pm-page-enter,
        .pm-butterfly,
        .pm-petal,
        .pm-reveal-ready,
        #app button,
        #app a {
          animation: none !important;
          transition: none !important;
          transform: none !important;
          opacity: 1 !important;
        }
      }
    `;

    document.head.appendChild(style);
  }

  // Page entrance
  app.classList.add('pm-page-enter');

  // Flying butterflies on public pages except Reader
  if (!isReader && !isAdmin) {
    const butterflies = document.createElement('div');
    butterflies.className = 'pm-butterflies';
    butterflies.setAttribute('aria-hidden', 'true');

    butterflies.innerHTML = Array.from(
      { length: 4 },
      (_, i) =>
        `<span class="pm-butterfly pm-butterfly-${i + 1}">🦋</span>`
    ).join('');

    document.body.appendChild(butterflies);
  }

  // Falling cherry blossoms on Home and Library
  if (isHome || isLibrary) {
    const petals = document.createElement('div');
    petals.className = 'pm-petals';
    petals.setAttribute('aria-hidden', 'true');

    petals.innerHTML = Array.from({ length: 18 }, (_, i) => {
      const left = (i * 37 + 9) % 100;
      const delay = (i % 9) * -1.7;
      const duration = 11 + (i % 6) * 2;
      const size = 10 + (i % 4) * 4;

      return `<span class="pm-petal"
        style="
          --petal-left:${left}%;
          --petal-delay:${delay}s;
          --petal-duration:${duration}s;
          --petal-size:${size}px
        ">✿</span>`;
    }).join('');

    document.body.appendChild(petals);
  }

  // Scroll reveal animations
  if (!isReader && !isAdmin && 'IntersectionObserver' in window) {
    const revealTargets = [
      '.hero-content',
      '.hero-art',
      'section',
      '.public-card',
      '.story-detail-hero',
      '.chapter-list-item',
      '.review-card'
    ].join(',');

    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('pm-revealed');
            currentObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    const observeReveals = () => {
      document.querySelectorAll(revealTargets).forEach(element => {
        if (!element.classList.contains('pm-reveal-ready')) {
          element.classList.add('pm-reveal-ready');
          observer.observe(element);
        }
      });
    };

    observeReveals();

    const contentObserver = new MutationObserver(observeReveals);

    contentObserver.observe(app, {
      childList: true,
      subtree: true
    });
  }
}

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
  setupSiteAnimations();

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

      menuToggle.setAttribute('aria-expanded', 'false');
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
              src="${escapeHTML(profile.profile_p
