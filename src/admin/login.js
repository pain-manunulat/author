
export function renderAdminLogin(app, supabase) {
  app.innerHTML = `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap');

      .pm-login-page,
      .pm-login-page * {
        box-sizing: border-box;
      }

      .pm-login-page {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 32px 20px;
        position: relative;
        overflow: hidden;
        background:
          radial-gradient(circle at 10% 15%, #f8dce7 0, transparent 32%),
          radial-gradient(circle at 90% 85%, #f4d9e5 0, transparent 30%),
          #fff7fa;
        font-family: 'DM Sans', sans-serif;
        color: #573d49;
      }

      .pm-login-decoration {
        position: absolute;
        color: #e8b5c8;
        opacity: .45;
        font-size: 100px;
        pointer-events: none;
        user-select: none;
      }

      .pm-login-decoration.one {
        top: 5%;
        left: 7%;
        transform: rotate(-18deg);
      }

      .pm-login-decoration.two {
        right: 7%;
        bottom: 5%;
        transform: rotate(20deg);
      }

      .pm-login-card {
        width: 100%;
        max-width: 440px;
        padding: 48px 42px 38px;
        position: relative;
        z-index: 1;
        background: rgba(255, 255, 255, .88);
        border: 1px solid #f0d8e2;
        border-radius: 25px;
        box-shadow: 0 18px 60px rgba(139, 83, 107, .12);
        text-align: center;
        backdrop-filter: blur(12px);
        animation: pm-login-appear .65s ease both;
      }

      @keyframes pm-login-appear {
        from {
          opacity: 0;
          transform: translateY(18px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .pm-login-flower {
        width: 62px;
        height: 62px;
        margin: 0 auto 19px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        background: #fff0f5;
        color: #c77d9b;
        font-size: 30px;
      }

      .pm-login-brand {
        display: inline-block;
        color: #9e617d;
        text-decoration: none;
        font-family: 'Playfair Display', serif;
        font-size: 19px;
        font-weight: 700;
        letter-spacing: 2px;
      }

      .pm-login-eyebrow {
        display: block;
        margin-top: 29px;
        color: #bd829c;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 3px;
      }

      .pm-login-card h1 {
        margin: 10px 0 9px;
        color: #593d4b;
        font-family: 'Playfair Display', serif;
        font-size: clamp(34px, 8vw, 42px);
        font-weight: 500;
      }

      .pm-login-description {
        margin: 0 0 30px;
        color: #987d89;
        font-size: 13px;
        line-height: 1.7;
      }

      .pm-login-form {
        text-align: left;
      }

      .pm-login-form label {
        display: block;
        margin: 18px 0 8px;
        color: #684c5a;
        font-size: 12px;
        font-weight: 700;
      }

      .pm-login-form input {
        width: 100%;
        min-height: 49px;
        padding: 13px 15px;
        border: 1px solid #ead5df;
        border-radius: 11px;
        outline: none;
        background: #fffafd;
        color: #573d49;
        font: inherit;
        font-size: 13px;
        transition: border-color .2s, box-shadow .2s;
      }

      .pm-login-form input:focus {
        border-color: #c987a4;
        box-shadow: 0 0 0 3px rgba(201, 135, 164, .13);
      }

      .pm-login-form input::placeholder {
        color: #c1aeb8;
      }

      .pm-login-submit {
        width: 100%;
        min-height: 50px;
        margin-top: 26px;
        border: none;
        border-radius: 12px;
        background: linear-gradient(135deg, #c987a4, #ad6f8d);
        color: white;
        font: inherit;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        box-shadow: 0 7px 18px rgba(173, 111, 141, .2);
        transition: transform .2s, box-shadow .2s, opacity .2s;
      }

      .pm-login-submit:hover {
        transform: translateY(-2px);
        box-shadow: 0 10px 22px rgba(173, 111, 141, .27);
      }

      .pm-login-submit:active {
        transform: scale(.98);
      }

      .pm-login-submit:disabled {
        cursor: wait;
        opacity: .65;
        transform: none;
      }

      .pm-login-message {
        min-height: 18px;
        margin: 14px 0 0;
        color: #b34f70;
        font-size: 12px;
        line-height: 1.5;
        overflow-wrap: anywhere;
      }

      .pm-login-back {
        display: inline-block;
        margin-top: 24px;
        color: #a8758d;
        text-decoration: none;
        font-size: 12px;
        transition: color .2s;
      }

      .pm-login-back:hover {
        color: #75465e;
      }

      .pm-login-footer {
        margin-top: 30px;
        color: #c2a9b5;
        font-size: 10px;
        letter-spacing: 1px;
      }

      @media (max-width: 480px) {
        .pm-login-card {
          padding: 39px 25px 30px;
          border-radius: 20px;
        }

        .pm-login-decoration {
          font-size: 65px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .pm-login-card {
          animation: none;
        }

        .pm-login-submit,
        .pm-login-form input {
          transition: none;
        }
      }
    </style>

    <main class="pm-login-page">
      <span class="pm-login-decoration one">✿</span>
      <span class="pm-login-decoration two">❀</span>

      <section class="pm-login-card">
        <div class="pm-login-flower">✿</div>

        <a href="/author/" class="pm-login-brand">
          P. PAIN MANUNULAT
        </a>

        <span class="pm-login-eyebrow">PRIVATE AUTHOR SPACE</span>

        <h1>Welcome back.</h1>

        <p class="pm-login-description">
          Every story begins with a thought.<br>
          Continue creating yours.
        </p>

        <form id="admin-login-form" class="pm-login-form">
          <label for="email">Email address</label>
          <input
            id="email"
            type="email"
            placeholder="Your administrator email"
            autocomplete="username"
            required
          >

          <label for="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Enter your password"
            autocomplete="current-password"
            required
          >

          <button
            type="submit"
            id="login-button"
            class="pm-login-submit"
          >
            Sign in to dashboard
          </button>

          <p
            id="login-message"
            class="pm-login-message"
            role="status"
            aria-live="polite"
          ></p>
        </form>

        <a href="/author/" class="pm-login-back">
          ← Back to website
        </a>

        <div class="pm-login-footer">
          REWRITE THE UNWANTED.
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

    const email = app.querySelector('#email').value.trim();
    const password = app.querySelector('#password').value;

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
        error.message || 'Unable to sign in. Please try again.';

      button.disabled = false;
      button.textContent = 'Sign in to dashboard';
    }
  });
}
