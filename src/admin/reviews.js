
export async function renderReviews(app, supabase) {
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
        <a class="sidebar-link active" href="/admin/reviews">Reviews</a>
        <a class="sidebar-link" href="/admin/announcements">Announcements</a>
        <a class="sidebar-link" href="/admin/profile">Author Profile</a>
        <a class="sidebar-link" href="/">View Website</a>
        <a class="sidebar-link sidebar-logout" id="logout">Log out</a>
      </aside>

      <main class="dashboard-main">
        <header class="dashboard-header">
          <h1>Reader Reviews</h1>
          <p>Manage ratings and comments submitted by readers.</p>
        </header>

        <div class="admin-panel">
          <label for="review-filter">Filter reviews</label>
          <select id="review-filter">
            <option value="all">All reviews</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <p id="review-message" role="status"></p>
          <div id="review-list">Loading reviews...</div>
        </div>
      </main>
    </div>
  `;

  const list = document.getElementById('review-list');
  const filter = document.getElementById('review-filter');
  const message = document.getElementById('review-message');

  let reviews = [];

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, character => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    })[character]);
  }

  function renderList() {
    const selected = filter.value;

    const visible = reviews.filter(review =>
      selected === 'all' || review.status === selected
    );

    if (!visible.length) {
      list.innerHTML = '<p>No reviews found in this category.</p>';
      return;
    }

    list.innerHTML = visible.map(review => `
      <article class="review-card">
        <h3>${escapeHTML(review.works?.title || 'Unknown story')}</h3>
        <p><strong>${escapeHTML(review.display_name)}</strong></p>
        <p class="review-stars">${'★'.repeat(review.rating || 0)}${'☆'.repeat(5 - (review.rating || 0))}</p>
        <p>${escapeHTML(review.comment || 'No written comment.')}</p>
        <p><small>Status: ${escapeHTML(review.status)}</small></p>

        <div class="work-actions">
          ${review.status !== 'approved' ? `
            <button type="button" data-action="approved" data-id="${escapeHTML(review.id)}">
              Approve
            </button>
          ` : ''}

          ${review.status !== 'rejected' ? `
            <button type="button" data-action="rejected" data-id="${escapeHTML(review.id)}">
              Reject
            </button>
          ` : ''}

          <button type="button" data-action="delete" data-id="${escapeHTML(review.id)}">
            Delete
          </button>
        </div>
      </article>
    `).join('');
  }

  async function loadReviews() {
    list.textContent = 'Loading reviews...';

    const { data, error } = await supabase
      .from('reader_feedback')
      .select('id, work_id, display_name, rating, comment, status, created_at, works(title)')
      .order('created_at', { ascending: false });

    if (error) {
      list.textContent = 'Could not load reviews: ' + error.message;
      return;
    }

    reviews = data || [];
    renderList();
  }

  list.addEventListener('click', async event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const reviewId = button.dataset.id;
    const action = button.dataset.action;

    if (action === 'delete') {
      if (!confirm('Delete this review permanently?')) return;

      const { error } = await supabase
        .from('reader_feedback')
        .delete()
        .eq('id', reviewId);

      if (error) {
        message.textContent = 'Could not delete review: ' + error.message;
        return;
      }

      message.textContent = 'Review deleted.';
    } else {
      const { error } = await supabase
        .from('reader_feedback')
        .update({ status: action })
        .eq('id', reviewId);

      if (error) {
        message.textContent = 'Could not update review: ' + error.message;
        return;
      }

      message.textContent = `Review ${action}.`;
    }

    await loadReviews();
  });

  filter.addEventListener('change', renderList);

  document.getElementById('logout').addEventListener('click', async () => {
    await supabase.auth.signOut();
    window.location.href = '/admin';
  });

  await loadReviews();
                                   }
