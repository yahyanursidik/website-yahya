import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { harakat, harakatDeck, letterIndex, listeningRound, syllable } from '../src/lib/harakat.ts';

const content = 'src/content/hijaiyah-letters';
const letters = readdirSync(content).filter(name => name.endsWith('.json')).map(file => {
  const { nameLatin: name, arabicLetter: glyph, order } = JSON.parse(readFileSync(content + '/' + file));
  return { name, glyph, order, slug: file.slice(0, -5) };
}).sort((a, b) => a.order - b.order);
const deck = harakatDeck(letters);
const sounds = slug => harakat.map(mark => syllable(deck[letterIndex(deck, slug)], mark));

test('all 29 cards open one of 28 groups, with short hamzah on an alif seat', () => {
  assert.equal(letters.length, 29);
  assert.equal(deck.length, 28);
  assert.deepEqual(deck.map(l => l.glyph), [...'ءبتثجحخدذرزسشصضطظعغفقكلمنوهي']);
  for (const { slug } of letters) {
    assert.equal(deck[letterIndex(deck, slug)].slug, slug === 'alif' ? 'hamzah' : slug);
    assert.equal(harakatDeck(letters.filter(l => l.slug === slug)).length, 1);
  }
  assert.deepEqual(sounds('alif'), sounds('hamzah'));
  assert.deepEqual(sounds('hamzah').map(s => s.glyph), ['أَ', 'إِ', 'أُ']);
  assert.deepEqual(sounds('ha').map(s => s.glyph), ['حَ', 'حِ', 'حُ']);
  assert.deepEqual(sounds('ha-besar').map(s => s.glyph), ['هَ', 'هِ', 'هُ']);
  assert.deepEqual(sounds('ba').map(s => s.latin), ['ba', 'bi', 'bu']);
  for (const slug of [null, '', 'missing', '../', 'constructor']) assert.deepEqual(sounds(slug), sounds('ba'));
  assert.equal(harakatDeck([{ slug: 'constructor', glyph: '!', name: 'Other' }]).length, 0);
});

test('each of the 84 short vowels has its own tagged MP3 and the correct Arabic mark', () => {
  const streams = new Set();
  for (const l of deck) {
    for (const [i, { audio, glyph, latin }] of sounds(l.slug).entries()) {
      assert.equal(glyph.at(-1), ['\u064e', '\u0650', '\u064f'][i]);
      assert.equal(latin.at(-1), 'aiu'[i]);
      assert.ok(!latin.includes('undefined'));
      assert.equal(audio, '/harakat/' + ['fathah', 'kasrah', 'dhammah'][i] + '/' + l.slug + '.mp3');
      const file = readFileSync('public' + audio);
      assert.equal(file.subarray(0, 3).toString(), 'ID3');
      const start = 10 + file.subarray(6, 10).reduce((n, byte) => n * 128 + byte, 0);
      assert.match(file.subarray(0, start).toString().replaceAll('\0', ''), /AFL-3\.0/);
      assert.ok(file.length > start + 1024 && (file.readUInt16BE(start) & 0xffe0) === 0xffe0);
      streams.add(createHash('sha256').update(file.subarray(start)).digest('hex'));
    }
  }
  assert.equal(streams.size, 84);
  for (const mark of ['harakat', ...harakat.map(m => m.id)]) {
    assert.ok(readFileSync('public/latihan/' + mark + '.mp3').length > 100000);
  }
  assert.match(readFileSync('public/harakat/SUMBER.txt', 'utf8'), /Reinjin/);
});

test('the three turns cover each vowel once with both answer positions and distinct pairs', () => {
  for (const rng of [() => 0, () => 0.999, Math.random]) {
    const round = listeningRound(rng);
    assert.deepEqual(new Set(round.map(q => q.target)), new Set(harakat));
    assert.equal(round.length, 3);
    const sides = new Set(), pairs = new Set();
    for (const { target, options } of round) {
      assert.equal(options.length, 2);
      assert.equal(new Set(options).size, 2);
      assert.ok(options.includes(target));
      pairs.add(options.map(o => o.id).sort().join('-'));
      sides.add(options.indexOf(target));
    }
    assert.equal(sides.size, 2);
    assert.equal(pairs.size, 3);
  }
});
