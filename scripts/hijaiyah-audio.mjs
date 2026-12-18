// Offline preparation only. Source, attribution and usage are documented in public/audio/SUMBER.txt.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const [, , recording, output] = process.argv;
if (!output || !recording) throw new Error('Usage: node scripts/hijaiyah-audio.mjs original.webm empty-directory');
if (createHash('sha256').update(readFileSync(recording)).digest('hex') !==
    'd04ec1b6138231fbc44a9740421430065580822df70e22a050ac109d28854740') {
  throw new Error('Unexpected recording. The offsets below apply only to the verified edition.');
}

// Speech bounds in seconds in the first demonstration. The final dotted ي follows ى.
const cues = [
  ['alif', 8.47, 9.01], ['ba', 10.07, 10.71], ['ta', 11.66, 12.23], ['tsa', 13.24, 13.87],
  ['jim', 14.81, 15.49], ['ha', 16.46, 17.17], ['kha', 18.25, 18.88], ['dal', 20.04, 20.80],
  ['dzal', 22.03, 22.76], ['ra', 24.05, 24.75], ['zay', 25.85, 26.53], ['sin', 27.45, 28.14],
  ['syin', 29.05, 29.70], ['shad', 31.81, 32.72], ['dhad', 34.02, 34.96], ['tha', 36.09, 36.66],
  ['zha', 37.69, 38.35], ['ain', 39.50, 40.22], ['ghain', 41.49, 42.24], ['fa', 43.28, 43.98],
  ['qaf', 44.89, 45.54], ['kaf', 46.49, 47.13], ['lam', 48.30, 49.08], ['mim', 50.09, 50.77],
  ['nun', 51.69, 52.31], ['waw', 53.50, 54.28], ['ha-besar', 55.16, 55.78],
  ['hamzah', 56.77, 57.40], ['ya', 59.86, 60.42],
];

const artist = 'Waikato Islamic School of Education';
const source = 'https://commons.wikimedia.org/wiki/File:The_Arabic_Alphabet-0Isyy_ZvZR8.webm';
const license = 'CC BY 3.0 https://creativecommons.org/licenses/by/3.0/';
const tags = ['-metadata', 'artist=' + artist, '-metadata', 'album=Lesson 1: The Arabic Alphabet',
  '-metadata', 'copyright=' + license, '-id3v2_version', '3'];
const ffmpeg = args => execFileSync('ffmpeg', ['-nostdin', '-hide_banner', '-loglevel', 'error', ...args],
  { maxBuffer: 5_000_000 });

// Decode to floating point before gain adjustment. Never change pitch, tempo or the relative
// volume of a consonant and its vowel. Each clip retains the quiet lead-in and release.
function measure(input, filter = 'anull') {
  const report = spawnSync('ffmpeg', ['-nostdin', '-hide_banner', '-nostats', '-i', input, '-map', '0:a:0',
    '-af', filter + ',loudnorm=I=-20:TP=-3:LRA=7:print_format=json', '-f', 'null', '-'], { encoding: 'utf8' });
  if (report.status !== 0) throw report.error ?? new Error(report.stderr);
  const stats = JSON.parse(report.stderr.match(/\{[^{}]*"input_i"[^{}]*\}/)?.[0] ?? '{}');
  return { lufs: Number(stats.input_i), peak: Number(stats.input_tp) };
}

const practice = [];
const pause = seconds => Buffer.alloc(48_000 * 2 * seconds);
mkdirSync(join(output, 'audio'), { recursive: true });
for (const [slug, start, end] of cues) {
  const file = join(output, 'audio', slug + '.mp3');
  if (existsSync(file)) throw new Error('Refusing to replace ' + file);
  const clip = `atrim=start=${start - 0.12}:end=${end + 0.22},asetpts=PTS-STARTPTS,pan=mono|c0=0.5*c0+0.5*c1`;
  const before = measure(recording, clip);
  const gain = Math.min(-20 - before.lufs, -3 - before.peak).toFixed(2);
  const adjusted = clip + ',volume=' + gain + 'dB:precision=double';
  const pcm = ffmpeg(['-n', '-i', recording, '-map', '0:a:0', '-vn', '-af', adjusted,
    '-map_metadata', '-1', ...tags, '-metadata', 'title=Hijaiyah Play · ' + slug,
    '-metadata', `comment=${source} [${start}-${end}s] Excerpt, mono, level adjusted.`,
    '-ar', '48000', '-codec:a', 'libmp3lame', '-b:a', '128k', file,
    '-map', '0:a:0', '-af', adjusted, '-ar', '48000', '-f', 's16le', 'pipe:1']);
  practice.push(pcm, pause(2), pcm, pause(3));
  const after = measure(file);
  if (!Number.isFinite(after.lufs + after.peak) || after.peak > -1 || Math.abs(after.lufs + 20) > 2) {
    throw new Error('Check levels for ' + slug + ': ' + JSON.stringify(after));
  }
  console.log(slug, start, end, gain, after.lufs, after.peak);
}

// The practice track is optional. A card plays its letter once per tap.
mkdirSync(join(output, 'latihan'), { recursive: true });
execFileSync('ffmpeg', ['-nostdin', '-n', '-loglevel', 'error', '-f', 's16le', '-ar', '48000',
  '-ac', '1', '-i', 'pipe:0', ...tags, '-metadata', 'title=Hijaiyah Play · Dengar dan tirukan',
  '-metadata', 'comment=' + source + ' Excerpts, mono, level adjusted, twice with pauses.',
  '-codec:a', 'libmp3lame', '-q:a', '3', join(output, 'latihan', 'hijaiyah.mp3')],
  { input: Buffer.concat(practice) });
