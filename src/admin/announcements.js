
export async function renderAnnouncements(app, supabase) {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    window.location.href = '/admin';
    return;
  }

  const { data: isAdmin } = await supabase.rpc('is_author_admin');

  if (!isAdmin) {
    await supabase.auth.signOut();
    window.location.href = '/admin';
    return;
  }

  app.innerHTML = `
    <div class="dashboard-layout">
      <aside class="dashboard-sidebar">
        <h2>PAIN MANUNULAT</h2>
        <p class="sidebar-label">MAIN MENU</p>
        <a class="sidebar-link" href="/admin/dashboard">Dashboard</a>
        <a class="sidebar-link" href="/admin/works">My Works</a>
        <a class="sidebar-link" href="/admin/chapters">Chapters</a>
        <a class="sidebar-link" href="/admin/reviews">Reviews</a>
        <a class="sidebar-link" href="/admin/profile">Author Profile</a>
        <a class="sidebar-link active" href="/admin/announcements">Announcements</a>
        <a class="sidebar-link" href="/">View Website</a>
        <a class="sidebar-link sidebar-logout" id="logout">Log out</a>
      </aside>

      <main class="dashboard-main">
        <header class="dashboard-header">
          <h1>Announcements</h1>
          <p>Share news, updates, and new chapter releases.</p>
        </header>

        <section class="admin-panel">
          <h2 id="form-heading">Create Announcement</h2>

          <form id="announcement-form">
            <label for="announcement-title">Title</label>
            <input id="announcement-title" required maxlength="180">

            <label for="announcement-body">Announcement</label>
            <textarea id="announcement-body" rows="6" required></textarea>

            <label for="announcement-status">Publication Status</label>
            <select id="announcement-status">
              <option value="draft">Save as Draft</option>
              <option value="published">Publish</option>
            </select>

            <div class="work-actions">
              <button type="submit" id="save-button">Save Announcement</button>
              <button type="button" id="cancel-edit" hidden>Cancel Editing</button>
            </div>
            <p id="announcement-message" role="status"></p>
          </form>
        </section>

        <section class="admin-panel">
          <h2>All Announcements</h2>
          <div id="announcement-list">Loading...</div>
        </section>
      </main>
    </div>
  `;

  const form = document.getElementById('announcement-form');
  const titleInput = document.getElementById('announcement-title');
  const bodyInput = document.getElementById('announcement-body');
  const statusInput = document.getElementById('announcement-status');
  const list = document.getElementById('announcement-list');
  const message = document.getElementById('announcement-message');
  const saveButton = document.getElementById('save-button');
  const cancelButton = document.getElementById('cancel-edit');

  let editingId = null;

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    })[character]);
  }

  function resetForm() {
    editingId = null;
    form.reset();
    statusInput.value = 'draft';
    document.getElementById('form-heading').textContent =
      'Create Announcement';
    saveButton.textContent = 'Save Announcement';
    cancelButton.hidden = true;
  }

  async function loadAnnouncements() {
    list.textContent = 'Loading announcements...';

    const { data, error } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      list.textContent = 'Could not load announcements: ' + error.message;
      return;
    }

    if (!data?.length) {
      list.innerHTML = '<p>No announcements yet.</p>';
      return;
    }

    list.innerHTML = data.map(item => `
      <article class="review-card">
        <h3>${escapeHTML(item.title)}</h3>
        <p>${escapeHTML(item.body)}</p>
        <p><small>Status: ${escapeHTML(item.status)}</small></p>
        <div class="work-actions">
          <button type="button" data-action="edit" data-id="${escapeHTML(item.id)}">
            Edit
          </button>
          <button type="button" data-action="delete" data-id="${escapeHTML(item.id)}">
            Delete
          </button>
        </div>
      </article>
    `).join('');
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();

    saveButton.disabled = true;
    message.textContent = 'Saving...';

    const status = statusInput.value;

    const values = {
      title: titleInput.value.trim(),
      body: bodyInput.value.trim(),
      status,
      published_at: status === 'published'
        ? new Date().toISOString()
        : null
    };

    try {
      let result;

      if (editingId) {
        result = await supabase
          .from('announcements')
          .update(values)
          .eq('id', editingId);
      } else {
        result = await supabase
          .from('announcements')
          .insert(values);
      }

      if (result.error) throw result.error;

      message.textContent = 'Announcement saved successfully.';
      resetForm();
      await loadAnnouncements();
    } catch (error) {
      message.textContent = 'Could not save: ' + error.message;
    } finally {
      saveButton.disabled = false;
    }
  });

  list.addEventListener('click', async event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === 'edit') {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        message.textContent = 'Could not load announcement: ' + error.message;
        return;
      }

      editingId = data.id;
      titleInput.value = data.title;
      bodyInput.value = data.body;
      statusInput.value = data.status;

      document.getElementById('form-heading').textContent =
        'Edit Announcement';
      saveButton.textContent = 'Update Announcement';
      cancelButton.hidden = false;

      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (action === 'delete') {
      if (!confirm('Permanently delete this announcement?')) return;

      const { error } = await supabase
        .from('announcements')
        .delete()
        .eq('id', id);

      if (error) {
        message.textContent = 'Could not delete: ' + error.message;
        return;
      }

      message.textContent = 'Announcement deleted.';
      await loadAnnouncements();
    }
  });

  cancelButton.addEventListener('click', resetForm);

  document.getElementById('logout').addEventListener('click', async () => {
    await supabase.auth.signOut();
    window.location.href = '/admin';
  });

  await loadAnnouncements();
      }
