(() => {
  const en = document.documentElement.lang === 'en';
  const journal = document.documentElement.hasAttribute('data-personal-card');
  const home = en ? '/en/' : '/';
  const alternate = document.querySelector('link[hreflang="' + (en ? 'zh-CN' : 'en') + '"]');
  const language = alternate
    ? '<a class="language-link" href="' + new URL(alternate.href).pathname + '" lang="' + (en ? 'zh-CN' : 'en') + '">' + (en ? '中文' : 'EN') + '</a>'
    : '';
  const header = document.querySelector('[data-site-header]');
  if (header) header.innerHTML = `
    <div class="${journal ? 'card-header frame' : 'shell nav-wrap'}">
      <a class="${journal ? 'card-brand' : 'brand'}" href="${home}" aria-label="InitLife ${en ? 'home' : '个人主页'}">
        <img class="${journal ? 'card-brand-mark' : 'brand-mark'}" src="/assets/initlife-logo.png?v=20261021-transparent" width="30" height="30" alt="${en ? 'InitLife IL logo' : 'InitLife IL 标志'}">
        <span>InitLife</span>
      </a>
      <nav aria-label="${en ? 'Main navigation' : '主导航'}">
        <a href="${home}blog.html">${en ? 'Journal' : '随笔'}</a>
        ${language}
        <a class="message-link" href="mailto:initlifeltd@gmail.com">${en ? 'Email me' : '给我留言'}</a>
      </nav>
    </div>`;
  const switcher = header?.querySelector('.language-link');
  if (switcher) {
    const syncAnchor = () => { switcher.hash = location.hash; };
    syncAnchor();
    window.addEventListener('hashchange', syncAnchor);
  }
  document.querySelectorAll('[data-year]').forEach(node => {
    node.textContent = String(new Date().getFullYear());
  });
})();
