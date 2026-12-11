import { supabase } from '../src/config/supabase.js';

const app = document.getElementById('app');

const params = new URLSearchParams(window.location.search);
const storySlug = params.get('story');
const chapterParam = params.get('chapter');

let story = null;
let chapters = [];
let reviews = [];
let currentChapterIndex = 0;
let fontSize = 18;
let bookmarked = false;
let bookmarkCount = 0;

function getReaderId() {
  const key = 'pain_manunulat_reader_id';

  try {
    let readerId = localStorage.getItem(key);

    if (readerId) return readerId;

    readerId = window.crypto?.randomUUID
      ? window.crypto.randomUUID()
      : `reader-${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;

    localStorage.setItem(key, readerId);
    return readerId;

  } catch (error) {
    console.error('Reader ID error:', error);
    return `reader-${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
  }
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

function renderMessage(title, message) {
  app.innerHTML = `
    <main class="reader-message">
      <div class="reader-flower">🌷</div>
      <h1>${escapeHTML(title)}</h1>
      <p>${escapeHTML(message)}</p>
      <a href="/author/library/">♡ Back to Library</a>
    </main>
  `;
}

async function loadReader() {
  if (!storySlug) {
    renderMessage(
      'Choose a story',
      'Open a story from the Library to begin reading.'
    );
    return;
  }

  app.innerHTML = `
    <main class="reader-loading">
      <div>🌷</div>
      <p>Preparing your reading room...</p>
    </main>
  `;

  try {
    const { data: storyData, error: storyError } = await supabase
      .from('works')
      .select('*')
      .eq('slug', storySlug)
      .eq('status', 'published')
      .single();

    if (storyError) throw storyError;

    story = storyData;

        const { data: reviewData, error: reviewError } = await supabase
      .from('reader_feedback')
      .select('display_name, rating, comment, created_at')
      .eq('work_id', story.id)
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (reviewError) {
      console.error('Could not load approved reviews:', reviewError);
      reviews = [];
    } else {
      reviews = reviewData || [];
    }

    const { data: chapterData, error: chapterError } = await supabase
      .from('chapters')
      .select('*')
      .eq('work_id', story.id)
      .eq('status', 'published')
      .order('chapter_number', { ascending: true });

    if (chapterError) throw chapterError;

    chapters = chapterData || [];

    if (!chapters.length) {
      renderMessage(
        story.title || 'Reading Room',
        'This story does not have any published chapters yet.'
      );
      return;
    }

    const requestedIndex = chapters.findIndex(chapter =>
      String(chapter.chapter_number) === chapterParam ||
      String(chapter.id) === chapterParam
    );

    currentChapterIndex = requestedIndex >= 0 ? requestedIndex : 0;

    renderReader();
    await loadBookmarkState();
  } catch (error) {
    console.error('Reader loading error:', error);

    renderMessage(
      'Unable to open this story',
      'Please try again later or return to the Library.'
    );
  }
}


async function loadBookmarkState() {
  const button = document.getElementById('bookmarkButton');

  try {
    const [savedResult, countResult] = await Promise.all([
      supabase.rpc('get_my_bookmarks', {
        p_reader_id: readerId
      }),
      supabase.rpc('get_story_bookmark_count', {
        p_work_id: story.id
      })
    ]);

    if (savedResult.error) throw savedResult.error;
    if (countResult.error) throw countResult.error;

    bookmarked = (savedResult.data || []).some(
      item => item.work_id === story.id
    );

    bookmarkCount = Number(countResult.data || 0);

  } catch (error) {
    console.error('Bookmark loading error:', error);
  } finally {
    const currentButton = document.getElementById('bookmarkButton');

    if (currentButton) {
      currentButton.textContent =
        `${bookmarked ? '♥ Saved' : '♡ Bookmark'} · ` +
        `${bookmarkCount} ${bookmarkCount === 1 ? 'save' : 'saves'}`;

      currentButton.disabled = false;
    }
  }
}

function renderReviews() {
  const list = document.getElementById('story-review-list');
  const ratingBox = document.getElementById('story-review-rating');

  if (!list || !ratingBox) return;

  if (!reviews.length) {
    ratingBox.innerHTML = '';
    list.innerHTML = `
      <p class="reader-no-reviews">
        No approved reviews yet. Be the first to share your thoughts!
      </p>
    `;
    return;
  }

  const average = reviews.reduce(
    (sum, review) => sum + Number(review.rating || 0),
    0
  ) / reviews.length;

  ratingBox.innerHTML = `
    <div class="reader-review-summary">
      <strong>${average.toFixed(1)} / 5</strong>
      <span>${'★'.repeat(Math.round(average))}</span>
      <small>${reviews.length} approved review${reviews.length === 1 ? '' : 's'}</small>
    </div>
  `;

  list.innerHTML = reviews.map(review => {
    const rating = Math.max(1, Math.min(5, Number(review.rating) || 0));
    const date = review.created_at
      ? new Date(review.created_at).toLocaleDateString()
      : '';

    return `
      <article class="reader-review-card">
        <div class="reader-review-card-top">
          <strong>${escapeHTML(review.display_name || 'Reader')}</strong>
          <span>${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}</span>
        </div>
        <p>${escapeHTML(review.comment || '')}</p>
        <small>${escapeHTML(date)}</small>
      </article>
    `;
  }).join('');
}

function setupReviewForm() {
  const form = document.getElementById('reader-review-form');
  const message = document.getElementById('review-submit-message');

  if (!form || !message) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const displayName = document.getElementById('reviewer-name').value.trim();
    const rating = Number(document.getElementById('reviewer-rating').value);
    const comment = document.getElementById('reviewer-comment').value.trim();

    if (!displayName || !comment || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      message.textContent = 'Please complete all fields and choose a rating.';
      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = 'Submitting...';
    message.textContent = '';

    try {
      const { error } = await supabase
        .from('reader_feedback')
        .insert({
          work_id: story.id,
          user_id: null,
          display_name: displayName,
          rating,
          comment,
          status: 'pending'
        });

      if (error) throw error;

      form.reset();
      message.textContent = 'Thank you! Your review has been sent for approval. ♡';
    } catch (error) {
      console.error('Review submission error:', error);
      message.textContent = 'Sorry, your review could not be submitted. Please try again.';
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = 'Submit Review ♡';
    }
  });
}


function renderReader() {
  const chapter = chapters[currentChapterIndex];

  // Save the reader's latest chapter on this device
  try {
    const savedProgress = JSON.parse(
      localStorage.getItem('pain_manunulat_reading_progress') || '{}'
    );

    savedProgress[story.id] = {
      work_id: story.id,
      title: story.title,
      slug: story.slug,
      chapter_number: chapter.chapter_number || currentChapterIndex + 1,
      chapter_title: chapter.title || '',
      updated_at: new Date().toISOString()
    };

    localStorage.setItem(
      'pain_manunulat_reading_progress',
      JSON.stringify(savedProgress)
    );
  } catch (error) {
    console.error('Reading progress save error:', error);
  }
  
  const progress = Math.round(
    ((currentChapterIndex + 1) / chapters.length) * 100
  );

  const content =
    chapter.content ||
    chapter.body ||
    chapter.chapter_content ||
    '';

  const paragraphs = String(content)
    .split(/\n\s*\n/)
    .map(paragraph => paragraph.trim())
    .filter(Boolean)
    .map(paragraph => `<p>${escapeHTML(paragraph).replace(/\n/g, '<br>')}</p>`)
    .join('');

  const cover = story.cover_image || story.cover_url || '';

  app.innerHTML = `
    <main class="reading-room">
      <header class="reader-topbar">
        <a href="/author/library/" class="reader-back">← Library</a>
        <span class="reader-brand">PAIN MANUNULAT</span>
        <button class="reader-bookmark" id="bookmarkButton" type="button" disabled>
  ${bookmarked ? '♥ Saved' : '♡ Bookmark'}
  · ${bookmarkCount} ${bookmarkCount === 1 ? 'save' : 'saves'}
</button>
      </header>

      <section class="reader-story-heading">
        ${cover ? `
          <img
            class="reader-cover"
            src="${escapeHTML(cover)}"
            alt="${escapeHTML(story.title)} cover"
          >
        ` : ''}

        <div>
          <span class="reader-eyebrow">YOUR READING ROOM</span>
          <h1>${escapeHTML(story.title)}</h1>
          <p>${escapeHTML(story.synopsis || story.description || '')}</p>
        </div>
      </section>

      <section class="reader-progress">
        <div class="reader-progress-label">
          <span>✿ Reading progress</span>
          <span>${progress}%</span>
        </div>
        <div class="reader-progress-track">
          <div class="reader-progress-fill" style="width:${progress}%"></div>
        </div>
        <div class="reader-progress-flower">✿</div>
      </section>

      <section class="reader-chapter">
        <div class="reader-chapter-label">
          CHAPTER ${currentChapterIndex + 1} OF ${chapters.length}
        </div>

        <h2>${escapeHTML(chapter.title || `Chapter ${currentChapterIndex + 1}`)}</h2>

        <div class="reader-controls">
          <span>Reading size</span>
          <button id="decreaseFont" type="button" aria-label="Decrease font size">A−</button>
          <button id="increaseFont" type="button" aria-label="Increase font size">A+</button>
        </div>

        <article class="reader-content" style="font-size:${fontSize}px">
          ${paragraphs || '<p>This chapter has no content yet.</p>'}
        </article>
      </section>

      <nav class="reader-chapter-navigation">
        <button
          id="previousChapter"
          type="button"
          ${currentChapterIndex === 0 ? 'disabled' : ''}
        >
          ← Previous
        </button>

        <span>${currentChapterIndex + 1} / ${chapters.length}</span>

        <button
          id="nextChapter"
          type="button"
          ${currentChapterIndex === chapters.length - 1 ? 'disabled' : ''}
        >
          Next →
        </button>
      </nav>

            <!-- READER REVIEWS -->
      <section class="reader-reviews-section" id="reader-reviews">
        <div class="reader-reviews-heading">
          <span class="reader-eyebrow">♡ WORDS FROM READERS ♡</span>
          <h2>Reader Reviews</h2>
          <p>Little thoughts shared by those who read this story.</p>
        </div>

        <div id="story-review-rating"></div>
        <div id="story-review-list">
  <p>Loading reviews...</p>
</div>

<form id="reader-review-form" class="reader-review-form">
  <h3>♡ Share Your Thoughts</h3>

  <label for="reviewer-name">Your display name</label>
  <input
    id="reviewer-name"
    type="text"
    maxlength="60"
    placeholder="Enter your name"
    required
  >

  <label for="reviewer-rating">Your rating</label>
  <select id="reviewer-rating" required>
    <option value="">Choose your rating</option>
    <option value="5">★★★★★ — Excellent</option>
    <option value="4">★★★★ — Very good</option>
    <option value="3">★★★ — Good</option>
    <option value="2">★★ — Fair</option>
    <option value="1">★ — Needs improvement</option>
  </select>

  <label for="reviewer-comment">Your review</label>
  <textarea
    id="reviewer-comment"
    maxlength="2000"
    rows="5"
    placeholder="What did you think about this story?"
    required
  ></textarea>

  <button type="submit">Submit Review ♡</button>
  <p id="review-submit-message" role="status"></p>
</form>
      </section>

      <footer class="reader-footer">
        Made with ♡ for every story that deserves to bloom.
      </footer>
    </main>
  `;

  
  document.getElementById('bookmarkButton')
    .addEventListener('click', toggleBookmark);

  document.getElementById('decreaseFont')
    .addEventListener('click', () => {
      fontSize = Math.max(14, fontSize - 2);
      renderReader();
    });

    

  document.getElementById('increaseFont')
    .addEventListener('click', () => {
      fontSize = Math.min(28, fontSize + 2);
      renderReader();
    });

  document.getElementById('previousChapter')
    .addEventListener('click', () => changeChapter(-1));

  document.getElementById('nextChapter')
    .addEventListener('click', () => changeChapter(1));

    renderReviews();
    setupReviewForm();
}

function changeChapter(direction) {
  const nextIndex = currentChapterIndex + direction;

  if (nextIndex < 0 || nextIndex >= chapters.length) return;

  currentChapterIndex = nextIndex;

  const chapter = chapters[currentChapterIndex];

  const url = new URL(window.location.href);
  url.searchParams.set('chapter', chapter.chapter_number);

  window.history.replaceState({}, '', url);

  renderReader();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}


async function toggleBookmark() {
  const button = document.getElementById('bookmarkButton');

  if (!button || !story) return;

  button.disabled = true;
  button.textContent = 'Saving...';

  try {
    const { data, error } = await supabase.rpc('set_story_bookmark', {
      p_work_id: story.id,
      p_reader_id: readerId,
      p_saved: !bookmarked
    });

    if (error) throw error;

    bookmarked = !bookmarked;
    bookmarkCount = Number(data || 0);

    button.textContent =
      `${bookmarked ? '♥ Saved' : '♡ Bookmark'} · ` +
      `${bookmarkCount} ${bookmarkCount === 1 ? 'save' : 'saves'}`;

  } catch (error) {
  console.error('Bookmark update error:', error);
  alert('Bookmark error: ' + (error.message || JSON.stringify(error)));
  button.textContent = 'Could not save. Try again.';
  }
}


loadReader();

