
export async function renderContact(app, supabase) {
  app.innerHTML = `
    <main class="public-page">
      <header class="public-header">
        <a href="/" class="brand">P. PAIN <strong>MANUNULAT</strong></a>
        <a href="/">Home</a>
      </header>

      <section class="public-container">
        <div style="text-align:center">
          <span class="eyebrow">LET'S CONNECT</span>
          <h1 class="public-title">Get in Touch</h1>
          <p class="public-subtitle">
            Have a question or a message for the author?
            We'd love to hear from you.
          </p>
        </div>

        <div id="contact-content"
          style="max-width:600px;margin:45px auto;text-align:center">
          <p>Loading contact information...</p>
        </div>
      </section>
    </main>
  `;

  const container = document.querySelector('#contact-content');

  const { data: profile, error } = await supabase
    .from('author_profile')
    .select('display_name, contact_email, facebook_url, instagram_url, tiktok_url, other_social_url')
    .eq('id', 1)
    .maybeSingle();

  if (error) {
    container.textContent = 'Unable to load contact information right now.';
    console.error(error);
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

  const socials = [
    ['Facebook', profile?.facebook_url],
    ['Instagram', profile?.instagram_url],
    ['TikTok', profile?.tiktok_url],
    ['Other social', profile?.other_social_url]
  ].filter(([, url]) => safeURL(url));

  container.innerHTML = `
    <div style="background:white;padding:35px;border:1px solid #f1dce7;border-radius:20px">
      <h2 style="font-family:'Playfair Display',serif;color:#58394c">
        Say Hello ♡
      </h2>

      <p style="color:#927b89;line-height:1.8;margin:15px 0 25px">
        Thank you for visiting PAIN MANUNULAT.
        Your messages and thoughts are always welcome.
      </p>

      ${
        profile?.contact_email
          ? `<a href="mailto:${escapeHTML(profile.contact_email)}"
              style="display:inline-block;background:#bd6e98;color:white;padding:14px 24px;border-radius:12px;text-decoration:none;font-weight:600">
              Email the Author ↗
            </a>
            <p style="margin-top:15px;color:#806b79">
              ${escapeHTML(profile.contact_email)}
            </p>`
          : '<p style="color:#927b89">The author has not added a contact email yet.</p>'
      }

      ${
        socials.length
          ? `<div style="margin-top:30px">
              <p style="color:#927b89;margin-bottom:15px">Find the author online</p>
              <div style="display:flex;justify-content:center;flex-wrap:wrap;gap:18px">
                ${socials.map(([name, url]) =>
                  `<a href="${escapeHTML(safeURL(url))}"
                    target="_blank"
                    rel="noopener noreferrer"
                    style="color:#bd6e98;text-decoration:none;font-weight:600">
                    ${name} ↗
                  </a>`
                ).join('')}
              </div>
            </div>`
          : ''
      }
    </div>

    <p style="margin-top:25px;color:#a48b9a;font-size:13px">
      Thank you for being part of our little literary space.
    </p>
  `;
}
