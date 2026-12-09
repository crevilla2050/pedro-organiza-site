(() => {
  const widget = document.querySelector('[data-releases]');
  if (!widget) return;
  const messages = {
    en: { empty: 'No website releases have been published yet.', error: 'Releases could not be loaded. View them on GitHub.', date: 'Published' },
    es: { empty: 'Aún no se han publicado versiones del sitio web.', error: 'No se pudieron cargar las versiones. Consúltalas en GitHub.', date: 'Publicada' },
    de: { empty: 'Für die Website wurden noch keine Releases veröffentlicht.', error: 'Releases konnten nicht geladen werden. Auf GitHub ansehen.', date: 'Veröffentlicht' }
  };
  const lang = document.documentElement.lang;
  const copy = messages[lang] || messages.en;
  const status = widget.querySelector('[data-release-status]');
  const list = widget.querySelector('[data-release-list]');
  fetch('https://api.github.com/repos/crevilla2050/pedro-organiza-site/releases?per_page=5', { headers: { Accept: 'application/vnd.github+json' } })
    .then(response => { if (!response.ok) throw new Error('GitHub unavailable'); return response.json(); })
    .then(releases => {
      if (!Array.isArray(releases)) throw new Error('Unexpected response');
      if (!releases.length) { status.textContent = copy.empty; return; }
      status.textContent = '';
      releases.slice(0, 5).forEach(release => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        const url = new URL(release.html_url);
        if (url.origin !== 'https://github.com' || !url.pathname.startsWith('/crevilla2050/pedro-organiza-site/releases/')) return;
        link.href = url.href;
        link.textContent = release.name || release.tag_name;
        item.append(link);
        if (release.published_at) {
          const date = new Date(release.published_at);
          if (!Number.isNaN(date.valueOf())) item.append(` · ${copy.date} ${new Intl.DateTimeFormat(lang, { dateStyle: 'medium' }).format(date)}`);
        }
        list.append(item);
      });
      if (!list.children.length) status.textContent = copy.empty;
    })
    .catch(() => { status.textContent = copy.error; });
})();
