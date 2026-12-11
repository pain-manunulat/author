
export function renderAdminLogin(app, supabase) {
  const redirectUrl = 'https://pain-manunulat.github.io/author/admin/';
  app.innerHTML = `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap');

      .pm-login-page {
        min-height: 100vh;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 40px 20px;
        background:
          radial-gradient(circle at 10% 15%, #f9dce8 0, transparent 30%),
          radial-gradient(circle at 90% 85%, #f4d6e5 0, transparent 32%),
          #fff8fb;
        font-family: 'DM Sans', sans-serif;
        color: #493542;
        position: relative;
        overflow: hidden;
      }

      .pm-login-page * { box-sizing: border-box; }

      .pm-login-decoration {
        position: absolute;
        color: #e9b5cc;
        opacity: .55;
        pointer-events: none;
        font-size: 90px;
      }

      .pm-login-decoration.one {
        top: 35px;
        left: 35px;
      }

      .pm-login-decoration.two {
        bottom: 25px;
        right: 35px;
      }

      .pm-login-card {
        position: relative;
        z-index: 1;
        width: 100%;
        max-width: 440px;
        padding: 45px 40px;
        border: 1px solid #f1dce6;
        border-radius: 25px;
        background: rgba(255,255,255,.9);
        box-shadow: 0 22px 65px rgba(137,75,104,.12);
        text-align: center;
      }

      .pm-login-brand {
        display: inline-block;
        margin-bottom: 35px;
        color: #a64f78;
        font-family: 'Playfair Display', serif;
        font-size: 18px;
        font-weight: 700;
        letter-spacing: 2px;
        text-decoration: none;
      }

      .pm-login-flower {
        display: block;
        margin-bottom: 12px;
        color: #d58aaa;
        font-size: 30px;
      }

      .pm-login-eyebrow {
        color: #bd7797;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 3px;
      }

      .pm-login-card h1 {
        margin: 13px 0 10px;
        color: #593b4c;
        font-family: 'Playfair Display', serif;
        font-size: clamp(30px, 7vw, 39px);
        font-weight: 600;
      }

      .pm-login-description {
        margin: 0 0 28px;
        color: #987d8b;
        font-size: 13px;
        line-height: 1.7;
      }

      .pm-login-form { text-align: left; }

      .pm-login-form label {
        display: block;
        margin: 18px 0 8px;
        color: #725568;
        font-size: 12px;
        font-weight: 700;
      }

      .pm-login-form input {
        display: block;
        width: 100%;
        height: 49px;
        padding: 0 15px;
        border: 1px solid #ead6e0;
        border-radius: 11px;
        outline: none;
        background: #fffafd;
        color: #493542;
        font-family: 'DM Sans', sans-serif;
        font-size: 13px;
      }

      .pm-login-form input:focus {
        border-color: #c77fa0;
        box-shadow: 0 0 0 3px rgba(199,127,160,.13);
      }

      .pm-login-form input::placeholder { color: #bba9b3; }

      .pm-login-button {
        width: 100%;
        min-height: 49px;
        margin-top: 24px;
        border: none;
        border-radius: 11px;
        background: linear-gradient(135deg,#c77fa0,#a9567e);
        box-shadow: 0 8px 20px rgba(169,86,126,.2);
        color: white;
        cursor: pointer;
        font-family: 'DM Sans', sans-serif;
        font-size: 13px;
        font-weight: 700;
      }

      .pm-login-button:disabled {
        opacity: .65;
        cursor: wait;
      }

      .pm-login-forgot {
        display: block;
        margin-top: 17px;
        color: #a9567e;
        font-size: 12px;
        text-align: right;
        text-decoration: none;
      }

      .pm-login-forgot:hover,
      .pm-login-back:hover { color: #75415d; }

      .pm-login-message {
        min-height: 20px;
        margin: 13px 0 0;
        color: #a9567e;
        font-size: 12px;
        line-height: 1.6;
        text-align: center;
      }

      .pm-login-back {
        display: inline-block;
        margin-top: 26px;
        color: #a56c89;
        font-size: 12px;
        text-decoration: none;
      }

      .pm-login-footer {
        margin-top: 28px;
        color: #b99eac;
        font-size: 10px;
        letter-spacing: .5px;
      }

      @media (max-width: 480px) {
        .pm-login-card { padding: 36px 24px; }
        .pm-login-decoration { font-size: 60px; }
      }
    </style>

    <main class="pm-login-page">
      <span class="pm-login-decoration one">✿</span>
      <span class="pm-login-decoration two">❀</span>
      <section class="pm-login-card" id="login-content"></section>
    </main>
  `;

  const content = app.querySelector('#login-content');

  function cardHeader(eyebrow, heading, description) {
    return `
      <a href="/author/" class="pm-login-brand">P. PAIN MANUNULAT</a>
      <span class="pm-login-flower">❀</span>
      <span class="pm-login-eyebrow">${eyebrow}</span>
      <h1>${heading}</h1>
      <p class="pm-login-description">${description}</p>
    `;
  }

  function cardFooter() {
    return `
      <a href="/author/" class="pm-login-back">← Back to website</a>
      <div class="pm-login-footer">
        PAIN MANUNULAT · REWRITE THE UNWANTED.
      </div>
    `;
  }

  function renderLogin() {
    content.innerHTML = `
      ${cardHeader(
        'PRIVATE AUTHOR SPACE',
        'Welcome back.',
        'Your literary world is waiting.<br>Sign in to continue writing.'
      )}

      <form class="pm-login-form" id="admin-login-form">
        <label for="admin-email">Email address</label>
        <input id="admin-email" type="email"
          placeholder="Your administrator email"
          autocomplete="username" required>

        <label for="admin-password">Password</label>
        <input id="admin-password" type="password"
          placeholder="Your password"
          autocomplete="current-password" required>

        <button class="pm-login-button" id="login-button" type="submit">
          Sign in to dashboard
        </button>

        <a href="#" class="pm-login-forgot" id="forgot-link">
          Forgot Password?
        </a>

        <p class="pm-login-message" id="login-message"
          role="status" aria-live="polite"></p>
      </form>

      ${cardFooter()}
    `;

    content.querySelector('#forgot-link').addEventListener('click', (event) => {
      event.preventDefault();
      renderForgotPassword();
    });

    content.querySelector('#admin-login-form').addEventListener(
      'submit',
      async (event) => {
        event.preventDefault();

        const button = content.querySelector('#login-button');
        const message = content.querySelector('#login-message');
        const email = content.querySelector('#admin-email').value.trim();
        const password = content.querySelector('#admin-password').value;

        button.disabled = true;
        button.textContent = 'Signing in...';

        try {
          const { error } = await supabase.auth.signInWithPassword({
            email,
            password
          });

          if (error) throw error;

          const { data: isAdmin, error: adminError } =
            await supabase.rpc('is_author_admin');

          if (adminError) throw adminError;

          if (!isAdmin) {
            await supabase.auth.signOut();
            throw new Error(
              'This account is not an authorized administrator.'
            );
          }

          window.location.href = '/author/admin/dashboard';

        } catch (error) {
          message.textContent = error.message;
          button.disabled = false;
          button.textContent = 'Sign in to dashboard';
        }
      }
    );
  }

  function renderForgotPassword() {
    content.innerHTML = `
      ${cardHeader(
        'ACCOUNT RECOVERY',
        'Forgot password?',
        'Enter your administrator email. We will send you a password reset link.'
      )}

      <form class="pm-login-form" id="forgot-form">
        <label for="recovery-email">Email address</label>
        <input id="recovery-email" type="email"
          placeholder="Your administrator email"
          autocomplete="email" required>

        <button class="pm-login-button" id="recovery-button" type="submit">
          Send reset link
        </button>

        <p class="pm-login-message" id="recovery-message"
          role="status" aria-live="polite"></p>
      </form>

      <a href="#" class="pm-login-back" id="back-login">
        ← Back to sign in
      </a>

      ${cardFooter()}
    `;

    content.querySelector('#back-login').addEventListener('click', (event) => {
      event.preventDefault();
      renderLogin();
    });

    content.querySelector('#forgot-form').addEventListener(
      'submit',
      async (event) => {
        event.preventDefault();

        const button = content.querySelector('#recovery-button');
        const message = content.querySelector('#recovery-message');
        const email = content.querySelector('#recovery-email').value.trim();

        button.disabled = true;
        button.textContent = 'Sending...';

        try {
          const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: redirectUrl
          });

          if (error) throw error;

          message.textContent =
            'If an account exists for this email, a reset link will be sent. Check your inbox.';

          button.textContent = 'Email request sent';

        } catch (error) {
          message.textContent = error.message;
          button.disabled = false;
          button.textContent = 'Send reset link';
        }
      }
    );
  }

  function renderUpdatePassword() {
    content.innerHTML = `
      ${cardHeader(
        'NEW PASSWORD',
        'Choose a new password.',
        'Create a new password for your author account.'
      )}

      <form class="pm-login-form" id="update-password-form">
        <label for="new-password">New password</label>
        <input id="new-password" type="password"
          placeholder="At least 8 characters"
          autocomplete="new-password" minlength="8" required>

        <label for="confirm-password">Confirm new password</label>
        <input id="confirm-password" type="password"
          placeholder="Enter your new password again"
          autocomplete="new-password" minlength="8" required>

        <button class="pm-login-button" id="update-button" type="submit">
          Save new password
        </button>

        <p class="pm-login-message" id="update-message"
          role="status" aria-live="polite"></p>
      </form>

      ${cardFooter()}
    `;

    content.querySelector('#update-password-form').addEventListener(
      'submit',
      async (event) => {
        event.preventDefault();

        const button = content.querySelector('#update-button');
        const message = content.querySelector('#update-message');
        const password = content.querySelector('#new-password').value;
        const confirmation =
          content.querySelector('#confirm-password').value;

        if (password !== confirmation) {
          message.textContent = 'The passwords do not match.';
          return;
        }

        button.disabled = true;
        button.textContent = 'Saving...';

        try {
          const { error } = await supabase.auth.updateUser({
            password
          });

          if (error) throw error;

          message.textContent = 'Password updated successfully!';

          await supabase.auth.signOut();

          button.textContent = 'Password saved';

          setTimeout(() => {
            renderLogin();
          }, 1800);

        } catch (error) {
          message.textContent = error.message;
          button.disabled = false;
          button.textContent = 'Save new password';
        }
      }
    );
  }

  // Listen for the recovery link returning from Supabase.
  const { data: authListener } = supabase.auth.onAuthStateChange(
    (event) => {
      if (event === 'PASSWORD_RECOVERY') {
        renderUpdatePassword();
      }
    }
  );

  // Clean up this listener if the login page is rendered again.
  window.addEventListener('pagehide', () => {
    authListener.subscription.unsubscribe();
  }, { once: true });

  renderLogin();
      }
