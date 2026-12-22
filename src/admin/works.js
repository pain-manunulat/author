
export async function renderWorks(app, supabase) {
  const { data: isAdmin, error: adminError } =
    await supabase.rpc('is_author_admin');

  if (adminError || !isAdmin) {
    await supabase.auth.signOut();
    window.location.href = '/admin';
    return;
  }

  let works = [];
  let searchTerm = '';

  async function loadWorks() {
    const { data, error } = await supabase
      .from('works')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      app.innerHTML = '<p>Unable to load your stories. Please try again.</p>';
      return;
    }

    works = data || [];
    render();
  }

  function render() {
    const filtered = works.filter((work) =>
      (work.title || '')
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );

    app.innerHTML = `
      <div class="dashboard-layout">
        <aside class="dashboard-sidebar">
          <a href="/" class="dashboard-brand">P. PAIN MANUNULAT</a>

          <p class="sidebar-label">WORKSPACE</p>

          <a class="sidebar-link" href="/admin/dashboard">◈ Overview</a>
          <a class="sidebar-link active" href="/admin/works">▤ My Works</a>
          <a class="sidebar-link" href="/admin/chapters">▧ Chapters</a>
          <a class="sidebar-link" href="/admin/reviews">♡ Reviews</a>
          <a class="sidebar-link" href="/admin/announcements">✧ Announcements</a>

          <p class="sidebar-label">SETTINGS</p>

          <a class="sidebar-link" href="/admin/profile">✿ Author Profile</a>

          <button class="sidebar-logout" id="logout-button">
            ↪ Sign out
          </button>
        </aside>

        <main class="dashboard-main">
          <header class="dashboard-header">
            <div>
              <span class="eyebrow">YOUR PUBLICATIONS</span>
              <h1>My works.</h1>
              <p>Organize and manage your literary collection.</p>
            </div>

            <a href="/author/admin/works/?new=1" class="primary-button">
            + Add new story
            </a>
          </header>

          <section class="dashboard-quick">
            <input
              id="work-search"
              type="search"
              placeholder="Search your stories..."
              value="${escapeHTML(searchTerm)}"
            />

            <div class="works-list">
              ${
                filtered.length
                  ? filtered.map((work) => `
                    <article class="work-row">
                      <div>
                        <h3>${escapeHTML(work.title || 'Untitled')}</h3>
                        <p>${escapeHTML(work.category || 'Uncategorized')}</p>
                        <small>${escapeHTML(work.status || 'draft')}</small>
                      </div>

                      <div class="work-actions">
                        <button data-edit="${escapeHTML(work.id)}">
                          Edit
                        </button>
                        <button data-delete="${escapeHTML(work.id)}">
                          Delete
                        </button>
                      </div>
                    </article>
                  `).join('')
                  : '<p>No stories found. Create your first story!</p>'
              }
            </div>
          </section>
        </mdiv
      </div>
    `;

    document.querySelector('#work-search')
      .addEventListener('input', (event) => {
        searchTerm = event.target.value;
        const position = event.target.selectionStart;

        render();

        const input = document.querySelector('#work-search');
        input.focus();
        input.setSelectionRange(position, position);
      });

    document.querySelectorAll('[data-edit]').forEach((button) => {
      button.addEventListener('click', () => {
        window.location.href =
  `/author/admin/works/?edit=${encodeURIComponent(button.dataset.edit)}`;
      });
    });

    document.querySelectorAll('[data-delete]').forEach((button) => {
      button.addEventListener('click', async () => {
        const id = button.dataset.delete;

        const confirmed = confirm(
          'Are you sure you want to delete this story?\n\n' +
          'WARNING: All chapters belonging to this story will also be deleted.\n\n' +
          'This action cannot be undone.'
        );

        if (!confirmed) return;

        const { error } = await supabase
          .from('works')
          .delete()
          .eq('id', id);

        if (error) {
          alert('Unable to delete this story: ' + error.message);
          return;
        }

        alert('Story deleted successfully.');
        await loadWorks();
      });
    });

    document.querySelector('#logout-button')
      .addEventListener('click', async () => {
        await supabase.auth.signOut();
        window.location.href = '/admin';
      });
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    })[char]);
  }

  await loadWorks();
}
