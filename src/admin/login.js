
export function renderAdminLogin(app, supabase) {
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
        position: relative;
        overflow: hidden;
        background:
          radial-gradient(circle at 10% 15%, #f9dce8 0, transparent 30%),
          radial-gradient(circle at 90% 85%, #f4d6e5 0, transparent 32%),
          #fff8fb;
        font-family: 'DM Sans', sans-serif;
        color: #493542;
      }

      .pm-login-page * {
        box-sizing: border-box;
      }

      .pm-login-decoration {
        position: absolute;
        color: #e9b5cc;
        opacity: .55;
        pointer-events: none;
        font-size: 100px;
      }

      .pm-login-decoration.one {
        top: 35px;
        left: 35px;
        transform: rotate(-20deg);
      }

      .pm-login-decoration.two {
        bottom: 25px;
        right: 35px;
        transform: rotate(25deg);
      }

      .pm-login-card {
        position: relative;
        z-index: 1;
        width: 100%;
        max-width: 440px;
        padding: 48px 42px;
        border: 1px solid #f1dce6;
        border-radius: 25px;
        background: rgba(255, 255, 255, .88);
        box-shadow: 0 22px 65px rgba(137, 75, 104, .12);
        text-align: center;
      }

      .pm-login-brand {
        display: inline-block;
        margin-bottom: 38px;
        color: #a64f78;
        font-family: 'Playfair Display', serif;
        font-size: 18px;
        font-weight: 700;
        letter-spacing: 2px;
        text-decoration: none;
      }

      .pm-login-flower {
        display: block;
        margin-bottom: 13px;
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
        font-size: clamp(32px, 7vw, 40px);
        font-weight: 600;
      }

      .pm-login-description {
        margin: 0 0 32px;
        color: #987d8b;
        font-size: 13px;
        line-height: 1.7;
      }

      .pm-login-form {
        text-align: left;
      }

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
        transition: border-color .2s, box-shadow .2s;
      }

      .pm-login-form input:focus {
        border-color: #c77fa0;
        box-shadow: 0 0 0 3px rgba(199, 127, 160, .13);
      }

      .pm-login-form input::placeholder {
        color: #bba9b3;
      }

      .pm-login-button {
        width: 100%;
        min-height: 49px;
        margin-top: 27px;
        border: none;
        border-radius: 11px;
        background: linear-gradient(135deg, #c77fa0, #a9567e);
        box-shadow: 0 8px 20px rgba(169, 86, 126, .2);
        color: white;
        cursor: pointer;
        font-family: 'DM Sans', sans-serif;
        font-size: 13px;
        font-weight: 700;
        transition: transform .2s, box-shadow .2s;
      }

      .pm-login-button:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 11px 25px rgba(169, 86, 126, .28);
      }

      .pm-login-button:disabled {
        cursor: wait;
        opacity: .7;
      }

      .pm-login-message {
        min-height: 20px;
        margin: 13px 0 0;
        color: #b34d69;
        font-size: 12px;
        line-height: 1.5;
        text-align: center;
      }

      .pm-login-back {
        display: inline-block;
        margin-top: 28px;
        color: #a56c89;
        font-size: 12px;
        text-decoration: none;
        transition: color .2s;
      }

      .pm-login-back:hover {
        color: #75415d;
      }

      .pm-login-footer {
        margin-top: 30px;
        color: #b99eac;
        font-size: 10px;
        letter-spacing: .5px;
      }

      @media (max-width: 480px) {
        .pm-login-card {
          padding: 38px 25px;
        }

        .pm-login-decoration {
          font-size: 65px;
        }
      }
    </style>

    <main class="pm-login-page">
      <span class="pm-login-decoration one">✿</span>
      <span class="pm-login-decoration two">❀</span>

      <section class="pm-login-card">
        <a href="/author/" class="pm-login-brand">
          P. PAIN MANUNULAT
        </a>

        <span class="pm-login-flower">❀</span>
        <span class="pm-login-eyebrow">PRIVATE AUTHOR SPACE</span>

        <h1>Welcome back.</h1>

        <p class="pm-login-description">
          Your literary world is waiting.<br>
          Sign in to continue writing.
        </p>

        <form class="pm-login-form" id="admin-login-form">
          <label for="admin-email">Email address</label>
          <input
            id="admin-email"
            type="email"
            placeholder="Your administrator email"
            autocomplete="username"
            required
          >

          <label for="admin-password">Password</label>
          <input
            id="admin-password"
            type="password"
            placeholder="Your password"
            autocomplete="current-password"
            required
          >

          <button
            class="pm-login-button"
            type="submit"
            id="login-button"
          >
            Sign in to dashboard
          </button>

          <p
            class="pm-login-message"
            id="login-message"
            role="status"
            aria-live="polite"
          ></p>
        </form>

        <a href="/author/" class="pm-login-back">
          ← Back to website
        </a>

        <div class="pm-login-footer">
          PAIN MANUNULAT · REWRITE THE UNWANTED.
        </div>
      </section>
    </main>
  `;

  const form = app.querySelector('#admin-login-form');
  const message = app.querySelector('#login-message');
  const button = app.querySelector('#login-button');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    button.disabled = true;
    button.textContent = 'Signing in...';
    message.textContent = '';

    const email = app.querySelector('#admin-email').value.trim();
    const password = app.querySelector('#admin-password').value;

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
      message.textContent =
        error.message || 'Something went wrong. Please try again.';

      button.disabled = false;
      button.textContent = 'Sign in to dashboard';
    }
  });
}
