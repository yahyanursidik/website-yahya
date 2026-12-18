import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { letterAudio } from '../src/lib/letter-audio.ts';
import { filterCards, lessonTargets, makePairs, shapes, soundSessions } from '../src/lib/hijaiyah.ts';

function progressStore(value = null) {
  const source = readFileSync(new URL('../src/lib/progress.ts', import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const localStorage = {
    getItem: () => value,
    setItem: (_, updated) => { value = updated; },
    removeItem: () => { value = null; }
  };
  const exports = {};
  runInNewContext(outputText, { exports, localStorage });
  return exports;
}

test('replaying a level does not inflate progress and reset clears it', () => {
  const { completeLevel, readProgress, clearProgress } = progressStore();
  completeLevel('level-1', ['alif', 'ba']);
  completeLevel('level-1', ['alif', 'ba']);
  completeLevel('level-2', ['ba', 'jim']);
  assert.deepEqual([...readProgress().levels], ['level-1', 'level-2']);
  assert.deepEqual([...readProgress().letters], ['alif', 'ba', 'jim']);
  clearProgress();
  assert.equal(readProgress().levels.length + readProgress().letters.length, 0);
});

test('malformed local data can be recovered without a broken progress page', () => {
  for (const stored of ['invalid JSON', 'null', '{"levels":3,"letters":[null,{}]}']) {
    const { completeLevel, readProgress } = progressStore(stored);
    assert.equal(readProgress().levels.length + readProgress().letters.length, 0);
    completeLevel('level-1', ['ba']);
    assert.deepEqual([...readProgress().letters], ['ba']);
  }
});

test('every exercise uses published letter data and unavailable local recordings are omitted', () => {
  const folder = new URL('../src/content/hijaiyah-levels/', import.meta.url);
  const covered = new Set();
  for (const file of readdirSync(folder).filter(name => name.endsWith('.json'))) {
    const level = JSON.parse(readFileSync(new URL(file, folder), 'utf8'));
    for (const slug of level.letters) {
      const data = JSON.parse(readFileSync(new URL('../hijaiyah-letters/' + slug + '.json', folder), 'utf8'));
      assert.ok(data.arabicLetter);
      assert.notEqual(data.isPublished, false);
      covered.add(slug);
      const src = letterAudio(data.audioPath);
      if (src.startsWith('/audio/')) assert.ok(existsSync('public' + src));
    }
  }
  assert.equal(covered.size, 29);
  assert.equal(letterAudio('/audio/alif.mp3'), '/audio/alif.mp3');
  assert.equal(letterAudio('/audio/not-a-real-file.mp3'), '');
  assert.equal(letterAudio(), '');
});

test('the last island resumes without losing earlier attempts or legacy progress', () => {
  const { saveAttempt, completeLevel, readProgress, suggestedLevel, resumeIndex, clearProgress } =
    progressStore('{"levels":["level-3"],"letters":["ra"]}');
  const levels = ['level-1', 'level-2', 'level-3'];
  const one = ['alif', 'ba', 'ta', 'tsa'];
  assert.equal(suggestedLevel(readProgress(), levels), 'level-1');
  saveAttempt('level-1', one.slice(0, 1));
  saveAttempt('level-1', one.slice(0, 2));
  saveAttempt('level-2', ['jim']);
  assert.equal(readProgress().attempts.length, 2);
  assert.equal(suggestedLevel(readProgress(), levels), 'level-2');
  assert.equal(resumeIndex(readProgress(), 'level-1', one), 2);
  assert.equal(resumeIndex(readProgress(), 'level-1', ['alif', 'ta', 'ba']), 1);
  assert.equal(resumeIndex(readProgress(), 'level-1', ['ta', 'ba']), 0);
  completeLevel('level-2', ['jim', 'ha']);
  assert.equal(suggestedLevel(readProgress(), levels), 'level-1');
  completeLevel('level-1', one);
  assert.equal(readProgress().attempts.length, 0);
  assert.equal(readProgress().levels.length, 3);
  assert.equal(readProgress().letters.length, 7);
  assert.equal(resumeIndex(readProgress(), 'level-1', one), 0);
  saveAttempt('level-1', ['alif']);
  clearProgress();
  assert.equal(readProgress().attempts.length, 0);
});

test('all seven islands offer two distinct choices, one match and a clue for each target', () => {
  const folder = new URL('../src/content/hijaiyah-levels/', import.meta.url);
  const targets = [];
  for (let i = 1; i <= 7; i++) {
    const level = JSON.parse(readFileSync(new URL('level-' + i + '.json', folder)));
    const pool = level.letters.map(slug => {
      const data = JSON.parse(readFileSync(new URL('../hijaiyah-letters/' + slug + '.json', folder)));
      return { slug, glyph: data.arabicLetter };
    });
    const lesson = lessonTargets(pool);
    assert.ok(lesson.length >= 2 && lesson.length <= 6);
    targets.push(...lesson);
    for (const roll of [0, 0.99]) {
      const sides = [];
      for (const {target, options} of makePairs(pool, lesson, () => roll)) {
        assert.ok(shapes[target.slug]);
        assert.equal(options.length, 2);
        assert.notEqual(options[0].glyph, options[1].glyph);
        assert.equal(options.filter(item => item.slug === target.slug).length, 1);
        sides.push(options.indexOf(target));
        if (sides.length >= 3) assert.equal(new Set(sides.slice(-3)).size, 2);
      }
    }
  }
  assert.equal(targets.length, 35);
  assert.equal(new Set(targets).size, 29);
});

test('the card gallery and the previous/next controls follow the same filtered order', () => {
  const deck = ['alif', 'ba', 'ta', 'tsa', 'jim'].map(slug => ({ slug, audio: ['ba', 'jim'].includes(slug) }));
  const selection = key => filterCards(deck, key, ['ta', 'alif']).map(card => card.slug);
  assert.deepEqual(selection('audio'), ['ba', 'jim']);
  assert.deepEqual(selection('mirip'), ['ba', 'ta', 'tsa']);
  assert.deepEqual(selection('learned'), ['alif', 'ta']);
  assert.deepEqual(selection('unlearned'), ['ba', 'tsa', 'jim']);
  assert.deepEqual(selection('all'), ['alif', 'ba', 'ta', 'tsa', 'jim']);
});

test('each published letter has its own local recording and an articulation note', () => {
  const dir = new URL('../src/content/hijaiyah-letters/', import.meta.url);
  const fingerprints = new Set();
  for (const file of readdirSync(dir).filter(name => name.endsWith('.json'))) {
    const letter = JSON.parse(readFileSync(new URL(file, dir)));
    if (letter.isPublished === false) continue;
    const slug = file.slice(0, -5);
    const src = letterAudio(letter.audioPath);
    assert.equal(src, '/audio/' + slug + '.mp3', slug);
    assert.ok(letter.makhrajSimple?.trim(), slug);
    assert.doesNotMatch(letter.makhrajSimple, /(\.\.\.|…)\s*$/, slug);
    const mp3 = readFileSync('public' + src);
    // Ignore per-clip ID3 tags when checking for accidental copies of another letter.
    const id3 = mp3.subarray(0, 3).toString() === 'ID3';
    const offset = id3 ? 10 + mp3.subarray(6, 10).reduce((size, byte) => size * 128 + byte, 0) : 0;
    assert.ok(mp3.length > offset + 1024 && (mp3.readUInt16BE(offset) & 0xffe0) === 0xffe0, slug);
    const hash = createHash('sha256').update(mp3.subarray(offset)).digest('hex');
    assert.ok(!fingerprints.has(hash), slug);
    fingerprints.add(hash);
  }
  assert.equal(fingerprints.size, 29);
  assert.ok(existsSync('public/latihan/hijaiyah.mp3'));
  assert.ok(existsSync('public/audio/SUMBER.txt'));
});

test('short sound sessions cover all 29 targets exactly once, including the last four', () => {
  const alphabet = Object.keys(shapes);
  const sets = soundSessions(alphabet);
  assert.deepEqual(sets.map(items => items.length), [5, 5, 5, 5, 5, 4]);
  assert.deepEqual(sets.flat(), alphabet);
  assert.deepEqual(soundSessions([]), []);
  assert.deepEqual(soundSessions(['ta', 'ba']), [['ta', 'ba']]);
});
