
export async function renderDashboard(app, supabase) {
  const { data: isAdmin, error: adminError } =
    await supabase.rpc('is_author_admin');

  if (adminError || !isAdmin) {
    await supabase.auth.signOut();
    window.location.href = '/author/admin/';
    return;
  }

  const [worksResult, chaptersResult, reviewsResult] =
    await Promise.all([
      supabase.from('works').select('id', { count: 'exact', head: true }),
      supabase.from('chapters').select('id', { count: 'exact', head: true }),
      supabase.from('reader_feedback')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'pending')
    ]);

  const works = worksResult.count ?? 0;
  const chapters = chaptersResult.count ?? 0;
  const reviews = reviewsResult.count ?? 0;

  app.innerHTML = `
    <div class="dashboard-layout">
      <aside class="dashboard-sidebar">
        <a href="/author/" class="dashboard-brand">P. PAIN MANUNULAT</a>

        <p class="sidebar-label">WORKSPACE</p>

        <a class="sidebar-link active" href="/author/admin/dashboard/">◈ Overview</a>
        <a class="sidebar-link" href="/author/admin/works/">▤ My Works</a>
        <a class="sidebar-link" href="/author/admin/chapters/">▧ Chapters</a>
        <a class="sidebar-link" href="/author/admin/reviews/">♡ Reviews</a>
        <a class="sidebar-link" href="/author/admin/announcements/">✧ Announcements</a>

        <p class="sidebar-label">SETTINGS</p>

        <a class="sidebar-link" href="/author/admin/profile/">✿ Author Profile</a>

        <button class="sidebar-logout" id="logout-button">
          ↪ Sign out
        </button>
      </aside>

      <main class="dashboard-main">
        <header class="dashboard-header">
          <div>
            <span class="eyebrow">AUTHOR WORKSPACE</span>
            <h1>Your dashboard.</h1>
            <p>Welcome back! Here's what's happening.</p>
          </div>

          <a href="/author/admin/works/new/" class="primary-button">
            + New story
          </a>
        </header>

        <section class="dashboard-stats">
          <article class="stat-card">
            <span>Published &amp; draft works</span>
            <strong>${works}</strong>
            <small>Your literary collection</small>
          </article>

          <article class="stat-card">
            <span>Total chapters</span>
            <strong>${chapters}</strong>
            <small>Your written chapters</small>
          </article>

          <article class="stat-card">
            <span>Pending reviews</span>
            <strong>${reviews}</strong>
            <small>Awaiting moderation</small>
          </article>
        </section>

        <section class="dashboard-welcome">
          <span class="welcome-flower">✿</span>
          <div>
            <h2>Your words, your space.</h2>
            <p>
              Manage your publications, organize your chapters,
              and keep your readers updated.
            </p>
          </div>
        </section>

        <section class="dashboard-quick">
          <h2>Quick actions</h2>

          <div class="quick-grid">
            <a href="/author/admin/works/new/">＋<span>Create a story</span></a>
            <a href="/author/admin/chapters/">▧<span>Manage chapters</span></a>
            <a href="/author/admin/reviews/">♡<span>Moderate reviews</span></a>
            <a href="/author/admin/announcements/">✧<span>Manage announcements</span></a>
            <a href="/author/admin/profile/">✿<span>Edit author profile</span></a>
          </div>
        </section>
      </main>
    </div>
  `;

  document.querySelector('#logout-button')
    .addEventListener('click', async () => {
      await supabase.auth.signOut();
      window.location.href = '/author/admin/';
    });
}
