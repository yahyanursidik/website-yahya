// Offline exercise builder. The website serves independent, already edited MP3s.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { harakat } from '../src/lib/harakat.ts';

const output = process.argv[2];
if (!output || existsSync(output)) throw new Error('Usage: node scripts/harakat-audio.mjs new-directory');
const letters = 'hamzah ba ta tsa jim ha kha dal dzal ra zay sin syin shad dhad tha zha ain ghain fa qaf kaf lam mim nun waw ha-besar ya'.split(' ');
const rate = 16000;
const pause = seconds => Buffer.alloc(Math.round(rate * 2 * seconds));
const recordings = new Map();
for (const slug of letters) {
  for (const mark of harakat) {
    const key = mark.id + '/' + slug;
    const pcm = execFileSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-i', 'public/harakat/' + key + '.mp3',
      '-vn', '-ac', '1', '-ar', String(rate), '-f', 's16le', 'pipe:1']);
    if (pcm.length < rate * 0.5) throw new Error('Check short recording ' + key);
    recordings.set(key, pcm);
  }
}

mkdirSync(output, { recursive: true });
for (const marks of [harakat, ...harakat.map(mark => [mark])]) {
  const name = marks.length > 1 ? 'harakat' : marks[0].id;
  const filename = join(output, name + '.mp3');
  const chunks = [];
  let duration = 0;
  const cues = ['huruf\tharakat\tdetik'];
  for (const slug of letters) {
    for (const mark of marks) {
      const key = mark.id + '/' + slug;
      const sound = recordings.get(key);
      const gap = pause(marks.length > 1 && mark === marks.at(-1) ? 3.1 : 2.1);
      cues.push([slug, mark.id, duration.toFixed(2)].join('\t'));
      chunks.push(sound, gap);
      duration += (sound.length + gap.length) / (rate * 2);
    }
  }
  execFileSync('ffmpeg', ['-nostdin', '-n', '-loglevel', 'error', '-f', 's16le', '-ar', String(rate), '-ac', '1',
    '-i', 'pipe:0', '-id3v2_version', '3', '-metadata', 'artist=Reinjin (sumber rekaman)',
    '-metadata', 'album=Hijaiyah Play · Harakat', '-metadata', 'title=Latihan ' + name,
    '-metadata', 'copyright=AFL-3.0 · https://huggingface.co/datasets/Reinjin/Pelafalan_Huruf_Hijaiyah',
    '-metadata', 'comment=Adaptasi Hijaiyah Play. Derau dan volume disesuaikan. Jeda untuk meniru. https://opensource.org/license/AFL-3.0',
    '-c:a', 'libmp3lame', '-q:a', '2', filename], { input: Buffer.concat(chunks) });
  writeFileSync(join(output, name + '.tsv'), cues.join('\n') + '\n');
  console.log(name, duration.toFixed(2), 'seconds');
}
