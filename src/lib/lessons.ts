import { getCollection } from 'astro:content';
import { lessonTargets, shapes, type Island, type Letter } from './hijaiyah';
import { letterAudio } from './letter-audio';

export async function getLessons() {
    const [alphabet, levels] = await Promise.all([
        getCollection('hijaiyahLetters'), getCollection('hijaiyahLevels'),
    ]);
    const letters: Letter[] = alphabet.filter(item => item.data.isPublished !== false)
        .sort((a, b) => a.data.order - b.data.order)
        .map(({ id, data }) => ({
            slug: id, glyph: data.arabicLetter, name: data.nameLatin, arabicName: data.nameArabic,
            hint: shapes[id] ?? 'Coba ikuti bentuk huruf ini.',
            audio: letterAudio(data.audioPath),
        }));
    const bySlug = new Map(letters.map(letter => [letter.slug, letter]));
    const islands: Island[] = levels.filter(item => item.data.isPublished !== false)
        .sort((a, b) => a.data.levelNumber - b.data.levelNumber)
        .map(({ id, data }) => {
            const slugs = new Set<string>(data.letters ?? []);
            const pool = [...slugs].map(slug => bySlug.get(slug)).filter((item): item is Letter => !!item);
            return { id, title: data.title, number: data.levelNumber, letters: pool, targets: lessonTargets(pool) };
        });
    return { letters, islands };
}
