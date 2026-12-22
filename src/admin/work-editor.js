
export async function renderWorkEditor(app, supabase) {
  const { data: isAdmin, error: adminError } =
    await supabase.rpc('is_author_admin');

  if (adminError || !isAdmin) {
    await supabase.auth.signOut();
    window.location.href = '/admin';
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const workId = params.get('id');
  const isEditing = Boolean(workId);

  let existingWork = null;

  if (isEditing) {
    const { data, error } = await supabase
      .from('works')
      .select('*')
      .eq('id', workId)
      .single();

    if (error || !data) {
      app.innerHTML = '<p>Unable to find this story.</p>';
      return;
    }

    existingWork = data;
  }

  app.innerHTML = `
    <div class="dashboard-layout">
      <aside class="dashboard-sidebar">
        <a href="/" class="dashboard-brand">P. PAIN MANUNULAT</a>
        <p class="sidebar-label">WORKSPACE</p>
        <a class="sidebar-link" href="/admin/dashboard">◈ Overview</a>
        <a class="sidebar-link active" href="/admin/works">▤ My Works</a>
        <a class="sidebar-link" href="/admin/chapters">▧ Chapters</a>
        <a class="sidebar-link" href="/admin/reviews">♡ Reviews</a>
        <p class="sidebar-label">SETTINGS</p>
        <a class="sidebar-link" href="/admin/profile">✿ Author Profile</a>
        <button class="sidebar-logout" id="logout-button">↪ Sign out</button>
      </aside>

      <main class="dashboard-main">
        <header class="dashboard-header">
          <div>
            <span class="eyebrow">PUBLICATION EDITOR</span>
            <h1>${isEditing ? 'Edit your story.' : 'Create a story.'}</h1>
            <p>Every publication starts with an idea.</p>
          </div>
          <a href="/admin/works" class="secondary-button">← Back to works</a>
        </header>

        <form id="work-form" class="admin-panel">
          <label for="title">Story title</label>
          <input
            id="title"
            name="title"
            required
            maxlength="180"
            value="${escapeHTML(existingWork?.title || '')}"
            placeholder="Enter your story title"
          >

          <label for="synopsis">Synopsis / Description</label>
          <textarea
            id="synopsis"
            name="synopsis"
            rows="5"
            placeholder="Write a short introduction..."
          >${escapeHTML(existingWork?.synopsis || '')}</textarea>

          <label for="category">Category</label>
          <input
            id="category"
            name="category"
            value="${escapeHTML(existingWork?.category || '')}"
            placeholder="Poetry, Fiction, Romance..."
          >

          <label for="language">Language</label>
          <select id="language" name="language">
            <option value="English" ${existingWork?.language === 'English' ? 'selected' : ''}>English</option>
            <option value="Filipino" ${existingWork?.language === 'Filipino' ? 'selected' : ''}>Filipino</option>
            <option value="Taglish" ${existingWork?.language === 'Taglish' ? 'selected' : ''}>Taglish</option>
          </select>

          <label for="status">Publication status</label>
          <select id="status" name="status">
            <option value="draft" ${existingWork?.status === 'draft' ? 'selected' : ''}>Draft</option>
            <option value="published" ${existingWork?.status === 'published' ? 'selected' : ''}>Published</option>
            <option value="archived" ${existingWork?.status === 'archived' ? 'selected' : ''}>Archived</option>
          </select>

          <label for="cover">Cover image</label>
          <input
            id="cover"
            name="cover"
            type="file"
            accept="image/png,image/jpeg,image/webp"
          >
          <small>PNG, JPG, or WebP. Maximum 5 MB.</small>

          <div id="cover-preview">
            ${
              existingWork?.cover_url
                ? `<img src="${escapeHTML(existingWork.cover_url)}" alt="Current cover" style="max-width:180px;margin-top:12px;border-radius:12px">`
                : ''
            }
          </div>

          <button type="submit" class="primary-button" id="save-button">
            ${isEditing ? 'Save changes' : 'Create story'}
          </button>

          <p id="form-message" role="status"></p>
        </form>
      </main>
    </div>
  `;

  const form = document.querySelector('#work-form');
  const message = document.querySelector('#form-message');
  const saveButton = document.querySelector('#save-button');

  document.querySelector('#logout-button')
    .addEventListener('click', async () => {
      await supabase.auth.signOut();
      window.location.href = '/admin';
    });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    saveButton.disabled = true;
    saveButton.textContent = 'Saving...';
    message.textContent = '';

    try {
      const formData = new FormData(form);
      let coverUrl = existingWork?.cover_url || null;
      const coverFile = formData.get('cover');

      if (coverFile && coverFile.size > 0) {
        if (coverFile.size > 5 * 1024 * 1024) {
          throw new Error('Cover image must be 5 MB or smaller.');
        }

        const allowedTypes = [
          'image/png',
          'image/jpeg',
          'image/webp'
        ];

        if (!allowedTypes.includes(coverFile.type)) {
          throw new Error('Please choose a PNG, JPG, or WebP image.');
        }

        const extension = coverFile.type === 'image/png'
          ? 'png'
          : coverFile.type === 'image/webp'
            ? 'webp'
            : 'jpg';

        const filePath = `${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from('covers')
          .upload(filePath, coverFile, {
            upsert: false,
            contentType: coverFile.type
          });

        if (uploadError) throw uploadError;

        const { data: publicUrl } = supabase.storage
          .from('covers')
          .getPublicUrl(filePath);

        coverUrl = publicUrl.publicUrl;
      }

      const title = formData.get('title').trim();

      const generatedSlug = title
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'story';

      const values = {
        title,
        slug: existingWork?.slug ||
          `${generatedSlug}-${crypto.randomUUID().slice(0, 8)}`,
        synopsis: formData.get('synopsis').trim(),
        category: formData.get('category').trim() || 'Other',
        language: formData.get('language'),
        status: formData.get('status'),
        cover_url: coverUrl,
        published_at: formData.get('status') === 'published'
          ? existingWork?.published_at || new Date().toISOString()
          : null
      };

      const result = isEditing
  ? await supabase
      .from('works')
      .update(values)
      .eq('id', workId)
      .select('*')
      .single()
  : await supabase
      .from('works')
      .insert(values)
      .select('*')
      .single();

if (result.error) throw result.error;

if (!result.data) {
  throw new Error('Story was not updated.');
}

      message.textContent = 'Your story has been saved successfully!';
      message.style.color = '#39835e';

      if (!isEditing) {
        setTimeout(() => {
          window.location.href = '/admin/works';
        }, 1000);
      } else {
        existingWork = { ...existingWork, ...values };
      }

    } catch (error) {
      message.textContent = error.message || 'Something went wrong.';
      message.style.color = '#c34d69';
    } finally {
      saveButton.disabled = false;
      saveButton.textContent = isEditing
        ? 'Save changes'
        : 'Create story';
    }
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
