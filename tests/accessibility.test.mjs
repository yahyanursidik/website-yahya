import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(new URL('../src/' + path, import.meta.url), 'utf8');
const display = read('components/DisplaySettings.astro');
const init = display.match(/<script is:inline>([\s\S]+?)<\/script>/)[1];

// Execute the actual pre-paint script with just the DOM it reads and writes.
function mount(storage) {
  const pressed = new Map();
  const controls = {};
  function control(id, dataset) {
    controls[id] = {
      dataset, closest() { return this; }, focus() {}, scrollIntoView() {},
      setAttribute(name, value) {
        assert.equal(name, 'aria-pressed');
        pressed.set(id, value === 'true');
      },
    };
    return controls[id];
  }
  const buttons = {
    '[data-text-size]': ['100', '125', '150', '200'].map(textSize => control(textSize, { textSize })),
    '[data-option]': [...display.matchAll(/data-option="(\w+)"/g)].map(([, option]) => control(option, { option })),
    '[data-reset-display]': control('reset', {}),
    '[data-storage-error]': { hidden: true },
  };
  const events = {};
  const dialog = {
    querySelector: key => buttons[key], querySelectorAll: key => buttons[key],
    addEventListener(name, listener) { events[name] = listener; },
  };
  const root = {
    dataset: {},
    toggleAttribute(name, enabled) {
      if (enabled) this.dataset[name.slice(5)] = '';
      else delete this.dataset[name.slice(5)];
    },
  };
  runInNewContext(init, {
    localStorage: storage, window: { addEventListener() {} },
    document: { documentElement: root, getElementById: () => dialog, addEventListener() {} },
  });
  return {
    prefs: root.dataset, pressed, controls, warning: buttons['[data-storage-error]'],
    click: id => events.click({ target: controls[id] }),
  };
}

test('display options combine, persist on navigation and reset independently of language and lessons', () => {
  const saved = new Map([['site-language', 'ar'], ['hijaiyah-play-progress', 'lesson']]);
  const storage = {
    getItem: key => saved.get(key), setItem: (key, value) => saved.set(key, value),
    removeItem: key => saved.delete(key),
  };
  const page = mount(storage);
  assert.equal(page.controls.reset.disabled, true);
  for (const option of ['125', '150', '200', 'palette', 'contrast', 'spacing', 'motion']) {
    page.click(option);
    assert.equal(page.pressed.get(option), true);
  }
  const nextPage = mount(storage);
  assert.equal(nextPage.pressed.get('150'), false);
  assert.deepEqual(nextPage.prefs, { size: '200', palette: '', contrast: '', spacing: '', motion: '' });
  nextPage.click('palette');
  assert.equal(nextPage.pressed.get('palette'), false);
  assert.equal(nextPage.pressed.get('contrast'), true);
  nextPage.click('reset');
  assert.deepEqual(mount(storage).prefs, {});
  assert.deepEqual([...saved], [['site-language', 'ar'], ['hijaiyah-play-progress', 'lesson']]);
});

test('invalid or inaccessible browser storage still permits local reading changes', () => {
  for (const value of ['bad JSON', 'null', '{"size":"500","contrast":"true","unknown":true}']) {
    const page = mount({ getItem: () => value });
    assert.deepEqual(page.prefs, {});
    assert.equal(page.pressed.get('100'), true);
  }
  const blocked = () => { throw new Error('Storage unavailable'); };
  const page = mount({ getItem: blocked, setItem: blocked, removeItem: blocked });
  page.click('contrast');
  assert.equal(page.pressed.get('contrast'), true);
  assert.equal(page.warning.hidden, false);
  page.click('reset');
  assert.deepEqual(page.prefs, {});
});
