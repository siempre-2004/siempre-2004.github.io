'use strict';
// Explicit language links take priority over a visitor's saved choice.
(() => {
  const key = 'zh-portfolio-language';
  const requested = new URLSearchParams(location.search).get('lang');
  const defaultLanguage = document.documentElement.dataset.defaultLanguage;
  let language = defaultLanguage || 'en';
  if (!defaultLanguage) {
    try { if (localStorage.getItem(key) === 'zh') language = 'zh'; } catch {}
  }
  if (requested === 'zh' || requested === 'en') language = requested;
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
  window.portfolioLanguage = {
    save(lang) {
      try { localStorage.setItem(key, lang); } catch {}
      const url = new URL(location.href);
      if (defaultLanguage || url.searchParams.has('lang')) {
        url.searchParams.set('lang', lang);
        history.replaceState(history.state, '', url);
      }
    }
  };
})();
