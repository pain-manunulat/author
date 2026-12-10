
export async function renderAbout(app, supabase) {
  app.innerHTML = `
    <main class="public-page">
      <header class="public-header">
        <a href="/" class="brand">P. PAIN <strong>MANUNULAT</strong></a>
        <a href="/">Home</a>
      </header>

      <section class="public-container">
        <div style="text-align:center">
          <span class="eyebrow">BEHIND THE WORDS</span>
          <h1 class="public-title">Meet the Author</h1>
          <p class="public-subtitle">
            Every story begins with someone who has something to say.
          </p>
        </div>

        <div id="about-content" style="margin-top:45px;text-align:center">
          <p>Loading author profile...</p>
        </div>
      </section>
    </main>
  `;

  const container = document.querySelector('#about-content');

  const { data: profile, error } = await supabase
    .from('author_profile')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    container.textContent = 'Unable to load the author profile right now.';
    console.error(error);
    return;
  }

  if (!profile) {
    container.textContent = 'The author profile has not been added yet.';
    return;
  }

  const escapeHTML = (value = '') =>
    String(value).replace(/[&<>"']/g, (char) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    })[char]);

  const safeURL = (value) => {
    try {
      const url = new URL(value);
      return ['https:', 'http:'].includes(url.protocol)
        ? url.href
        : '';
    } catch {
      return '';
    }
  };

  const socialLinks = [
    ['Facebook', profile.facebook_url],
    ['Instagram', profile.instagram_url],
    ['TikTok', profile.tiktok_url],
    ['Other', profile.other_social_url]
  ].filter(([, url]) => safeURL(url));

  container.innerHTML = `
    ${
      profile.profile_photo_url
        ? `<img
            src="${escapeHTML(safeURL(profile.profile_photo_url))}"
            alt="Author profile"
            style="width:190px;height:190px;object-fit:cover;border-radius:50%;border:6px solid #f8e3ee;margin-bottom:25px"
          >`
        : `<div style="width:190px;height:190px;border-radius:50%;background:#f8e3ee;margin:0 auto 25px;display:grid;place-items:center;font-size:55px;color:#bd83a2">♡</div>`
    }

    <h2 class="public-title" style="font-size:36px">
      ${escapeHTML(profile.display_name || 'The Author')}
    </h2>

    <p class="public-subtitle" style="font-style:italic;margin:12px 0 30px">
      ${escapeHTML(profile.tagline || 'A storyteller at heart.')}
    </p>

    <div style="max-width:700px;margin:auto;text-align:left;line-height:1.9;color:#806b79">
      ${escapeHTML(profile.biography || 'The author biography will appear here.').replace(/\n/g, '<br>')}
    </div>

    ${
      socialLinks.length
        ? `<div style="display:flex;justify-content:center;flex-wrap:wrap;gap:15px;margin-top:35px">
            ${socialLinks.map(([name, url]) =>
              `<a href="${escapeHTML(safeURL(url))}" target="_blank" rel="noopener noreferrer" style="color:#bd6e98;text-decoration:none;font-weight:600">${name} ↗</a>`
            ).join('')}
          </div>`
        : ''
    }

    ${
      profile.contact_email
        ? `<p style="margin-top:35px;color:#806b79">
            Contact:
            <a href="mailto:${escapeHTML(profile.contact_email)}" style="color:#bd6e98">
              ${escapeHTML(profile.contact_email)}
            </a>
          </p>`
        : ''
    }
  `;
}
