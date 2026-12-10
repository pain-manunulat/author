
export function renderAdminLogin(app, supabase) {
  app.innerHTML = `
    <main class="admin-login">
      <div class="login-card">
        <a href="/" class="login-brand">P. PAIN MANUNULAT</a>

        <span class="eyebrow">AUTHOR ACCESS</span>
        <h1>Welcome back.</h1>
        <p>Sign in to manage your literary space.</p>

        <form id="admin-login-form">
          <label for="email">Email address</label>
          <input
            id="email"
            type="email"
            placeholder="Your administrator email"
            required
          />

          <label for="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Your password"
            required
          />

          <button type="submit" id="login-button">
            Sign in to dashboard
          </button>

          <p id="login-message" role="status"></p>
        </form>

        <a href="/" class="back-link">← Back to website</a>
      </div>
    </main>
  `;

  const form = document.querySelector('#admin-login-form');
  const message = document.querySelector('#login-message');
  const button = document.querySelector('#login-button');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    button.disabled = true;
    button.textContent = 'Signing in...';
    message.textContent = '';

    const email = document.querySelector('#email').value.trim();
    const password = document.querySelector('#password').value;

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      const { data: admin, error: adminError } = await supabase
        .from('author_admins')
        .select('user_id')
        .eq('user_id', data.user.id)
        .maybeSingle();

      if (adminError) throw adminError;

      if (!admin) {
        await supabase.auth.signOut();
        throw new Error('This account is not authorized as an administrator.');
      }

      window.location.href = '/admin/dashboard';
    } catch (error) {
      message.textContent = error.message;
      button.disabled = false;
      button.textContent = 'Sign in to dashboard';
    }
  });
}
