
import './style.css';
import { supabase } from './config/supabase.js';
import { renderAdminLogin } from './admin/login.js';
import { renderDashboard } from './admin/dashboard.js';
import { renderWorks } from './admin/works.js';
import { renderWorkEditor } from './admin/work-editor.js';
import { renderChapters } from './admin/chapters.js';
import { renderChapterEditor } from './admin/chapter-editor.js';
import { renderProfile } from './admin/profile.js';
import { renderReviews } from './admin/reviews.js';
import { renderAnnouncements } from './admin/announcements.js';
import { renderLibrary } from './pages/library.js';
import { renderStory } from './pages/story.js';
import { renderReader } from './pages/reader.js';
import { renderAbout } from './pages/about.js';
import { renderContact } from './pages/contact.js';

const app = document.querySelector('#app');
const path = window.location.pathname.replace(/\/+$/, '') || '/';

async function startApp() {

  if (path === '/admin/profile') {
    await renderProfile(app, supabase);
    return;
  }

  if (path === '/admin') {
    await renderAdminLogin(app, supabase);
    return;
  }

  if (path === '/admin/dashboard') {
    await renderDashboard(app, supabase);
    return;
  }

  if (path === '/admin/works') {
    await renderWorks(app, supabase);
    return;
  }

  if (
    path === '/admin/works/new' ||
    path === '/admin/works/edit'
  ) {
    await renderWorkEditor(app, supabase);
    return;
  }

  if (path === '/admin/chapters') {
    await renderChapters(app, supabase);
    return;
  }

  if (
    path === '/admin/chapters/new' ||
    path === '/admin/chapters/edit'
  ) {
    await renderChapterEditor(app, supabase);
    return;
  }

  if (path === '/admin/reviews') {
    await renderReviews(app, supabase);
    return;
  }

  if (path === '/admin/announcements') {
    await renderAnnouncements(app, supabase);
    return;
  }

  if (path === '/library') {
    await renderLibrary(app, supabase);
    return;
  }

  if (path === '/story') {
    await renderStory(app, supabase);
    return;
  }

  if (path === '/read') {
    await renderReader(app, supabase);
    return;
  }

  if (path === '/about') {
  await renderAbout(app, supabase);
  return;
  }

  if (path === '/contact') {
  await renderContact(app, supabase);
  return;
  }

  // FALLBACK HOMEPAGE
  renderHome();
}

function renderHome() {
  app.innerHTML = `
    <header class="navbar">
      <a href="#home" class="brand">
        <span class="brand-icon">P.</span>
        <span>PAIN <strong>MANUNULAT</strong></span>
      </a>

      <nav class="nav-links">
        <a href="#home">Home</a>
        <a href="#library">Library</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
      </nav>

      <a href="#library" class="nav-button">Explore stories ↗</a>
    </header>

    <main>
      <section class="hero" id="home">
        <div class="hero-content">
          <span class="eyebrow">A LITTLE SPACE FOR BIG FEELINGS</span>
          <h1>Some stories are<br>meant to be <em>felt.</em></h1>
          <p>
            A home for stories, poetry, and the words
            we sometimes find difficult to say.
          </p>

          <div class="hero-actions">
            <a href="#library" class="primary-button">Discover stories ↗</a>
            <a href="#about" class="secondary-button">Meet the author</a>
          </div>

          <div class="hero-note">
            <span>♡</span>
            Written with feeling. Shared with purpose.
          </div>
        </div>

        <div class="hero-art">
          <div class="art-decoration decoration-one">✳</div>
          <div class="art-decoration decoration-two">♡</div>

          <div class="book-card">
            <span class="book-small">A COLLECTION OF WORDS</span>
            <div class="book-flower">✿</div>
            <h2>Between<br>the Lines</h2>
            <p>Every feeling has a story.</p>
            <span class="book-author">PAIN MANUNULAT</span>
          </div>

          <span class="art-caption">Stories that stay with you.</span>
        </div>
      </section>

      <section class="intro-section" id="about">
        <div class="section-label">A NOTE FROM THE AUTHOR</div>
        <h2>Welcome to my little<br><em>corner of words.</em></h2>
        <p>
          PAIN MANUNULAT is a literary space for stories that
          explore emotions, experiences, imagination, and
          everything in between.
        </p>
        <a href="#contact" class="text-link">Get to know this space ↗</a>
      </section>

      <section class="library-section" id="library">
        <div class="section-heading">
          <div>
            <span class="eyebrow">THE READING ROOM</span>
            <h2>Explore the <em>library.</em></h2>
          </div>
          <span class="library-count">COMING TO LIFE ♡</span>
        </div>

        <div class="empty-library">
          <span class="empty-icon">✿</span>
          <h3>Every book begins with a page.</h3>
          <p>New stories and chapters will find their home here.</p>
        </div>
      </section>

      <section class="quote-section">
        <span>“</span>
        <h2>Rewrite the Unwanted.</h2>
        <p>Because even the quietest words deserve a place to exist.</p>
      </section>

      <section class="contact-section" id="contact">
        <span class="eyebrow">LET'S CONNECT</span>
        <h2>Words bring us <em>together.</em></h2>
        <p>Have something to share? We'd love to hear from you.</p>
        <a href="mailto:hello@painmanunulat.com" class="primary-button">
          Get in touch ↗
        </a>
        <small>Contact email will be configurable in the admin settings.</small>
      </section>
    </main>

    <footer class="footer">
      <a href="#home" class="brand">
        <span class="brand-icon">P.</span>
        <span>PAIN <strong>MANUNULAT</strong></span>
      </a>
      <p>© ${new Date().getFullYear()} PAIN MANUNULAT. Made with ♡ and words.</p>
      <a href="#home">Back to top ↑</a>
    </footer>
  `;
}

startApp().catch((error) => {
  console.error('Application startup error:', error);

  app.innerHTML = `
    <main style="padding:40px;text-align:center">
      <h2>Something went wrong.</h2>
      <p>Please refresh the page or try again later.</p>
    </main>
  `;
});
  
