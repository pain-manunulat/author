
import { supabase } from '../src/config/supabase.js';

/* =========================================
   PAIN MANUNULAT — LIBRARY
========================================= */

const app = document.getElementById('app');

let allWorks = [];
let activeCategory = 'All';
let searchQuery = '';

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
   LOAD STORIES
========================================= */

async function loadWorks() {
  const { data, error } = await supabase
    .from('works')
    .select('id, title, slug, synopsis, category, language, cover_url, published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false });

  if (error) {
    console.error('Library loading error:', error);
    throw error;
  }

  allWorks = data || [];
}

/* =========================================
   GET CATEGORIES
========================================= */

function getCategories() {
  const categories = [
    ...new Set(
      allWorks
        .map(work => work.category)
        .filter(Boolean)
    )
  ];

  return ['All', ...categories.sort()];
}

/* =========================================
   STORY CARD
========================================= */

function createStoryCard(work) {
  const title = escapeHTML(work.title || 'Untitled Story');
  const category = escapeHTML(work.category || 'Literature');
  const synopsis = escapeHTML(
    work.synopsis || 'A story waiting to be discovered.'
  );

  const slug = encodeURIComponent(work.slug || '');
  const cover = safeImage(work.cover_url);

  return `
    <article class="card story-card library-story-card">

      <a href="/author/reader/?story=${slug}" class="story-link">

        <div class="story-cover">
          ${
            cover
              ? `<img
                  src="${escapeHTML(cover)}"
                  alt="${title}"
                  loading="lazy"
                >`
              : `<div class="story-placeholder">🌸</div>`
          }
        </div>

        <div class="story-info">

          <span class="story-category">
            ${category}
          </span>

          <h3 class="story-title">
            ${title}
          </h3>

          <p class="story-description">
            ${synopsis}
          </p>

          <p class="library-date">
            ${escapeHTML(formatDate(work.published_at))}
          </p>

          <span class="library-read-link">
            Read story ♡ →
          </span>

        </div>

      </a>

    </article>
  `;
}

/* =========================================
   FILTER STORIES
========================================= */

function getFilteredWorks() {
  return allWorks.filter(work => {
    const matchesCategory =
      activeCategory === 'All' ||
      work.category === activeCategory;

    const query = searchQuery.toLowerCase();

    const matchesSearch =
      !query ||
      (work.title || '').toLowerCase().includes(query) ||
      (work.synopsis || '').toLowerCase().includes(query) ||
      (work.category || '').toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });
}

/* =========================================
   RENDER STORY GRID
========================================= */

function renderStoryGrid() {
  const grid = document.getElementById('libraryGrid');
  const count = document.getElementById('libraryCount');

  if (!grid || !count) return;

  const filtered = getFilteredWorks();

  count.textContent =
    `${filtered.length} ${filtered.length === 1 ? 'story' : 'stories'} found`;

  if (!filtered.length) {
    grid.innerHTML = `
      <div class="empty-state library-empty">
        <div class="empty-state-icon">🎀</div>
        <h3>No stories found</h3>
        <p>
          Try another search or category.
          Something lovely might be waiting!
        </p>
      </div>
    `;

    return;
  }

  grid.innerHTML = filtered.map(createStoryCard).join('');
}

/* =========================================
   CATEGORY FILTERS
========================================= */

function renderCategories() {
  const container = document.getElementById('categoryFilters');

  if (!container) return;

  container.innerHTML = getCategories().map(category => `
    <button
      class="category-chip ${activeCategory === category ? 'active' : ''}"
      data-category="${escapeHTML(category)}"
      type="button"
    >
      ${category === 'All' ? '♡ All Stories' : escapeHTML(category)}
    </button>
  `).join('');

  container.querySelectorAll('.category-chip').forEach(button => {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.category;

      renderCategories();
      renderStoryGrid();
    });
  });
}

/* =========================================
   PAGE
========================================= */

