
const sidebarStyles = `
  :root { --sidebar-width: 250px; }

  body { padding-left: var(--sidebar-width); }

  .pink-sidebar {
    position: fixed;
    inset: 0 auto 0 0;
    width: var(--sidebar-width);
    height: 100dvh;
    z-index: 1000;
    padding: 30px 18px;
    display: flex;
    flex-direction: column;
    background: linear-gradient(180deg, #fff0f6, #ffe1ed);
    border-right: 1px solid #f8c9dc;
    box-shadow: 5px 0 25px rgba(190,105,145,.08);
    overflow-y: auto;
    transition: transform .3s ease;
  }

  .sidebar-brand {
    text-align: center;
    padding: 10px 5px 28px;
  }

  .sidebar-brand-icon {
    font-size: 30px;
    color: #e979a7;
    margin-bottom: 8px;
  }

  .sidebar-brand-name {
    font-family: 'Playfair Display', serif;
    font-size: 21px;
    font-weight: 700;
    color: #a94f76;
    letter-spacing: 1px;
  }

  .sidebar-brand-tagline {
    font-size: 10px;
    color: #a97990;
    margin-top: 5px;
    letter-spacing: 1px;
  }

  .sidebar-label {
    color: #bd819c;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 2px;
    padding: 12px 13px 9px;
    text-transform: uppercase;
  }

  .sidebar-links {
    display: flex;
    flex-direction: column;
    gap: 7px;
  }

  .sidebar-link {
    display: flex;
    align-items: center;
    gap: 13px;
    padding: 12px 14px;
    border-radius: 14px;
    color: #805568;
    font-size: 13px;
    font-weight: 600;
    text-decoration: none;
    transition: all .25s ease;
  }

  .sidebar-link:hover {
    background: rgba(255,255,255,.75);
    color: #c85f8d;
    transform: translateX(4px);
  }

  .sidebar-link.active {
    background: #f28cb5;
    color: white;
    box-shadow: 0 5px 14px rgba(220,110,155,.2);
  }

  .sidebar-icon {
    width: 21px;
    text-align: center;
    font-size: 17px;
  }

  .sidebar-bottom {
    margin-top: auto;
    padding-top: 25px;
  }

  .sidebar-note {
    background: rgba(255,255,255,.65);
    border: 1px solid #f7d2e1;
    border-radius: 16px;
    padding: 15px;
    text-align: center;
    color: #a97990;
    font-family: 'Playfair Display', serif;
    font-size: 13px;
    line-height: 1.6;
  }

  .sidebar-note span {
    display: block;
    font-size: 20px;
    margin-bottom: 5px;
  }

  .sidebar-toggle {
    display: none;
    position: fixed;
    top: 14px;
    left: 14px;
    z-index: 1100;
    width: 43px;
    height: 43px;
    border: 1px solid #f5c5d9;
    border-radius: 13px;
    background: #fff0f6;
    color: #a94f76;
    font-size: 21px;
    cursor: pointer;
    box-shadow: 0 4px 14px rgba(190,105,145,.12);
  }

  .sidebar-overlay { display: none; }

  @media (max-width: 850px) {
    body { padding-left: 0; }

    .pink-sidebar {
      transform: translateX(-105%);
      width: 270px;
    }

    .pink-sidebar.open {
      transform: translateX(0);
    }

    .sidebar-toggle { display: block; }

    .sidebar-overlay.visible {
      display: block;
      position: fixed;
      inset: 0;
      z-index: 990;
      background: rgba(90,45,65,.25);
      backdrop-filter: blur(2px);
    }
  }
`;

function mountSidebar(activePage = 'home') {
  if (document.querySelector('.pink-sidebar')) return;

  const style = document.createElement('style');
  style.textContent = sidebarStyles;
  document.head.appendChild(style);

  const items = [
    { id: 'home', icon: '⌂', label: 'Home', url: '/author/' },
    { id: 'library', icon: '♡', label: 'Library', url: '/author/library/' },
    { id: 'reader', icon: '✿', label: 'Reader', url: '/author/reader-dashboard/' },
    { id: 'bookmarks', icon: '⚑', label: 'Bookmarks', url: '/author/bookmarks/' },
    { id: 'about', icon: '✧', label: 'About', url: '/author/#about' },
    { id: 'announcements', icon: '✉', label: 'Announcements', url: '/author/#announcements' }
  ];

  const sidebar = document.createElement('aside');
  sidebar.className = 'pink-sidebar';

  sidebar.innerHTML = `
    <div class="sidebar-brand">
      <div class="sidebar-brand-icon">୨୧</div>
      <div class="sidebar-brand-name">PAIN MANUNULAT</div>
      <div class="sidebar-brand-tagline">REWRITE THE UNWANTED</div>
    </div>

    <div class="sidebar-label">Your Reading Room</div>

    <nav class="sidebar-links">
      ${items.map(item => `
        <a
          class="sidebar-link ${activePage === item.id ? 'active' : ''}"
          href="${item.url}"
        >
          <span class="sidebar-icon">${item.icon}</span>
          <span>${item.label}</span>
        </a>
      `).join('')}
    </nav>

    <div class="sidebar-bottom">
      <div class="sidebar-note">
        <span>🌷</span>
        Every story deserves<br>a place to bloom.
      </div>
    </div>
  `;

  const toggle = document.createElement('button');
  toggle.className = 'sidebar-toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-label', 'Open navigation');
  toggle.setAttribute('aria-expanded', 'false');
  toggle.textContent = '☰';

  const overlay = document.createElement('div');
  overlay.className = 'sidebar-overlay';

  document.body.prepend(overlay);
  document.body.prepend(sidebar);
  document.body.appendChild(toggle);

  function closeSidebar() {
    sidebar.classList.remove('open');
    overlay.classList.remove('visible');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = '☰';
  }

  toggle.addEventListener('click', () => {
    const isOpen = sidebar.classList.toggle('open');

    overlay.classList.toggle('visible', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.textContent = isOpen ? '×' : '☰';
  });

  overlay.addEventListener('click', closeSidebar);

  sidebar.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeSidebar);
  });
}

/* Automatically identify the current page. */

const path = window.location.pathname;

let activePage = 'home';

if (path.includes('/library')) activePage = 'library';
else if (path.includes('/reader')) activePage = 'reader';
else if (path.includes('/bookmarks')) activePage = 'bookmarks';

mountSidebar(activePage);
         
