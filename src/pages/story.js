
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
          <div id="story-rating"></div>
          <div id="review-list">Loading reviews...</div>
        </section>

        <section class="reader-reviews-section" id="write-review">
          <p class="eyebrow">SHARE YOUR THOUGHTS</p>
          <h2>Write a Review</h2>
          <p>Your review will appear publicly after submission.
          Your email address will remain private.</p>

          <form id="reader-review-form">
            <label for="review-name">Display Name</label>
            <input
              id="review-name"
              name="display_name"
              type="text"
              maxlength="60"
              required
              placeholder="Enter your display name"
            >

            <label for="review-email">Email Address</label>
            <input
              id="review-email"
              name="email"
              type="email"
              maxlength="254"
              required
              placeholder="Enter your email address"
            >

            <label for="review-rating">Your Rating</label>
            <select id="review-rating" name="rating" required>
              <option value="">Choose a rating</option>
              <option value="5">★★★★★ - Excellent</option>
              <option value="4">★★★★☆ - Very Good</option>
              <option value="3">★★★☆☆ - Good</option>
              <option value="2">★★☆☆☆ - Fair</option>
              <option value="1">★☆☆☆☆ - Poor</option>
            </select>

            <label for="review-comment">Your Review</label>
            <textarea
              id="review-comment"
              name="comment"
              rows="5"
              maxlength="2000"
              required
              placeholder="Share what you think about this story..."
            ></textarea>

            <!-- Honeypot field for basic spam protection -->
            <div
              aria-hidden="true"
              style="position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden;"
            >
              <label for="review-website">Website</label>
              <input
                id="review-website"
                name="website"
                type="text"
                tabindex="-1"
                autocomplete="off"
              >
            </div>

            <button type="submit" id="review-submit-button">
              Submit Review
            </button>

            <p id="review-form-message" role="status"></p>
          </form>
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
  const ratingElement = document.getElementById('story-rating');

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

  async function loadReviews() {
    const { data: reviews, error: reviewError } = await supabase
      .from('reader_feedback')
      .select('display_name, email_masked, rating, comment, created_at')
      .eq('work_id', story.id)
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (reviewError) {
      ratingElement.textContent = 'Ratings unavailable.';
      reviewList.textContent = 'Could not load reader reviews.';
      return;
    }

    if (!reviews?.length) {
      ratingElement.textContent = 'No ratings yet';
      reviewList.innerHTML = `
        <p>No reviews yet. Be the first to share your thoughts!</p>
      `;
      return;
    }

    const validRatings = reviews
      .map(review => Number(review.rating))
      .filter(rating =>
        Number.isInteger(rating) && rating >= 1 && rating <= 5
      );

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
          ${
            review.email_masked
              ? `<p class="review-email">${escapeHTML(review.email_masked)}</p>`
              : ''
          }
          <p>${escapeHTML(review.comment || 'No written comment.')}</p>
        </article>
      `;
    }).join('');
  }

  await loadReviews();

  const reviewForm = document.getElementById('reader-review-form');
  const submitButton = document.getElementById('review-submit-button');
  const formMessage = document.getElementById('review-form-message');

  reviewForm.addEventListener('submit', async event => {
    event.preventDefault();

    if (!reviewForm.reportValidity()) return;

    const formData = new FormData(reviewForm);

    const review = {
      work_id: story.id,
      display_name: String(formData.get('display_name')).trim(),
      email: String(formData.get('email')).trim(),
      rating: Number(formData.get('rating')),
      comment: String(formData.get('comment')).trim(),
      website: String(formData.get('website') || '')
    };

    if (
      !review.display_name ||
      !review.email ||
      !review.comment ||
      !Number.isInteger(review.rating) ||
      review.rating < 1 ||
      review.rating > 5
    ) {
      formMessage.textContent = 'Please complete all fields correctly.';
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = 'Submitting...';
    formMessage.textContent = '';

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke('submit-reader-review', {
          body: review
        });

      if (functionError) {
        throw functionError;
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      if (!data?.success) {
        throw new Error('Your review could not be submitted. Please try again.');
      }

      formMessage.textContent =
        'Your review has been published successfully!';

      reviewForm.reset();

      await loadReviews();
    } catch (error) {
      console.error('Review submission error:', error);

      formMessage.textContent =
        error.message || 'Something went wrong. Please try again.';
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Submit Review';
    }
  });
      }
