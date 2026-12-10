
export async function renderStory(app, supabase) {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    })[character]);
  }

  if (!slug) {
    app.innerHTML = `
      <main class="library-empty">
        <h2>Story not found.</h2>
        <a href="/library">Return to Library</a>
      </main>
    `;
    return;
  }

  app.innerHTML = `
    <div class="story-details-page">
      <header class="site-header">
        <a href="/" class="site-logo">PAIN MANUNULAT</a>
        <nav>
          <a href="/">Home</a>
          <a href="/library">Library</a>
          <a href="/about">About</a>
        </nav>
      </header>

      <main class="story-details-content">
        <a href="/library" class="back-link">← Back to Library</a>

        <div id="story-information">
          <p>Loading story...</p>
        </div>

        <section class="chapter-section" id="chapters">
          <p class="eyebrow">THE READING JOURNEY</p>
          <h2>Chapters</h2>
          <div id="chapter-list">Loading chapters...</div>
        </section>

        <section class="reader-reviews-section">
          <p class="eyebrow">FROM OUR READERS</p>
          <h2>Reader Reviews</h2>
          <div id="review-list">Loading reviews...</div>
        </section>
      </main>

      <footer class="site-footer">
        <h2>PAIN MANUNULAT</h2>
        <p>Rewrite the Unwanted.</p>
        <p>© ${new Date().getFullYear()} PAIN MANUNULAT. All rights reserved.</p>
      </footer>
    </div>
  `;

  const information = document.getElementById('story-information');
  const chapterList = document.getElementById('chapter-list');
  const reviewList = document.getElementById('review-list');

  const { data: story, error } = await supabase
    .from('works')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle();

  if (error || !story) {
    information.innerHTML = `
      <div class="library-empty">
        <h2>Story not found.</h2>
        <p>This story may have been removed or is not currently available.</p>
        <a href="/library">Explore the Library</a>
      </div>
    `;

    chapterList.innerHTML = '';
    reviewList.innerHTML = '';
    return;
  }

  const { data: profile } = await supabase
    .from('author_profile')
    .select('display_name')
    .eq('id', 1)
    .maybeSingle();

  information.innerHTML = `
    <section class="story-detail-hero">
      <div class="story-detail-cover">
        ${
          story.cover_url
            ? `<img src="${escapeHTML(story.cover_url)}"
                alt="${escapeHTML(story.title)} cover">`
            : '<div class="cover-placeholder">PAIN MANUNULAT</div>'
        }
      </div>

      <div class="story-detail-info">
        <p class="eyebrow">${escapeHTML(story.category)}</p>
        <h1>${escapeHTML(story.title)}</h1>

        <p class="story-author">
          By ${escapeHTML(profile?.display_name || 'PAIN MANUNULAT')}
        </p>

        <div class="story-meta">
          <span>${escapeHTML(story.language)}</span>
          <span>${escapeHTML(story.category)}</span>
        </div>

        <div id="story-rating">Loading rating...</div>

        <h2>About This Story</h2>
        <p class="story-full-synopsis">
          ${escapeHTML(story.synopsis || 'No synopsis available yet.')}
        </p>

        <a href="#chapters" class="primary-read-button">
          Explore Chapters ↓
        </a>
      </div>
    </section>
  `;

  const { data: chapters, error: chapterError } = await supabase
    .from('chapters')
    .select('id, title, chapter_number')
    .eq('work_id', story.id)
    .eq('status', 'published')
    .order('chapter_number', { ascending: true });

  if (chapterError) {
    chapterList.textContent = 'Could not load chapters.';
  } else if (!chapters?.length) {
    chapterList.innerHTML = `
      <p>No published chapters yet. Please check back soon.</p>
    `;
  } else {
    chapterList.innerHTML = chapters.map(chapter => `
      <a class="chapter-list-item"
         href="/read?work=${encodeURIComponent(story.id)}&chapter=${encodeURIComponent(chapter.id)}">
        <span>Chapter ${escapeHTML(chapter.chapter_number)}</span>
        <strong>${escapeHTML(chapter.title)}</strong>
        <span>Read →</span>
      </a>
    `).join('');
  }

  const { data: reviews, error: reviewError } = await supabase
    .from('reader_feedback')
    .select('display_name, rating, comment, created_at')
    .eq('work_id', story.id)
    .eq('status', 'approved')
    .order('created_at', { ascending: false });

  const ratingElement = document.getElementById('story-rating');

  if (reviewError) {
    ratingElement.textContent = 'Ratings unavailable.';
    reviewList.textContent = 'Could not load reader reviews.';
    return;
  }

  if (!reviews?.length) {
    ratingElement.textContent = 'No ratings yet';
    reviewList.innerHTML = `
      <p>No approved reviews yet. Check back soon!</p>
    `;
    return;
  }

  const validRatings = reviews
    .map(review => Number(review.rating))
    .filter(rating => Number.isInteger(rating) && rating >= 1 && rating <= 5);

  if (validRatings.length) {
    const average = validRatings.reduce(
      (total, rating) => total + rating, 0
    ) / validRatings.length;

    ratingElement.innerHTML = `
      <strong>★ ${average.toFixed(1)} / 5</strong>
      <span>(${validRatings.length} ${
        validRatings.length === 1 ? 'rating' : 'ratings'
      })</span>
    `;
  } else {
    ratingElement.textContent = 'No ratings yet';
  }

  reviewList.innerHTML = reviews.map(review => {
    const rating = Math.min(5, Math.max(0, Number(review.rating) || 0));

    return `
      <article class="review-card">
        <p class="review-stars">
          ${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}
        </p>
        <h3>${escapeHTML(review.display_name)}</h3>
        <p>${escapeHTML(review.comment || 'No written comment.')}</p>
      </article>
    `;
  }).join('');
      }
