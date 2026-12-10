
export async function renderProfile(app, supabase) {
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
<a class="sidebar-link" href="/admin/announcements">Announcements</a>
        <a class="sidebar-link active" href="/admin/profile">Author Profile</a>
        <a class="sidebar-link" href="/">View Website</a>
        <a class="sidebar-link sidebar-logout" id="logout">Log out</a>
      </aside>

      <main class="dashboard-main">
        <header class="dashboard-header">
          <h1>Author Profile</h1>
          <p>Manage how readers see the author on your website.</p>
        </header>

        <form id="profile-form">
          <div class="admin-panel">
            <h2>Profile Picture</h2>
            <img id="profile-preview" src=""
              alt="Author profile picture"
              style="width:130px;height:130px;object-fit:cover;border-radius:50%;background:#ffeaf2;display:block;margin-bottom:15px;">
            <label for="profile-photo">Upload a new photo</label>
            <input id="profile-photo" type="file" accept="image/png,image/jpeg,image/webp">
          </div>

          <div class="admin-panel">
            <h2>Basic Information</h2>

            <label for="display-name">Author Display Name</label>
            <input id="display-name" type="text" required maxlength="100">

            <label for="tagline">Tagline</label>
            <input id="tagline" type="text" maxlength="180">

            <label for="biography">Author Biography</label>
            <textarea id="biography" rows="7"></textarea>

            <label for="homepage-intro">Homepage Introduction</label>
            <textarea id="homepage-intro" rows="4"></textarea>

            <label for="contact-email">Public Contact Email</label>
            <input id="contact-email" type="email">
          </div>

          <div class="admin-panel">
            <h2>Social Media Links</h2>

            <label for="facebook">Facebook URL</label>
            <input id="facebook" type="url">

            <label for="instagram">Instagram URL</label>
            <input id="instagram" type="url">

            <label for="tiktok">TikTok URL</label>
            <input id="tiktok" type="url">

            <label for="other-social">Other Website or Social Link</label>
            <input id="other-social" type="url">
          </div>

          <button type="submit" id="save-profile">Save Profile Changes</button>
          <p id="profile-message" role="status"></p>
        </form>
      </main>
    </div>
  `;

  const form = document.getElementById('profile-form');
  const message = document.getElementById('profile-message');
  const preview = document.getElementById('profile-preview');
  const photoInput = document.getElementById('profile-photo');

  const fields = {
    display_name: 'display-name',
    tagline: 'tagline',
    biography: 'biography',
    homepage_intro: 'homepage-intro',
    contact_email: 'contact-email',
    facebook_url: 'facebook',
    instagram_url: 'instagram',
    tiktok_url: 'tiktok',
    other_social_url: 'other-social'
  };

  let currentPhotoUrl = '';

  const { data: profile, error } = await supabase
    .from('author_profile')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    message.textContent = 'Could not load the profile: ' + error.message;
    return;
  }

  if (profile) {
    Object.entries(fields).forEach(([column, elementId]) => {
      document.getElementById(elementId).value = profile[column] || '';
    });

    currentPhotoUrl = profile.profile_photo_url || '';
    preview.src = currentPhotoUrl;
  }

  photoInput.addEventListener('change', () => {
    const file = photoInput.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      message.textContent = 'Please choose an image smaller than 5 MB.';
      photoInput.value = '';
      return;
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      message.textContent = 'Please use JPG, PNG, or WebP.';
      photoInput.value = '';
      return;
    }

    preview.src = URL.createObjectURL(file);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const saveButton = document.getElementById('save-profile');
    saveButton.disabled = true;
    saveButton.textContent = 'Saving...';
    message.textContent = '';

    try {
      let photoUrl = currentPhotoUrl;
      const file = photoInput.files[0];

      if (file) {
        const extension = file.name.split('.').pop().toLowerCase();
        const filePath = `profile/author-${Date.now()}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from('author-assets')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false,
            contentType: file.type
          });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from('author-assets')
          .getPublicUrl(filePath);

        photoUrl = publicUrlData.publicUrl;
      }

      const values = {
        id: 1,
        profile_photo_url: photoUrl,
        ...Object.fromEntries(
          Object.entries(fields).map(([column, elementId]) => [
            column,
            document.getElementById(elementId).value.trim()
          ])
        )
      };

      const { error: saveError } = await supabase
        .from('author_profile')
        .upsert(values, { onConflict: 'id' });

      if (saveError) throw saveError;

      currentPhotoUrl = photoUrl;
      message.textContent = 'Your author profile has been saved!';
    } catch (error) {
      message.textContent = 'Could not save: ' + error.message;
    } finally {
      saveButton.disabled = false;
      saveButton.textContent = 'Save Profile Changes';
    }
  });

  document.getElementById('logout').addEventListener('click', async () => {
    await supabase.auth.signOut();
    window.location.href = '/admin';
  });
}
