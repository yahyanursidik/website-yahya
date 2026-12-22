import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const home = readFileSync(new URL('../src/pages/index.astro', import.meta.url), 'utf8');
const projects = home.split('const systems: PortfolioItem[] = ')[1].split('\n];')[0];
const entries = runInNewContext(projects + ']');
const data = home.match(/\{\s*label: 'Aplikasi dokumen - PDF ke EPUB',[\s\S]*?\n  \}/)?.[0];

test('Ayah Bercerita uses the supplied homepage and has an accessible preview', () => {
  const matches = entries.filter(entry => entry.title === 'Ayah Bercerita');
  assert.equal(matches.length, 1);
  assert.equal(matches[0].link, 'https://www.ayahbercerita.my.id/');
  assert.equal(matches[0].external, true);
  for (const project of entries) {
    assert.ok(project.imageAlt && project.imageAltEn, project.title);
    assert.ok(existsSync(new URL(`../public${project.imageUrl}`, import.meta.url)), project.title);
  }
});

test('the new and refreshed projects have distinct previews and the right destinations', () => {
  const expected = [
    ['Hijaiyah Play', '/hijaiyah/', 'experiment', 'hijaiyah-play.png'],
    ['TSL Gemilang Senja', 'https://gemilangsenja.my.id/', 'website', 'gemilang-senja.png'],
    ['Kajian Ustadz Abu Haidar', 'https://abuhaidarassundawy.id/', 'website', 'kajian-ustadz-abu-haidar.png'],
    ["Ma'had Al Khaqani", 'https://www.mahadalkhaqani.my.id/', 'website', 'mahad-al-khaqani.png'],
    ['Sistem Informasi Akademik Sekolah Tarbiyah Sunnah Bandung', 'https://hub.tslabschool.sch.id/access', 'platform', 'sistem-informasi-tsl-lab-school.png'],
    ["Sistem Informasi Akademik Ma'had Tarbiyah Sunnah", 'https://hub.mahadtarbiyahsunnah.com/login/spmb', 'platform', 'sistem-informasi-mahad-tarbiyah-sunnah.png']
  ];
  for (const [title, link, category, image] of expected) {
    const matches = entries.filter(item => item.link === link || item.title === title);
    assert.equal(matches.length, 1, title);
    const [entry] = matches;
    assert.equal(entry.title, title);
    assert.equal(entry.link, link);
    assert.equal(entry.external, link.startsWith('https://'));
    assert.equal(entry.portfolioGroup ?? 'website', category);
    assert.equal(entry.imageUrl, '/images/portfolio/' + image);
  }
});

test('academic portals replace their old root links without removing the two public school sites', () => {
  for (const host of ['tslabschool.sch.id', 'mahadtarbiyahsunnah.com']) {
    const portal = entries.filter(item => item.link.startsWith('https://hub.' + host + '/'));
    assert.equal(portal.length, 1, host);
    assert.ok(entries.some(item => item.link === 'https://' + host + '/'), host);
  }
  const admissions = entries.find(item => item.link.endsWith('/login/spmb'));
  assert.match(admissions.action, /SPMB/);
  assert.match(admissions.actionEn, /SPMB/);
});

test('learning shortcuts keep the requested order, links, logos and tab behavior', () => {
  const source = home.split('const appShortcuts = ')[1].split('\n];')[0];
  const shortcuts = runInNewContext(source + ']', {
    projects: entries,
    hijaiyah: entries.find(item => item.link === '/hijaiyah/'),
    pahamHitungLogo: 'pahamhitung-logo.png'
  });
  assert.deepEqual(Array.from(shortcuts, ({ app, logo }) => [app.title, app.link, app.external, logo]), [
    ['Juz Amma', 'https://juzamma.yahyanursidik.my.id/', true, '/images/juz-amma.ico'],
    ['Hijaiyah Play', '/hijaiyah/', false, '/pratinjau/perahu.webp'],
    ['PahamHitung', 'https://hitung.yahyanursidik.my.id/', true, 'pahamhitung-logo.png']
  ]);
  assert.ok(existsSync(new URL('../public/images/juz-amma.ico', import.meta.url)));
  assert.ok(existsSync(new URL('../src/assets/pahamhitung-logo.png', import.meta.url)));
  assert.equal(entries.filter(item => item.title === 'PahamHitung').length, 1);
});

test('direct app links precede the catalog controls and stay out of the biography', () => {
  const opening = home.split('<section id="karya"')[1].split('<Carousel')[0];
  assert.match(opening, /<a [^>]*href=\{app\.link\}[^>]*hreflang="id"/);
  assert.match(opening, /target=\{app\.external \? '_blank' : undefined\}/);
  assert.match(opening, /<PlayIcon name="play"/);
  const about = home.split('<section id="tentang"')[1].split('</section>')[0];
  assert.doesNotMatch(about, /hijaiyah|app-shortcuts/i);
});

test('ArabicReflow is listed with a screenshot, without a premature visit link', () => {
  assert.ok(data, 'ArabicReflow portfolio entry must exist');
  const entry = runInNewContext(`(${data})`);
  assert.equal(entry.link, '');
  assert.equal(entry.external, false);
  assert.equal(entry.portfolioGroup, 'experiment');
  assert.equal(entry.action, 'Segera hadir');
  assert.match(entry.copy, /Arab dan Latin/);
  assert.match(entry.copyEn, /Arabic and Latin/);
  assert.ok(existsSync(new URL(`../public${entry.imageUrl}`, import.meta.url)));
  assert.match(home, /\{item\.link \? \(/, 'Unpublished entries must not render an empty anchor');
});

test('the laboratory book uses the supplied replacement cover', () => {
  const cover = '/images/books/pengelolaan-pengembangan-laboratorium-virtual.jpg';
  assert.ok(home.includes(`coverUrl: '${cover}'`));
  assert.ok(existsSync(new URL(`../public${cover}`, import.meta.url)));
});

test('Tsufuk Indonesia is a linked platform covering events and learning progress', () => {
  const tsufuk = home.match(/\{\s*label: 'Website & sistem informasi - Lembaga beladiri',[\s\S]*?\n  \}/)?.[0];
  assert.ok(tsufuk, 'Tsufuk Indonesia portfolio entry must exist');
  const entry = runInNewContext(`(${tsufuk})`);
  assert.equal(entry.link, 'https://tsufuk.web.id/');
  assert.equal(entry.external, true);
  assert.equal(entry.portfolioGroup, 'platform');
  assert.match(entry.copy, /event organizer/);
  assert.match(entry.copy, /learning progress/);
  assert.match(entry.copy, /pengembangan dan uji coba/);
  assert.ok(existsSync(new URL(`../public${entry.imageUrl}`, import.meta.url)));
  assert.ok(entry.imageAlt);
  assert.ok(entry.imageAltEn);
});
