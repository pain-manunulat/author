
export async function renderLibrary(app, supabase) {
  app.innerHTML = `
    <main class="public-page">
      <header class="public-header">
        <a href="/" class="brand">
          <span class="brand-icon">P.</span>
          <span>PAIN <strong>MANUNULAT</strong></span>
        </a>
        <a href="/">Home</a>
      </header>

      <section class="public-container">
        <span class="eyebrow">THE READING ROOM</span>
        <h1 class="public-title">Explore the Library.</h1>
        <p class="public-subtitle">
          Find a story that speaks to you.
          Every page has something waiting to be discovered.
        </p>

        <input
          id="library-search"
          class="public-search"
          type="search"
          placeholder="Search stories by title or description..."
          aria-label="Search stories"
        >

        <div class="public-filters">
          <select id="category-filter" aria-label="Filter by category">
            <option value="">All categories</option>
          </select>

          <select id="language-filter" aria-label="Filter by language">
            <option value="">All languages</option>
          </select>
        </div>

        <section id="featured-section" style="margin-bottom:45px">
          <span class="eyebrow">HANDPICKED FOR YOU</span>
          <h2 class="public-title" style="font-size:30px">
            Featured stories
          </h2>
          <div id="featured-stories" class="public-grid">
            <p>Loading featured stories...</p>
          </div>
        </section>

        <div class="section-heading">
          <h2 class="public-title" style="font-size:30px">
            All stories
          </h2>
          <span id="story-count" class="public-subtitle"></span>
        </div>

        <div id="library-results" class="public-grid">
          <p>Loading stories...</p>
        </div>
      </section>
    </main>
  `;

  const searchInput = document.querySelector('#library-search');
  const categoryFilter = document.querySelector('#category-filter');
  const languageFilter = document.querySelector('#language-filter');
  const featuredContainer = document.querySelector('#featured-stories');
  const resultsContainer = document.querySelector('#library-results');
  const countContainer = document.querySelector('#story-count');

  const escapeHTML = (value = '') =>
    String(value).replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    })[char]);

  const { data: works, error } = await supabase
    .from('works')
    .select('id, title, slug, synopsis, category, language, cover_url, featured, published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false });

  if (error) {
    console.error(error);
    featuredContainer.textContent = 'Unable to load featured stories.';
    resultsContainer.textContent = 'Unable to load the library.';
    return;
  }

  const stories = works || [];

  if (!stories.length) {
    document.querySelector('#featured-section').style.display = 'none';
    resultsContainer.innerHTML = `
      <div class="empty-library">
        <span class="empty-icon">✿</span>
        <h3>No stories published yet.</h3>
        <p>Check back soon for something wonderful to read.</p>
      </div>
    `;
    countContainer.textContent = '0 stories';
    return;
  }

  const categories = [...new Set(
    stories.map(work => work.category).filter(Boolean)
  )].sort();

  const languages = [...new Set(
    stories.map(work => work.language).filter(Boolean)
  )].sort();

  categories.forEach(category => {
    const option = document.createElement('option');
    option.value = category;
    option.textContent = category;
    categoryFilter.appendChild(option);
  });

  languages.forEach(language => {
    const option = document.createElement('option');
    option.value = language;
    option.textContent = language;
    languageFilter.appendChild(option);
  });

  function storyCard(work) {
    return `
      <article class="public-card">
        ${
          work.cover_url
            ? `<img src="${escapeHTML(work.cover_url)}"
                alt="${escapeHTML(work.title)} cover"
                loading="lazy">`
            : `<div style="height:220px;background:#f8eaf1;display:grid;place-items:center;color:#bd83a2;font-size:45px">✿</div>`
        }

        <div class="public-card-content">
          <span class="eyebrow">
            ${escapeHTML(work.category || 'Other')}
          </span>

          <h3>${escapeHTML(work.title)}</h3>

          <p>${escapeHTML(work.synopsis || 'A story waiting to be discovered.')}</p>

          <small style="color:#a48b9a">
            ${escapeHTML(work.language || 'English')}
          </small>

          <a href="/story?slug=${encodeURIComponent(work.slug)}">
            Read story ↗
          </a>
        </div>
      </article>
    `;
  }

  const featured = stories.filter(work => work.featured);

  if (featured.length) {
    featuredContainer.innerHTML = featured
      .slice(0, 3)
      .map(storyCard)
      .join('');
  } else {
    document.querySelector('#featured-section').style.display = 'none';
  }

  function renderResults() {
    const query = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;
    const language = languageFilter.value;

    const filtered = stories.filter(work => {
  const matchesSearch =
    work.title.toLowerCase().includes(query) ||
    (work.synopsis || '').toLowerCase().includes(query);
  work.title.toLowerCase().includes(query) ||
  (work.synopsis || '').toLowerCase().includes(query);

      const matchesCategory =
        !category || work.category === category;

      const matchesLanguage =
        !language || work.language === language;

      return matchesSearch && matchesCategory && matchesLanguage;
    });

    countContainer.textContent =
      `${filtered.length} ${filtered.length === 1 ? 'story' : 'stories'}`;

    if (!filtered.length) {
      resultsContainer.innerHTML = `
        <div class="empty-library">
          <span class="empty-icon">♡</span>
          <h3>No matching stories found.</h3>
          <p>Try another search or change your filters.</p>
        </div>
      `;
      return;
    }

    resultsContainer.innerHTML = filtered.map(storyCard).join('');
  }

  searchInput.addEventListener('input', renderResults);
  categoryFilter.addEventListener('change', renderResults);
  languageFilter.addEventListener('change', renderResults);

  renderResults();
      }
