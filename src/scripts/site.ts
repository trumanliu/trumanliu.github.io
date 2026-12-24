const theme = document.querySelector<HTMLButtonElement>('#theme')!;
const menu = document.querySelector<HTMLButtonElement>('#menu')!;
const header = document.querySelector('header')!;
const dialog = document.querySelector('dialog')!;
const input = dialog.querySelector('input')!;
const status = dialog.querySelector('[role="status"]')!;
const results = dialog.querySelector('#results')!;

function setMenu(open: boolean) {
  header.classList.toggle('expanded', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('use')!.setAttribute('href', open ? '#i-close' : '#i-bars');
}
menu.addEventListener('click', () => setMenu(!header.classList.contains('expanded')));
document.addEventListener('click', e => {
  if (!e.composedPath().includes(menu)) setMenu(false);
});

function markHomeSection() {
  if (location.pathname !== '/') return;
  const current = location.hash === '#posts' ? '/#posts' : '/';
  document.querySelectorAll<HTMLAnchorElement>('#navigation a').forEach(a => {
    if (a.getAttribute('href') === current) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}
window.addEventListener('hashchange', markHomeSection);
markHomeSection();

theme.addEventListener('click', () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('carbon-theme', root.dataset.theme); } catch {}
});

type Hit = { title: string; url: string; date: string };
type Result = { data(): Promise<{url: string; meta: {title: string; date: string}}> };
let index: Promise<Hit[]> | undefined;
let revision = 0;

async function search(query: string) {
  index ??= fetch('/search.json').then(response => {
    if (!response.ok) throw Error('Index unavailable');
    return response.json();
  });
  const posts = await index;
  if (!query) return posts;
  const matches = posts.filter(p => p.title.toLowerCase().includes(query));
  if (import.meta.env.DEV) return matches;

  const file = '/pagefind/pagefind.js';
  const pagefind = await import(/* @vite-ignore */ file);
  const { results }: { results: Result[] } = await pagefind.search(query);
  for (const item of await Promise.all(results.map(r => r.data()))) {
    if (!matches.some(p => decodeURI(item.url) === p.url)) {
      matches.push({url: item.url, title: item.meta.title, date: item.meta.date});
    }
  }
  return matches;
}

async function showResults() {
  const id = ++revision;
  results.replaceChildren();
  status.textContent = '正在搜索…';
  try {
    const hits = await search(input.value.trim().toLowerCase());
    if (id !== revision) return;
    status.textContent = hits.length ? '共 ' + hits.length + ' 篇文章' : '没有找到匹配的文章';
    for (const hit of hits) {
      const link = document.createElement('a');
      const date = document.createElement('time');
      const title = document.createElement('strong');
      date.textContent = hit.date;
      title.textContent = hit.title;
      link.href = hit.url;
      link.className = 'line';
      link.append(date, title);
      results.append(link);
    }
  } catch {
    if (id !== revision) return;
    index = undefined;
    status.textContent = '搜索暂时不可用，请检查网络或前往归档。';
  }
}

function openSearch() {
  input.value = '';
  dialog.showModal();
  input.focus();
  showResults();
}
document.querySelector('#open')!.addEventListener('click', openSearch);
document.querySelector('#close')!.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', e => {
  const b = dialog.getBoundingClientRect();
  if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) dialog.close();
});
input.addEventListener('input', showResults);
input.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.isComposing) results.querySelector('a')?.click();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') setMenu(false);
  if (!dialog.open && (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key === 'k'))) {
    e.preventDefault();
    openSearch();
  }
});

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch(() => console.warn('无法启用离线阅读'));
}
