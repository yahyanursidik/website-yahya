import { isLanguage, portfolioCount, translate } from '../i18n';

function normalize(value: string) {
  return value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[’']/g, '').trim();
}

const categoryLinks: Record<string, string> = {
  '#karya': 'all',
  '#sistem': 'digital',
  '#portfolio-website': 'website',
  '#portfolio-experiment': 'experiment',
  '#portfolio-platform': 'platform',
  '#buku': 'book'
};

export function initializeCarousel(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('[data-carousel-track]')!;
  const items = Array.from(track.querySelectorAll<HTMLElement>('[data-work]'));
  const previous = root.querySelector<HTMLButtonElement>('[data-carousel-previous]')!;
  const next = root.querySelector<HTMLButtonElement>('[data-carousel-next]')!;
  const position = root.querySelector<HTMLElement>('[data-position]')!;
  const status = root.querySelector<HTMLElement>('[data-status]')!;
  const pages = root.querySelector<HTMLElement>('.pages')!;
  const empty = root.querySelector<HTMLElement>('.catalog-empty')!;
  const search = root.querySelector<HTMLInputElement>('input[type="search"]')!;
  const views = root.querySelectorAll<HTMLButtonElement>('[data-view-mode]');
  const filters = root.querySelectorAll<HTMLButtonElement>('[data-filter]');
  const reset = root.querySelector<HTMLButtonElement>('[data-clear]')!;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pageSize = 8;
  let category = 'all';
  let page = 0;
  let matches = items;

  const text = items.map(item => normalize(Array.from(item.querySelectorAll<HTMLElement>('dialog [data-i18n-id], .kind span'))
    .map(({ dataset }) => [
      dataset.i18nId, dataset.i18nEn, translate('', dataset.i18nEn || '', 'ar', dataset.i18nAr)
    ].join(' ')).join(' ')));

  function render() {
    const lang = document.documentElement.lang;
    const locale = isLanguage(lang) ? lang : 'id';
    const numbers = new Intl.NumberFormat(locale === 'ar' ? 'ar-u-nu-arab' : locale);
    for (const counter of root.querySelectorAll<HTMLElement>('[data-count]')) {
      counter.textContent = numbers.format(Number(counter.dataset.count));
    }
    const count = Math.ceil(matches.length / pageSize);
    page = Math.max(0, Math.min(page, count - 1));
    const start = page * pageSize;
    const visible = new Set(matches.slice(start, start + pageSize));
    for (const item of items) item.hidden = !visible.has(item);
    track.hidden = matches.length === 0;
    empty.hidden = matches.length > 0;
    pages.hidden = count < 2;
    previous.disabled = page === 0;
    next.disabled = page >= count - 1;
    position.textContent = `${numbers.format(page + 1)} / ${numbers.format(count)}`;
    const range = visible.size === 1 ? numbers.format(start + 1)
      : `${numbers.format(start + 1)}–${numbers.format(start + visible.size)}`;
    status.textContent = !matches.length ? portfolioCount(0, items.length, locale)
      : matches.length === 1 ? (locale === 'ar' ? 'عمل واحد' : locale === 'en' ? '1 work' : '1 karya')
      : locale === 'ar' ? `${range} من ${numbers.format(matches.length)} عملاً`
      : locale === 'en' ? `${range} of ${numbers.format(matches.length)} works`
      : `${range} dari ${numbers.format(matches.length)} karya`;
  }

  function filter() {
    const words = normalize(search.value).split(/\s+/);
    matches = items.filter((item, index) => {
      const included = category === 'all' || category === item.dataset.work ||
        (category === 'digital' && item.dataset.work !== 'book');
      return included && words.every(word => text[index].includes(word));
    });
    for (const filter of filters) {
      filter.setAttribute('aria-pressed', String(filter.dataset.filter === category));
      if (filter.dataset.filter === 'digital') filter.hidden = category !== 'digital';
    }
    page = 0;
    render();
  }

  function goTo(target: number) {
    if (target < 0 || target * pageSize >= matches.length || page === target) return;
    page = target;
    render();
    track.focus({ preventScroll: true });
    const instant = reducedMotion.matches || document.documentElement.hasAttribute('data-motion');
    root.closest('section')?.scrollIntoView({ block: 'start', behavior: instant ? 'instant' : 'smooth' });
  }

  function choose(key: string) {
    category = key;
    filter();
    const hash = Object.keys(categoryLinks).find(hash => categoryLinks[hash] === key);
    if (hash) history.replaceState(null, '', hash);
  }
  for (const button of filters) {
    button.addEventListener('click', () => choose(button.dataset.filter!));
  }
  for (const button of views) {
    button.addEventListener('click', () => {
      root.dataset.view = button.dataset.viewMode;
      for (const view of views) view.setAttribute('aria-pressed', String(view === button));
    });
  }
  search.addEventListener('input', filter);
  reset.addEventListener('click', () => {
    search.value = '';
    choose('all');
    search.focus();
  });
  previous.addEventListener('click', () => goTo(page - 1));
  next.addEventListener('click', () => goTo(page + 1));
  const direction = () => document.documentElement.dir === 'rtl' ? -1 : 1;
  track.addEventListener('keydown', event => {
    if (event.target instanceof Element && event.target.closest('dialog')) return;
    if (event.key === 'Home') goTo(0);
    else if (event.key === 'End') goTo(Math.ceil(matches.length / pageSize) - 1);
    else if (event.key === 'ArrowRight') goTo(page + direction());
    else if (event.key === 'ArrowLeft') goTo(page - direction());
    else return;
    event.preventDefault();
  });

  let start: Touch | undefined;
  track.addEventListener('touchstart', event => {
    if (event.target instanceof Element && event.target.closest('dialog')) return;
    start = event.touches.length === 1 ? event.touches[0] : undefined;
  }, { passive: true });
  track.addEventListener('touchend', event => {
    if (!start) return;
    const dx = start.clientX - event.changedTouches[0].clientX;
    const dy = start.clientY - event.changedTouches[0].clientY;
    start = undefined;
    if (Math.abs(dx) > 64 && Math.abs(dx) > Math.abs(dy) * 2) goTo(page + Math.sign(dx) * direction());
  }, { passive: true });

  function syncHash() {
    category = categoryLinks[location.hash] ?? category;
    if (categoryLinks[location.hash]) search.value = '';
    filter();
    if (location.hash !== '#karya' && categoryLinks[location.hash]) {
      root.closest('section')?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }
  window.addEventListener('hashchange', () => {
    if (categoryLinks[location.hash]) syncHash();
  });
  window.addEventListener('site-language-change', render);
  syncHash();
}
