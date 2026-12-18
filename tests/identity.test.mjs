import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
const colors = Object.fromEntries(
  Array.from(read('tokens.css').matchAll(/--(\w+): (#[0-9a-f]{6});/gi), ([, key, value]) => [key, value])
);

test('the favicon and masthead share the three original strokes and the brand palette', () => {
  const logo = read('public/images/yahya-nursidik.svg');
  const favicon = read('public/favicon.svg');
  const paths = svg => Array.from(svg.matchAll(/<path d="([^"]+)"/g), match => match[1]);
  assert.equal(paths(logo).length, 3);
  assert.deepEqual(paths(favicon), paths(logo));
  for (const svg of [logo, favicon]) {
    for (const name of ['ink', 'brick', 'light']) assert.ok(svg.includes(colors[name]), name);
    assert.doesNotMatch(svg, /<(?:text|script|image)\b/);
  }
  assert.ok(favicon.includes(colors.lontar));
});

function luminance(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(pair => {
    const channel = parseInt(pair, 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}

test('journal text, primary buttons and lesson accents keep sufficient contrast', () => {
  for (const [lighter, darker] of [
    [colors.lontar, colors.ink], [colors.lontar, colors.brick],
    ['#FFFFFF', colors.brick], [colors.light, colors.ink], [colors.earth, colors.ink],
  ]) {
    const ratio = (luminance(lighter) + 0.05) / (luminance(darker) + 0.05);
    assert.ok(ratio >= 4.5, `${lighter} / ${darker} has contrast ${ratio}`);
  }
});

test('reading modes keep a contrast ratio of at least 7 to 1 on the main surfaces', () => {
  const sheet = read('src/display.css');
  function palette(selector) {
    const block = sheet.split(selector + ' {')[1].split('}')[0];
    return Object.fromEntries(
      Array.from(block.matchAll(/--(\w+): (#(?:[0-9a-f]{3}){1,2});/gi), ([, key, value]) =>
        [key, value.length === 4 ? value.replace(/[0-9a-f]/gi, '$&$&') : value])
    );
  }
  const blue = palette('html[data-palette]');
  const high = palette('html[data-contrast]');
  const combined = { ...high, ...palette('html[data-contrast][data-palette]') };
  for (const mode of [blue, high, combined]) {
    for (const [background, text] of [
      [mode.paper, mode.ink], [mode.paper, mode.brick], [mode.lontar, mode.brick], [mode.light, mode.ink],
    ]) {
      const ratio = (luminance(background) + 0.05) / (luminance(text) + 0.05);
      assert.ok(ratio >= 7, `${text} on ${background} has contrast ${ratio}`);
    }
  }
});
