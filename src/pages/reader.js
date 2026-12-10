
export async function renderReader(app, supabase) {
  const params = new URLSearchParams(window.location.search);
  const workId = params.get('work');
  const chapterId = params.get('chapter');

  if (!workId || !chapterId) {
    app.innerHTML = '<p>Chapter not found. <a href="/library">Return to Library</a></p>';
    return;
  }

  app.innerHTML = `
    <div class="reader-page" id="reader-page">
      <header class="reader-header">
        <a href="/library" class="reader-logo">PAIN MANUNULAT</a>
        <button id="reader-theme">Dark Mode</button>
      </header>

      <div class="reader-progress-track">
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
          <button id="font-decrease" aria-label="Decrease font size">A−</button>
          <span id="font-size-label">18px</span>
          <button id="font-increase" aria-label="Increase font size">A+</button>
          <button id="line-spacing">Change Line Spacing</button>
        </div>

        <article id="reader-content" class="reader-text">
          Loading your reading experience...
        </article>

        <nav class="reader-navigation">
          <a id="previous-chapter" href="#">← Previous Chapter</a>
          <a id="next-chapter" href="#">Next Chapter →</a>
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

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    })[character]);
  }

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

  document.getElementById('reader-story-title').textContent = work.title;
  document.getElementById('reader-chapter-title').textContent =
    `Chapter ${chapter.chapter_number}: ${chapter.title}`;

  document.getElementById('back-to-story').href =
    `/story?slug=${encodeURIComponent(work.slug)}`;

  content.textContent = chapter.content || 'This chapter has no content yet.';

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

  function updateFontSize() {
    content.style.fontSize = `${fontSize}px`;
    fontLabel.textContent = `${fontSize}px`;
  }

  document.getElementById('font-increase').addEventListener('click', () => {
    fontSize = Math.min(fontSize + 2, 28);
    updateFontSize();
  });

  document.getElementById('font-decrease').addEventListener('click', () => {
    fontSize = Math.max(fontSize - 2, 14);
    updateFontSize();
  });

  // Line spacing control
  let lineSpacing = 1.9;

  document.getElementById('line-spacing').addEventListener('click', event => {
    lineSpacing = lineSpacing === 1.9 ? 1.6 :
      lineSpacing === 1.6 ? 2.2 : 1.9;

    content.style.lineHeight = lineSpacing;
    event.currentTarget.textContent =
      `Line Spacing: ${lineSpacing}`;
  });

  // Light and dark reading modes
  const themeButton = document.getElementById('reader-theme');

  themeButton.addEventListener('click', () => {
    const isDark = page.classList.toggle('reader-dark');
    themeButton.textContent = isDark ? 'Light Mode' : 'Dark Mode';
  });

  // Reading progress
  function updateProgress() {
    const scrollable = document.documentElement.scrollHeight -
      window.innerHeight;

    const percentage = scrollable > 0
      ? (window.scrollY / scrollable) * 100
      : 0;

    progress.style.width = `${Math.min(100, Math.max(0, percentage))}%`;
  }

  window.addEventListener('scroll', updateProgress);
  updateProgress();
    }
      
