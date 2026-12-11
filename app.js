
import { supabase } from './src/config/supabase.js';

/* =========================================
   PAIN MANUNULAT
   Main Application
========================================= */

const app = document.getElementById('app');

const state = {
  works: [],
  announcements: [],
  authorProfile: null,
  loading: true

};

/* =========================================
   HELPERS
========================================= */

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[char]);
}

function safeImage(url) {
  if (!url) return '';

  try {
    const parsed = new URL(url, window.location.origin);

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return '';
    }

    return parsed.href;
  } catch {
    return '';
  }
}

function formatDate(date) {
  if (!date) return '';

  return new Date(date).toLocaleDateString('en', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });
}

/* =========================================
   DATA
========================================= */

async function loadContent() {
  try {
    const [worksResult, announcementsResult, profileResult] = await Promise.all([
  supabase
    .from('works')
    .select('id, title, slug, synopsis, category, language, cover_url, featured, published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false }),

  supabase
    .from('announcements')
    .select('id, title, body, published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false }),

  supabase
    .from('author_profile')
    .select('display_name, tagline, biography, homepage_intro, contact_email, profile_photo_url, facebook_url, instagram_url, tiktok_url, other_social_url')
    .eq('id', 1)
    .maybeSingle()
]);

    if (worksResult.error) {
      console.error('Could not load stories:', worksResult.error);
    } else {
      state.works = worksResult.data || [];
    }

    if (announcementsResult.error) {
      console.error('Could not load announcements:', announcementsResult.error);
    } else {
      state.announcements = announcementsResult.data || [];
    }

     if (profileResult.error) {
  console.error('Could not load author profile:', profileResult.error);
} else {
  state.authorProfile = profileResult.data || null;
     }

  } catch (error) {
    console.error('Content loading error:', error);
  }

  state.loading = false;
}

/* =========================================
   STORY CARDS
========================================= */

function createStoryCard(work) {
  const title = escapeHTML(work.title || 'Untitled Story');
  const category = escapeHTML(work.category || 'Literature');
  const synopsis = escapeHTML(work.synopsis || 'A story waiting to be discovered.');
  const slug = encodeURIComponent(work.slug || '');
  const cover = safeImage(work.cover_url);

  return `
    <article class="card story-card reveal">
      <a href="/author/reader/?story=${slug}" class="story-link">

        <div class="story-cover">
          ${
            cover
              ? `<img src="${escapeHTML(cover)}" alt="${title}" loading="lazy">`
              : `<div class="story-placeholder">🌸</div>`
          }
        </div>

        <div class="story-info">
          <span class="story-category">${category}</span>
          <h3 class="story-title">${title}</h3>
          <p class="story-description">${synopsis}</p>
        </div>

      </a>
    </article>
  `;
}

function renderStoryCollection(works) {
  if (!works.length) {
    return `
      <div class="empty-state">
        <div class="empty-state-icon">🎀</div>
        <h3>Something lovely is coming...</h3>
        <p>Our reading collection is being prepared. Please visit again soon.</p>
      </div>
    `;
  }

  return `
    <div class="story-grid">
      ${works.map(createStoryCard).join('')}
    </div>
  `;
}

/* =========================================
   ANNOUNCEMENTS
========================================= */

function renderAnnouncements() {
  if (!state.announcements.length) {
    return `
      <div class="empty-state">
        <div class="empty-state-icon">💌</div>
        <h3>No new letters yet</h3>
        <p>There will be lovely updates to share soon.</p>
      </div>
    `;
  }

  return `
    <div class="two-column">
      ${state.announcements.map(item => `
        <article class="card announcement-card reveal">
          <div class="announcement-icon">💌</div>

          <div>
            <h3>${escapeHTML(item.title || 'A Little Announcement')}</h3>
            <p>${escapeHTML(item.body || '')}</p>
            <p class="announcement-date">
              ${escapeHTML(formatDate(item.published_at))}
            </p>
          </div>
        </article>
      `).join('')}
    </div>
  `;
}

/* =========================================
   HOMEPAGE
========================================= */

function renderHomepage() {
     const profile = state.authorProfile || {};

  const authorName = escapeHTML(profile.display_name || 'The Author');
  const authorTagline = escapeHTML(profile.tagline || '');
  const authorIntro = escapeHTML(
    profile.homepage_intro ||
    profile.biography ||
    'Welcome to my little corner of stories and words.'
  );
  const authorPhoto = safeImage(profile.profile_photo_url);
  const authorEmail = escapeHTML(profile.contact_email || '');
  const featured = state.works.filter(work => work.featured);
  const latest = state.works.slice(0, 4);
  const featuredWorks = featured.length
    ? featured.slice(0, 4)
    : latest.slice(0, 4);

  app.innerHTML = `
    <div class="page-content">

      <!-- NAVIGATION -->

      <header class="site-header">
        <div class="container navbar">

          <a href="/author/" class="brand">
            <span class="brand-name">PAIN MANUNULAT</span>
            <span class="brand-tagline">REWRITE THE UNWANTED.</span>
          </a>

          <button
            class="menu-toggle"
            id="menuToggle"
            aria-label="Toggle navigation"
            aria-expanded="false"
          >
            ☰
          </button>

          <nav>
            <ul class="nav-links" id="navLinks">
              <li><a href="/author/" class="active">Home</a></li>
              <li><a href="/author/library/">Library</a></li>
              <li><a href="#featured">Featured</a></li>
              <li><a href="#announcements">Updates</a></li>
              <li><a href="#about">About</a></li>
            </ul>
          </nav>

          <div class="nav-actions">
            <a href="/author/library/" class="btn btn-primary">
              Read Stories ♡
            </a>
          </div>

        </div>
      </header>

      <main>

        <!-- HERO -->

        <section class="hero" id="home">

          <span class="hero-decoration flower one">✿</span>
          <span class="hero-decoration bow two">୨୧</span>
          <span class="hero-decoration flower three">❀</span>
          <span class="hero-decoration bow four">🎀</span>

          <div class="container">
            <div class="hero-content">

              <span class="hero-label">
                ♡ A little corner of the literary world ♡
              </span>

              <h1>
                Where feelings<br>
                become <em>stories.</em>
              </h1>

              <div class="flower-divider">✿</div>

              <p class="hero-description">
                A little space for stories, poetry, and feelings.
                For the words we couldn't say, the memories we keep,
                and the stories waiting to be written.
              </p>

              <div class="hero-buttons">
                <a href="/author/library/" class="btn btn-primary">
                  Explore the Library ♡
                </a>

                <a href="#about" class="btn btn-outline">
                  Discover Our Story
                </a>
              </div>

            </div>
          </div>
        </section>

        <!-- FEATURED STORIES -->

        <section class="section featured-section" id="featured">
          <div class="container">

            <div class="section-heading reveal">
              <span class="eyebrow">♡ Handpicked with love ♡</span>
              <h2>Featured Stories</h2>
              <p>
                Little worlds, beautiful words, and stories
                worth keeping close to your heart.
              </p>
            </div>

            ${renderStoryCollection(featuredWorks)}

            <div class="text-center mt-30">
              <a href="/author/library/" class="btn btn-outline">
                Discover More Stories →
              </a>
            </div>

          </div>
        </section>

        <!-- LATEST STORIES -->

        <section class="section" id="latest">
          <div class="container">

            <div class="section-heading reveal">
              <span class="eyebrow">♡ Fresh from the pages ♡</span>
              <h2>Recently Published</h2>
              <p>
                The newest additions to our little collection.
              </p>
            </div>

            ${renderStoryCollection(latest)}

            <div class="text-center mt-30">
              <a href="/author/library/" class="btn btn-primary">
                Visit the Library ♡
              </a>
            </div>

          </div>
        </section>

                <!-- MEET THE AUTHOR -->

        <section class="section" id="about">
          <div class="container">

            <div class="featured-banner reveal">
              <span class="featured-decoration">🎀</span>

              <span class="eyebrow">♡ MEET THE AUTHOR ♡</span>

              ${
                state.authorProfile?.profile_photo_url &&
                safeImage(state.authorProfile.profile_photo_url)
                  ? `
                    <div style="margin: 25px auto;">
                      <img
                        src="${escapeHTML(safeImage(state.authorProfile.profile_photo_url))}"
                        alt="${escapeHTML(state.authorProfile.display_name || 'Author')}"
                        loading="lazy"
                        style="width:160px;height:160px;object-fit:cover;border-radius:50%;border:5px solid white;"
                      >
                    </div>
                  `
                  : ''
              }

              <h2>
                ${escapeHTML(state.authorProfile?.display_name || 'PAIN MANUNULAT')}
              </h2>

              ${
                state.authorProfile?.tagline
                  ? `<p><em>${escapeHTML(state.authorProfile.tagline)}</em></p>`
                  : ''
              }

              <p>
                ${escapeHTML(
                  state.authorProfile?.homepage_intro ||
                  state.authorProfile?.biography ||
                  'A home for written expression, stories, poetry, and emotions.'
                )}
              </p>

              ${
                state.authorProfile?.contact_email
                  ? `<p>Contact: ${escapeHTML(state.authorProfile.contact_email)}</p>`
                  : ''
              }

              ${
  [
    {
      name: 'Facebook',
      url: state.authorProfile?.facebook_url,
      svg: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.4-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.5v3h2.7v8h3.3z"/></svg>'
    },
    {
      name: 'Instagram',
      url: state.authorProfile?.instagram_url,
      svg: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>'
    },
    {
      name: 'TikTok',
      url: state.authorProfile?.tiktok_url,
      svg: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M19.6 8.2a7.1 7.1 0 0 1-4.2-1.4v7.1a5.8 5.8 0 1 1-5-5.7v3.1a2.8 2.8 0 1 0 2 2.7V2h3a4.2 4.2 0 0 0 4.2 4.2v2z"/></svg>'
    },
    {
      name: 'Website',
      url: state.authorProfile?.other_social_url,
      svg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
    }
  ]
    .filter(item => item.url)
    .map(item => `
      <a class="author-social-link"
         href="${escapeHTML(item.url)}"
         target="_blank"
         rel="noopener noreferrer"
         aria-label="${item.name}"
         title="${item.name}">
        ${item.svg}
      </a>
    `)
    .join('')
    ? `<div class="author-social-links">
        ${
          [
            { name: 'Facebook', url: state.authorProfile?.facebook_url, svg: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.4-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.5v3h2.7v8h3.3z"/></svg>' },
            { name: 'Instagram', url: state.authorProfile?.instagram_url, svg: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg>' },
            { name: 'TikTok', url: state.authorProfile?.tiktok_url, svg: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M19.6 8.2a7.1 7.1 0 0 1-4.2-1.4v7.1a5.8 5.8 0 1 1-5-5.7v3.1a2.8 2.8 0 1 0 2 2.7V2h3a4.2 4.2 0 0 0 4.2 4.2v2z"/></svg>' },
            { name: 'Website', url: state.authorProfile?.other_social_url, svg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>' }
          ].filter(item => item.url).map(item => `
            <a class="author-social-link" href="${escapeHTML(item.url)}"
               target="_blank" rel="noopener noreferrer"
               aria-label="${item.name}" title="${item.name}">
              ${item.svg}
            </a>
          `).join('')
        }
      </div>`
    : ''
              }
              
              <p class="script">
                Rewrite the Unwanted.
              </p>

            </div>

          </div>
        </section>

        <!-- ANNOUNCEMENTS -->

        <section class="section" id="announcements">
          <div class="container">

            <div class="section-heading reveal">
              <span class="eyebrow">♡ Little notes from us ♡</span>
              <h2>Letters & Updates</h2>
              <p>
                Announcements, news, and little things
                happening in our reading room.
              </p>
            </div>

            ${renderAnnouncements()}

          </div>
        </section>

      </main>

      <!-- FOOTER -->

      <footer class="site-footer">
        <div class="container">

          <div class="footer-content">

            <div class="footer-brand">PAIN MANUNULAT</div>

            <p class="footer-tagline">
              Rewrite the Unwanted.
            </p>

            <div class="flower-divider">♡ ✿ ♡</div>

            <div class="footer-links">
              <a href="/author/">Home</a>
              <a href="/author/library/">Library</a>
              <a href="#featured">Featured</a>
              <a href="#about">About</a>
            </div>

          </div>

          <div class="footer-bottom">
            © ${new Date().getFullYear()} PAIN MANUNULAT.
            Made with ♡ for every story.
          </div>

        </div>
      </footer>

    </div>
  `;

  initializeInteractions();
}

/* =========================================
   MOBILE NAVIGATION
========================================= */

function initializeNavigation() {
  const toggle = document.getElementById('menuToggle');
  const links = document.getElementById('navLinks');

  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');

    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.textContent = isOpen ? '✕' : '☰';
  });

  links.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.textContent = '☰';
    });
  });
}

