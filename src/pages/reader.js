
export async function renderReader(app, supabase) {
  const params = new URLSearchParams(window.location.search);
  const workId = params.get('work');
  const chapterId = params.get('chapter');

  if (!workId || !chapterId) {
    app.innerHTML = `
      <main class="library-empty">
        <h2>Chapter not found.</h2>
        <a href="/library">Return to Library</a>
      </main>
    `;
    return;
  }

  app.innerHTML = `
    <div class="reader-page" id="reader-page">
      <header class="reader-header">
        <a href="/library" class="reader-logo">PAIN MANUNULAT</a>
        <button id="reader-theme" type="button">Dark Mode</button>
      </header>

      <div class="reader-progress-track"
           role="progressbar"
           aria-label="Reading progress"
           aria-valuemin="0"
           aria-valuemax="100"
           aria-valuenow="0">
        <div id="reader-progress"></div>
      </div>

      <main class="reader-main">
        <a id="back-to-story" href="/library" class="reader-back">
          ← Back to Story
        </a>

        <div class="reader-heading">
          <p id="reader-story-title"></p>
          <h1 id="reader-chapter-title">Loading chapter...</h1>
        </div>

        <div class="reader-controls">
          <button id="font-decrease" type="button"
                  aria-label="Decrease font size">A−</button>
          <span id="font-size-label">18px</span>
          <button id="font-increase" type="button"
                  aria-label="Increase font size">A+</button>
          <button id="line-spacing" type="button">
            Line Spacing: 1.9
          </button>
        </div>

        <article id="reader-content" class="reader-text">
          Loading your reading experience...
        </article>

        <nav class="reader-navigation">
          <a id="previous-chapter" href="#">
            ← Previous Chapter
          </a>
          <a id="next-chapter" href="#">
            Next Chapter →
          </a>
        </nav>
      </main>

      <footer class="reader-footer">
        <p>PAIN MANUNULAT · Rewrite the Unwanted.</p>
      </footer>
    </div>
  `;

  const page = document.getElementById('reader-page');
  const content = document.getElementById('reader-content');
  const progress = document.getElementById('reader-progress');
  const progressTrack = document.querySelector('.reader-progress-track');

  const { data: work, error: workError } = await supabase
    .from('works')
    .select('id, title, slug')
    .eq('id', workId)
    .eq('status', 'published')
    .maybeSingle();

  if (workError || !work) {
    content.textContent = 'This story is not available.';
    return;
  }

  const { data: chapters, error: chaptersError } = await supabase
    .from('chapters')
    .select('id, title, chapter_number, content')
    .eq('work_id', workId)
    .eq('status', 'published')
    .order('chapter_number', { ascending: true });

  if (chaptersError || !chapters?.length) {
    content.textContent = 'No published chapters are available.';
    return;
  }

  const currentIndex = chapters.findIndex(
    chapter => chapter.id === chapterId
  );

  if (currentIndex === -1) {
    content.textContent = 'This chapter is not available.';
    return;
  }

  const chapter = chapters[currentIndex];

  document.title = `${chapter.title} | ${work.title}`;

  document.getElementById('reader-story-title').textContent =
    work.title;

  document.getElementById('reader-chapter-title').textContent =
    `Chapter ${chapter.chapter_number}: ${chapter.title}`;

  document.getElementById('back-to-story').href =
    `/story?slug=${encodeURIComponent(work.slug)}`;

  content.textContent =
    chapter.content || 'This chapter has no content yet.';

  // Chapter navigation
  const previous = chapters[currentIndex - 1];
  const next = chapters[currentIndex + 1];

  const previousLink = document.getElementById('previous-chapter');
  const nextLink = document.getElementById('next-chapter');

  if (previous) {
    previousLink.href =
      `/read?work=${encodeURIComponent(workId)}&chapter=${encodeURIComponent(previous.id)}`;
  } else {
    previousLink.hidden = true;
  }

  if (next) {
    nextLink.href =
      `/read?work=${encodeURIComponent(workId)}&chapter=${encodeURIComponent(next.id)}`;
  } else {
    nextLink.hidden = true;
  }

  // Font size controls
  let fontSize = 18;

  const fontLabel = document.getElementById('font-size-label');
  const increaseButton = document.getElementById('font-increase');
  const decreaseButton = document.getElementById('font-decrease');

  function updateFontSize() {
    content.style.fontSize = `${fontSize}px`;
    fontLabel.textContent = `${fontSize}px`;

    decreaseButton.disabled = fontSize <= 14;
    increaseButton.disabled = fontSize >= 28;
  }

  increaseButton.addEventListener('click', () => {
    fontSize = Math.min(fontSize + 2, 28);
    updateFontSize();
  });

  decreaseButton.addEventListener('click', () => {
    fontSize = Math.max(fontSize - 2, 14);
    updateFontSize();
  });

  updateFontSize();

  // Line spacing controls
  const spacingOptions = [1.6, 1.9, 2.2];
  let spacingIndex = 1;

  const spacingButton = document.getElementById('line-spacing');

  function updateLineSpacing() {
    const spacing = spacingOptions[spacingIndex];
    content.style.lineHeight = spacing;
    spacingButton.textContent = `Line Spacing: ${spacing}`;
  }

  spacingButton.addEventListener('click', () => {
    spacingIndex = (spacingIndex + 1) % spacingOptions.length;
    updateLineSpacing();
  });

  updateLineSpacing();

  // Light and dark reading modes
  const themeButton = document.getElementById('reader-theme');

  themeButton.addEventListener('click', () => {
    const isDark = page.classList.toggle('reader-dark');

    themeButton.textContent = isDark
      ? 'Light Mode'
      : 'Dark Mode';
  });

  // Reading progress
  function updateProgress() {
    const scrollable =
      document.documentElement.scrollHeight - window.innerHeight;

    const percentage = scrollable > 0
      ? (window.scrollY / scrollable) * 100
      : 0;

    const safePercentage = Math.min(100, Math.max(0, percentage));

    progress.style.width = `${safePercentage}%`;

    progressTrack.setAttribute(
      'aria-valuenow',
      String(Math.round(safePercentage))
    );
  }

  window.addEventListener('scroll', updateProgress, { passive: true });

  updateProgress();
    }
