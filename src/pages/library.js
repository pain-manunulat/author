
export async function renderLibrary(app, supabase) {
  app.innerHTML = `
    <div class="library-page">
      <header class="site-header">
        <a href="/" class="site-logo">PAIN MANUNULAT</a>
        <nav>
          <a href="/">Home</a>
          <a href="/library">Library</a>
          <a href="/about">About</a>
        </nav>
      </header>

      <section class="library-hero">
        <p class="eyebrow">A WORLD OF WORDS</p>
        <h1>Find Your Next <span>Favorite Story.</span></h1>
        <p>Discover stories written with emotion, imagination, and heart.</p>
      </section>

      <main class="library-content">
        <div class="library-heading">
          <div>
            <p class="eyebrow">THE COLLECTION</p>
            <h2>Explore the Library</h2>
          </div>
          <p id="story-count">Loading stories...</p>
        </div>

        <div class="library-filters">
          <input
            id="story-search"
            type="search"
            placeholder="Search stories by title..."
          >

          <select id="category-filter">
            <option value="all">All Categories</option>
          </select>

          <select id="language-filter">
            <option value="all">All Languages</option>
            <option value="English">English</option>
            <option value="Filipino">Filipino</option>
          </select>
        </div>

        <div id="library-grid" class="library-grid">
          <p>Loading stories...</p>
        </div>
      </main>

      <footer class="site-footer">
        <h2>PAIN MANUNULAT</h2>
        <p>Rewrite the Unwanted.</p>
        <p>© ${new Date().getFullYear()} PAIN MANUNULAT. All rights reserved.</p>
      </footer>
    </div>
  `;

  const grid = document.getElementById('library-grid');
  const searchInput = document.getElementById('story-search');
  const categoryFilter = document.getElementById('category-filter');
  const languageFilter = document.getElementById('language-filter');
  const count = document.getElementById('story-count');

  let stories = [];

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    })[character]);
  }

  function renderStories() {
    const search = searchInput.value.trim().toLowerCase();
    const category = categoryFilter.value;
    const language = languageFilter.value;

    const filtered = stories.filter(story => {
      const matchesSearch = story.title.toLowerCase().includes(search);
      const matchesCategory =
        category === 'all' || story.category === category;
      const matchesLanguage =
        language === 'all' || story.language === language;

      return matchesSearch && matchesCategory && matchesLanguage;
    });

    count.textContent = `${filtered.length} ${
      filtered.length === 1 ? 'story' : 'stories'
    } found`;

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="library-empty">
          <h3>No stories found.</h3>
          <p>Try another title or change your filters.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(story => `
      <article class="story-card">
        <a href="/story?slug=${encodeURIComponent(story.slug)}"
           class="story-cover-link">
          <div class="story-cover">
            ${
              story.cover_url
                ? `<img src="${escapeHTML(story.cover_url)}"
                     alt="${escapeHTML(story.title)} cover">`
                : '<div class="cover-placeholder">PAIN MANUNULAT</div>'
            }
          </div>
        </a>

        <div class="story-card-info">
          <p class="story-category">${escapeHTML(story.category)}</p>
          <h3>
            <a href="/story?slug=${encodeURIComponent(story.slug)}">
              ${escapeHTML(story.title)}
            </a>
          </h3>
          <p class="story-synopsis">
            ${escapeHTML(story.synopsis || 'Discover this story.')}
          </p>
          <div class="story-meta">
            <span>${escapeHTML(story.language)}</span>
            <span>Read Story →</span>
          </div>
        </div>
      </article>
    `).join('');
  }

  async function loadStories() {
    const { data, error } = await supabase
      .from('works')
      .select('id, title, slug, synopsis, category, language, cover_url')
      .eq('status', 'published')
      .order('published_at', { ascending: false });

    if (error) {
      grid.textContent = 'Could not load stories. Please try again later.';
      count.textContent = 'Unable to load stories';
      console.error(error);
      return;
    }

    stories = data || [];

    const categories = [...new Set(
      stories.map(story => story.category).filter(Boolean)
    )].sort();

    categories.forEach(category => {
      const option = document.createElement('option');
      option.value = category;
      option.textContent = category;
      categoryFilter.appendChild(option);
    });

    renderStories();
  }

  searchInput.addEventListener('input', renderStories);
  categoryFilter.addEventListener('change', renderStories);
  languageFilter.addEventListener('change', renderStories);

  await loadStories();
              }
