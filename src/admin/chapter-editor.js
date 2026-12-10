
export async function renderChapterEditor(app, supabase) {
  const { data: isAdmin, error: adminError } =
    await supabase.rpc('is_author_admin');

  if (adminError || !isAdmin) {
    await supabase.auth.signOut();
    window.location.href = '/admin';
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const chapterId = params.get('id');
  const isEditing = Boolean(chapterId);
  const requestedWork = params.get('work');

  let chapter = null;
  let works = [];

  const { data: workData, error: workError } = await supabase
    .from('works')
    .select('id, title')
    .order('title');

  if (workError) {
    app.innerHTML = '<p>Unable to load stories.</p>';
    return;
  }

  works = workData || [];

  if (isEditing) {
    const { data, error } = await supabase
      .from('chapters')
      .select('*')
      .eq('id', chapterId)
      .single();

    if (error || !data) {
      app.innerHTML = '<p>Unable to find this chapter.</p>';
      return;
    }

    chapter = data;
  }

  const initialWork = chapter?.work_id || requestedWork || works[0]?.id || '';

  app.innerHTML = `
    <div class="dashboard-layout">
      <aside class="dashboard-sidebar">
        <a href="/" class="dashboard-brand">P. PAIN MANUNULAT</a>
        <p class="sidebar-label">WORKSPACE</p>
        <a class="sidebar-link" href="/admin/dashboard">◈ Overview</a>
        <a class="sidebar-link" href="/admin/works">▤ My Works</a>
        <a class="sidebar-link active" href="/admin/chapters">▧ Chapters</a>
        <a class="sidebar-link" href="/admin/reviews">♡ Reviews</a>
        <a class="sidebar-link" href="/admin/announcements">✧ Announcements</a>
        <p class="sidebar-label">SETTINGS</p>
        <a class="sidebar-link" href="/admin/profile">✿ Author Profile</a>
        <button class="sidebar-logout" id="logout-button">↪ Sign out</button>
      </aside>

      <main class="dashboard-main">
        <header class="dashboard-header">
          <div>
            <span class="eyebrow">CHAPTER EDITOR</span>
            <h1>${isEditing ? 'Edit chapter.' : 'Write a chapter.'}</h1>
            <p>Your next page starts here.</p>
          </div>
          <a href="/admin/chapters" class="secondary-button">← Back to chapters</a>
        </header>

        <form id="chapter-form" class="admin-panel">
          <label for="work_id">Story</label>
          <select id="work_id" name="work_id" required>
            ${works.map(work => `
              <option value="${work.id}"
                ${work.id === initialWork ? 'selected' : ''}>
                ${escapeHTML(work.title)}
              </option>
            `).join('')}
          </select>

          <label for="chapter_number">Chapter number</label>
          <input
            id="chapter_number"
            name="chapter_number"
            type="number"
            min="1"
            step="1"
            required
            value="${chapter?.chapter_number ?? ''}"
            placeholder="Example: 1"
          >

          <label for="title">Chapter title</label>
          <input
            id="title"
            name="title"
            maxlength="180"
            required
            value="${escapeHTML(chapter?.title || '')}"
            placeholder="Give this chapter a title"
          >

          <label for="content">Chapter content</label>
          <textarea
            id="content"
            name="content"
            rows="22"
            required
            placeholder="Start writing your chapter here..."
          >${escapeHTML(chapter?.content || '')}</textarea>

          <label for="status">Publication status</label>
          <select id="status" name="status">
            <option value="draft" ${chapter?.status === 'draft' ? 'selected' : ''}>Draft</option>
            <option value="published" ${chapter?.status === 'published' ? 'selected' : ''}>Published</option>
          </select>

          <button type="submit" class="primary-button" id="save-button">
            ${isEditing ? 'Save chapter' : 'Create chapter'}
          </button>

          <p id="form-message" role="status"></p>
        </form>
      </main>
    </div>
  `;

  const form = document.querySelector('#chapter-form');
  const message = document.querySelector('#form-message');
  const saveButton = document.querySelector('#save-button');

  document.querySelector('#logout-button')
    .addEventListener('click', async () => {
      await supabase.auth.signOut();
      window.location.href = '/admin';
    });

  form.addEventListener('submit', async event => {
    event.preventDefault();

    saveButton.disabled = true;
    saveButton.textContent = 'Saving...';
    message.textContent = '';

    try {
      const formData = new FormData(form);
      const status = formData.get('status');

      const values = {
        work_id: formData.get('work_id'),
        chapter_number: Number(formData.get('chapter_number')),
        title: formData.get('title').trim(),
        content: formData.get('content'),
        status,
        published_at: status === 'published'
          ? chapter?.published_at || new Date().toISOString()
          : null
      };

      if (
        !Number.isInteger(values.chapter_number) ||
        values.chapter_number < 1
      ) {
        throw new Error('Enter a valid chapter number.');
      }

      const result = isEditing
        ? await supabase
            .from('chapters')
            .update(values)
            .eq('id', chapterId)
        : await supabase
            .from('chapters')
            .insert(values);

      if (result.error) throw result.error;

      message.textContent = 'Chapter saved successfully!';
      message.style.color = '#39835e';

      if (!isEditing) {
        setTimeout(() => {
          window.location.href = '/admin/chapters';
        }, 1000);
      } else {
        chapter = { ...chapter, ...values };
      }
    } catch (error) {
      message.textContent = error.message || 'Unable to save chapter.';
      message.style.color = '#c34d69';
    } finally {
      saveButton.disabled = false;
      saveButton.textContent = isEditing
        ? 'Save chapter'
        : 'Create chapter';
    }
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