function renderLibrary() {
  app.innerHTML = `
    <div class="page-content">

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
              <li><a href="/author/">Home</a></li>
              <li><a href="/author/library/" class="active">Library</a></li>
              <li><a href="/author/#featured">Featured</a></li>
              <li><a href="/author/#announcements">Updates</a></li>
              <li><a href="/author/#about">About</a></li>
            </ul>
          </nav>

          <div class="nav-actions">
            <a href="/author/" class="btn btn-outline">
              Home ♡
            </a>
          </div>

        </div>
      </header>

      <main>

        <section class="library-hero">

          <span class="library-decoration decoration-one">✿</span>
          <span class="library-decoration decoration-two">୨୧</span>
          <span class="library-decoration decoration-three">♡</span>

          <div class="container library-hero-content">

            <span class="hero-label">
              ♡ A collection of words and feelings ♡
            </span>

            <h1>
              The Little <em>Library</em>
            </h1>

            <div class="flower-divider">✿</div>

            <p>
              Find a story that speaks to your heart.
              Take your time, turn the pages, and let
              yourself get lost in the words.
            </p>

          </div>

        </section>

        <section class="section library-section">

          <div class="container">

            <div class="section-heading reveal">
              <span class="eyebrow">♡ Find your next read ♡</span>
              <h2>Explore the Collection</h2>
              <p>
                Every story has a little world of its own.
              </p>
            </div>

            <div class="library-search-area">

              <div class="library-search">
                <span>⌕</span>

                <input
                  type="search"
                  id="librarySearch"
                  placeholder="Search stories, titles, or categories..."
                  aria-label="Search stories"
                >

                <button
                  type="button"
                  id="clearSearch"
                  aria-label="Clear search"
                >
                  ✕
                </button>
              </div>

              <div
                class="category-filters"
                id="categoryFilters"
              ></div>

              <p class="library-count" id="libraryCount">
                Loading stories...
              </p>

            </div>

            <div
              class="story-grid library-grid"
              id="libraryGrid"
            >
              <div class="empty-state">
                <div class="empty-state-icon">🌸</div>
                <h3>Preparing the pages...</h3>
                <p>Please wait a little.</p>
              </div>
            </div>

          </div>

        </section>

      </main>

      <footer class="site-footer">

        <div class="container">

          <div class="footer-content">

            <div class="footer-brand">
              PAIN MANUNULAT
            </div>

            <p class="footer-tagline">
              Rewrite the Unwanted.
            </p>

            <div class="flower-divider">♡ ✿ ♡</div>

            <div class="footer-links">
              <a href="/author/">Home</a>
              <a href="/author/library/">Library</a>
              <a href="/author/#about">About</a>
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
  renderCategories();
  renderStoryGrid();
}

/* =========================================
   INTERACTIONS
========================================= */

function initializeInteractions() {
  const toggle = document.getElementById('menuToggle');
  const links = document.getElementById('navLinks');

  toggle?.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');

    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.textContent = isOpen ? '✕' : '☰';
  });

  links?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      links.classList.remove('open');
      toggle?.setAttribute('aria-expanded', 'false');

      if (toggle) toggle.textContent = '☰';
    });
  });

  const search = document.getElementById('librarySearch');
  const clear = document.getElementById('clearSearch');

  search?.addEventListener('input', event => {
    searchQuery = event.target.value.trim();
    renderStoryGrid();
  });

  clear?.addEventListener('click', () => {
    searchQuery = '';

    if (search) {
      search.value = '';
      search.focus();
    }

    renderStoryGrid();
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(element => {
      observer.observe(element);
    });
  } else {
    document.querySelectorAll('.reveal').forEach(element => {
      element.classList.add('visible');
    });
  }

  createButterflies();
  createPetals();
}

/* =========================================
   DECORATIONS
========================================= */

function createButterflies() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  [
    { left: '7%', top: '35%' },
    { left: '89%', top: '48%' },
    { left: '76%', top: '18%' }
  ].forEach((position, index) => {
    const butterfly = document.createElement('span');

    butterfly.className = 'floating-butterfly';
    butterfly.textContent = '🦋';
    butterfly.style.left = position.left;
    butterfly.style.top = position.top;
    butterfly.style.animationDelay = `${index * 2}s`;

    document.body.appendChild(butterfly);
  });
}

function createPetals() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const timer = setInterval(() => {
    const petal = document.createElement('span');

    petal.className = 'petal';
    petal.textContent = ['🌸', '✿', '❀'][
      Math.floor(Math.random() * 3)
    ];

    petal.style.left = `${Math.random() * 100}%`;
    petal.style.fontSize = `${10 + Math.random() * 12}px`;
    petal.style.animationDuration = `${7 + Math.random() * 6}s`;

    document.body.appendChild(petal);

    setTimeout(() => petal.remove(), 14000);
  }, 1200);

  window.addEventListener('pagehide', () => {
    clearInterval(timer);
  }, { once: true });
}

/* =========================================
   LIBRARY STYLES
========================================= */

const libraryStyles = document.createElement('style');

libraryStyles.textContent = `
  .library-hero {
    position: relative;
    overflow: hidden;
    padding: 100px 0 90px;
    text-align: center;
    background:
      radial-gradient(ellipse at 15% 15%, #ffd7e8 0, transparent 35%),
      radial-gradient(ellipse at 85% 80%, #f7d5eb 0, transparent 38%),
      linear-gradient(135deg, #fff0f6, #ffe1ed);
  }

  .library-hero-content {
    position: relative;
    z-index: 2;
  }

  .library-hero h1 {
    margin-top: 20px;
    font-family: var(--serif);
    font-size: clamp(42px, 8vw, 70px);
    font-weight: 500;
    color: var(--deep-rose);
  }

  .library-hero h1 em {
    color: var(--bubblegum);
  }

  .library-hero p {
    max-width: 510px;
    margin: 20px auto 0;
    font-size: 14px;
    line-height: 2;
    color: var(--mauve);
  }

  .library-decoration {
    position: absolute;
    color: rgba(233, 121, 167, .4);
    pointer-events: none;
    animation: slowFloat 6s ease-in-out infinite;
  }

  .decoration-one {
    left: 9%;
    top: 20%;
    font-size: 75px;
  }

  .decoration-two {
    right: 12%;
    top: 18%;
    font-size: 65px;
  }

  .decoration-three {
    right: 17%;
    bottom: 12%;
    font-size: 45px;
  }

  .library-section {
    background: var(--baby-pink);
  }

  .library-search-area {
    max-width: 850px;
    margin: 0 auto 38px;
  }

  .library-search {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 17px;
    min-height: 54px;
    background: var(--white);
    border: 1px solid var(--light-rose);
    border-radius: 50px;
    box-shadow: var(--shadow);
  }

  .library-search > span {
    color: var(--bubblegum);
    font-size: 25px;
  }

  .library-search input {
    width: 100%;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--text);
    font-size: 13px;
  }

  .library-search input::placeholder {
    color: var(--muted);
  }

  #clearSearch {
    border: 0;
    background: transparent;
    color: var(--bubblegum);
    padding: 8px;
  }

  .category-filters {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 10px;
    margin-top: 23px;
  }

  .category-chip {
    padding: 9px 17px;
    border: 1px solid var(--light-rose);
    border-radius: 50px;
    background: var(--soft-pink);
    color: var(--mauve);
    font-size: 11px;
    font-weight: 600;
    transition: all .25s ease;
  }

  .category-chip:hover,
  .category-chip.active {
    background: var(--bubblegum);
    border-color: var(--bubblegum);
    color: white;
    transform: translateY(-2px);
  }

  .library-count {
    margin-top: 20px;
    text-align: center;
    color: var(--muted);
    font-size: 12px;
  }

  .library-grid {
    min-height: 180px;
  }

  .library-empty {
    grid-column: 1 / -1;
  }

  .story-placeholder {
    height: 100%;
    min-height: 200px;
    display: grid;
    place-items: center;
    font-size: 65px;
    background: linear-gradient(135deg, #ffe1ed, #f9c5da);
  }

  .library-date {
    margin-top: 12px;
    color: var(--muted);
    font-size: 10px;
  }

  .library-read-link {
    display: inline-block;
    margin-top: 13px;
    color: var(--bubblegum);
    font-size: 12px;
    font-weight: 700;
  }

  @media (max-width: 650px) {
    .library-hero {
      padding: 75px 0 65px;
    }

    .library-decoration {
      opacity: .55;
      font-size: 42px;
    }

    .library-search {
      min-height: 49px;
    }

    .category-filters {
      gap: 7px;
    }

    .category-chip {
      padding: 8px 13px;
    }
  }
`;

document.head.appendChild(libraryStyles);

/* =========================================
   STARTUP
========================================= */

async function startLibrary() {
  try {
    await loadWorks();
    renderLibrary();
  } catch (error) {
    console.error('Library startup error:', error);

    app.innerHTML = `
      <main class="initial-loader">
        <span>🌸</span>
        <h2>Our library is taking a little break.</h2>
        <p>Please refresh the page and try again.</p>
        <a href="/author/" class="btn btn-primary">Return Home</a>
      </main>
    `;
  }
}

startLibrary();
    