/* =========================================
   SCROLL REVEAL
========================================= */

function initializeReveal() {
  const elements = document.querySelectorAll('.reveal');

  if (!('IntersectionObserver' in window)) {
    elements.forEach(element => element.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  elements.forEach(element => observer.observe(element));
}

/* =========================================
   BUTTERFLIES
========================================= */

function createButterflies() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const positions = [
    { left: '8%', top: '28%' },
    { left: '88%', top: '55%' },
    { left: '72%', top: '15%' }
  ];

  positions.forEach((position, index) => {
    const butterfly = document.createElement('span');

    butterfly.className = 'floating-butterfly';
    butterfly.textContent = '🦋';
    butterfly.style.left = position.left;
    butterfly.style.top = position.top;
    butterfly.style.animationDelay = `${index * 2}s`;

    document.body.appendChild(butterfly);
  });
}

/* =========================================
   CHERRY BLOSSOM PETALS
========================================= */

function createPetals() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  let petalTimer;

  function addPetal() {
    const petal = document.createElement('span');

    petal.className = 'petal';
    petal.textContent = ['🌸', '✿', '❀'][Math.floor(Math.random() * 3)];

    petal.style.left = `${Math.random() * 100}%`;
    petal.style.fontSize = `${10 + Math.random() * 12}px`;
    petal.style.animationDuration = `${7 + Math.random() * 6}s`;

    document.body.appendChild(petal);

    setTimeout(() => petal.remove(), 14000);
  }

  petalTimer = setInterval(addPetal, 1100);

  window.addEventListener('pagehide', () => {
    clearInterval(petalTimer);
  }, { once: true });
}

/* =========================================
   INTERACTIONS
========================================= */

function initializeInteractions() {
  initializeNavigation();
  initializeReveal();
  createButterflies();
  createPetals();
}

/* =========================================
   APPLICATION STARTUP
========================================= */

async function startApp() {
  if (!app) {
    throw new Error('Application root element was not found.');
  }

  await loadContent();
  renderHomepage();
}

startApp().catch(error => {
  console.error('Application startup error:', error);

  app.innerHTML = `
    <main class="initial-loader">
      <span>🌸</span>
      <h2>Something went wrong.</h2>
      <p>Please refresh the page or try again later.</p>
    </main>
  `;
});
