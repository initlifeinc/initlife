(() => {
  const en = document.documentElement.lang === 'en';
  const journal = document.documentElement.hasAttribute('data-personal-card');
  const home = en ? '/en/' : '/';
  const alternate = document.querySelector('link[hreflang="' + (en ? 'zh-CN' : 'en') + '"]');
  const language = alternate
    ? '<a class="language-link" href="' + new URL(alternate.href).pathname + '" lang="' + (en ? 'zh-CN' : 'en') + '">' + (en ? '中文' : 'EN') + '</a>'
    : '';
  const card = !!document.querySelector('.card-main');
  const blog = home + 'journal.html';
  // Keep bookmarks to categories and posts on the former journal homepage.
  if (card && /^#(all|life|work|diary|photos|homepage|search|android-save|harmony-tabs|watch|mac-unlock|icloud|local-first)$/.test(location.hash)) {
    location.replace(blog + location.hash);
    return;
  }
  const archive = location.pathname.endsWith('/blog.html');
  const header = document.querySelector('[data-site-header]');
  if (header) header.innerHTML = `
    <div class="${journal ? 'card-header frame' : 'shell nav-wrap'}">
      <a class="${journal ? 'card-brand' : 'brand'}" href="${home}" aria-label="InitLife ${en ? 'home' : '个人主页'}">
        <img class="${journal ? 'card-brand-mark' : 'brand-mark'}" src="/assets/initlife-logo.png?v=20261021-transparent" width="30" height="30" alt="${en ? 'InitLife IL logo' : 'InitLife IL 标志'}">
        <span>InitLife</span>
      </a>
      <nav aria-label="${en ? 'Main navigation' : '主导航'}">
        <a href="${blog}" ${journal && !card && !archive ? 'aria-current="page"' : ''}>${en ? 'Blog' : '博客'}</a>
        ${journal && !card ? `<a href="${home}blog.html" ${archive ? 'aria-current="page"' : ''}>${en ? 'Archive' : '归档'}</a>` : ''}
        ${language}
        <a class="message-link" href="mailto:initlifeltd@gmail.com">${card ? (en ? 'Email me' : '给我留言') : (en ? 'Email' : '留言')}</a>
      </nav>
    </div>`;
  const switcher = header?.querySelector('.language-link');
  const categories = [...document.querySelectorAll('[data-category]')];
  const posts = [...document.querySelectorAll('[data-kind]')];
  const update = () => {
    if (switcher) switcher.hash = location.hash;
    if (!categories.length) return;
    const hash = location.hash.slice(1);
    const selected = categories.find(link => link.dataset.category === hash) || categories[0];
    for (const link of categories) {
      if (link === selected) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    const kind = selected.dataset.category;
    for (const post of posts) post.hidden = kind !== 'all' && post.dataset.kind !== kind;
    for (const group of document.querySelectorAll('.archive section')) {
      group.hidden = !group.querySelector('[data-kind]:not([hidden])');
    }
    for (const link of document.querySelectorAll('.browse, .card-header nav a:not(.message-link):not(.language-link)')) {
      link.hash = kind === 'all' ? '' : kind;
    }
  };
  for (const link of categories) {
    link.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      update();
    });
  }
  window.addEventListener('hashchange', update);
  update();
  document.querySelectorAll('[data-year]').forEach(node => {
    node.textContent = String(new Date().getFullYear());
  });
})();
