
export async function renderChapters(app, supabase) {
  const BASE = '/author/admin';

  const { data: isAdmin, error: adminError } =
    await supabase.rpc('is_author_admin');

  if (adminError || !isAdmin) {
    await supabase.auth.signOut();
    window.location.href = `${BASE}/`;
    return;
  }

  let works = [];
  let chapters = [];
  let selectedWork = '';

  async function loadData() {
    const [worksResult, chaptersResult] = await Promise.all([
      supabase.from('works')
        .select('id, title')
        .order('title'),

      supabase.from('chapters')
        .select('*')
        .order('chapter_number')
    ]);

    if (worksResult.error || chaptersResult.error) {
      app.innerHTML = '<p>Unable to load chapters. Please try again.</p>';
      return;
    }

    works = worksResult.data || [];
    chapters = chaptersResult.data || [];

    if (!works.some(work => work.id === selectedWork)) {
      selectedWork = works.length ? works[0].id : '';
    }

    render();
  }

  function render() {
    const selectedChapters = chapters.filter(
      chapter => chapter.work_id === selectedWork
    );

    app.innerHTML = `
      <div class="dashboard-layout">
        <aside class="dashboard-sidebar">
          <a href="/author/" class="dashboard-brand">P. PAIN MANUNULAT</a>

          <p class="sidebar-label">WORKSPACE</p>

          <a class="sidebar-link" href="${BASE}/dashboard/">◈ Overview</a>
          <a class="sidebar-link" href="${BASE}/works/">▤ My Works</a>
          <a class="sidebar-link active" href="${BASE}/chapters/">▧ Chapters</a>
          <a class="sidebar-link" href="${BASE}/reviews/">♡ Reviews</a>
          <a class="sidebar-link" href="${BASE}/announcements/">✧ Announcements</a>

          <p class="sidebar-label">SETTINGS</p>

          <a class="sidebar-link" href="${BASE}/profile/">✿ Author Profile</a>

          <button class="sidebar-logout" id="logout-button">
            ↪ Sign out
          </button>
        </aside>

        <main class="dashboard-main">
          <header class="dashboard-header">
            <div>
              <span class="eyebrow">CHAPTER LIBRARY</span>
              <h1>Your chapters.</h1>
              <p>Write, organize, and publish your chapters.</p>
            </div>

            <button class="primary-button" id="add-chapter">
              + New chapter
            </button>
          </header>

          <section class="admin-panel">
            <label for="story-select">Choose a story</label>

            <select id="story-select">
              ${
                works.length
                  ? works.map(work => `
                    <option value="${work.id}"
                      ${work.id === selectedWork ? 'selected' : ''}>
                      ${escapeHTML(work.title)}
                    </option>
                  `).join('')
                  : '<option value="">No stories available</option>'
              }
            </select>
          </section>

          <section class="admin-panel">
            <h2>Chapter list</h2>

            ${
              selectedChapters.length
                ? selectedChapters.map(chapter => `
                  <article class="work-row">
                    <div>
                      <h3>
                        Chapter ${chapter.chapter_number}:
                        ${escapeHTML(chapter.title)}
                      </h3>
                      <small>${escapeHTML(chapter.status)}</small>
                    </div>

                    <div class="work-actions">
                      <button data-edit="${chapter.id}">Edit</button>
                      <button data-delete="${chapter.id}">Delete</button>
                    </div>
                  </article>
                `).join('')
                : '<p>No chapters yet. Add your first chapter!</p>'
            }
          </section>
        </main>
      </div>
    `;

    app.querySelector('#logout-button')
      .addEventListener('click', async () => {
        await supabase.auth.signOut();
        window.location.href = `${BASE}/`;
      });

    app.querySelector('#story-select')
      .addEventListener('change', event => {
        selectedWork = event.target.value;
        render();
      });

    app.querySelector('#add-chapter')
      .addEventListener('click', () => {
        if (!selectedWork) {
          alert('Create a story first.');
          return;
        }

        window.location.href =
          `${BASE}/chapters/new/?work=${encodeURIComponent(selectedWork)}`;
      });

    app.querySelectorAll('[data-edit]').forEach(button => {
      button.addEventListener('click', () => {
        window.location.href =
          `${BASE}/chapters/edit/?id=${encodeURIComponent(button.dataset.edit)}`;
      });
    });

    app.querySelectorAll('[data-delete]').forEach(button => {
      button.addEventListener('click', async () => {
        const confirmed = confirm(
          'Delete this chapter permanently?\n\n' +
          'This cannot be undone.'
        );

        if (!confirmed) return;

        const { error } = await supabase
          .from('chapters')
          .delete()
          .eq('id', button.dataset.delete);

        if (error) {
          alert('Unable to delete chapter: ' + error.message);
          return;
        }

        alert('Chapter deleted successfully.');
        await loadData();
      });
    });
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]);
  }

  await loadData();
}
