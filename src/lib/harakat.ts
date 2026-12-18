import type { Letter } from './hijaiyah';

export const harakat = [
    { id: 'fathah', name: 'Fathah', mark: '\u064e', vowel: 'a', hint: 'Garis di atas' },
    { id: 'kasrah', name: 'Kasrah', mark: '\u0650', vowel: 'i', hint: 'Garis di bawah' },
    { id: 'dhammah', name: 'Dhammah', mark: '\u064f', vowel: 'u', hint: 'Wau kecil di atas' },
] as const;

export type HarakatLetter = Pick<Letter, 'slug' | 'glyph' | 'name'>;
export type Mark = typeof harakat[number];

// Reading aids only. The recordings distinguish consonants that share a Latin spelling.
const stems: Record<string, string> = {
    hamzah: '', ba: 'b', ta: 't', tsa: 'ts', jim: 'j', ha: 'ḥ', kha: 'kh', dal: 'd', dzal: 'dz',
    ra: 'r', zay: 'z', sin: 's', syin: 'sy', shad: 'ṣ', dhad: 'ḍ', tha: 'ṭ', zha: 'ẓ', ain: '‘',
    ghain: 'gh', fa: 'f', qaf: 'q', kaf: 'k', lam: 'l', mim: 'm', nun: 'n', waw: 'w', 'ha-besar': 'h', ya: 'y',
};

export function harakatDeck(letters: HarakatLetter[]) {
    const deck: HarakatLetter[] = [];
    for (const { slug, glyph, name } of letters) {
        // At the start of a syllable it is hamzah that carries the short vowel.
        if (slug === 'alif' || slug === 'hamzah') {
            if (!deck.some(item => item.slug === 'hamzah')) {
                deck.push({ slug: 'hamzah', name: 'Hamzah', glyph: 'ء' });
            }
        } else if (Object.hasOwn(stems, slug)) {
            deck.push({ slug, name, glyph: slug === 'ha-besar' ? 'ه' : glyph });
        }
    }
    return deck;
}

export function letterIndex(letters: HarakatLetter[], slug: string | null) {
    const match = letters.findIndex(letter => letter.slug === (slug === 'alif' ? 'hamzah' : slug));
    return match >= 0 ? match : Math.max(0, letters.findIndex(letter => letter.slug === 'ba'));
}

export function syllable(letter: HarakatLetter, mark: Mark) {
    const glyph = letter.slug === 'hamzah' ? (mark.id === 'kasrah' ? 'إ' : 'أ') : letter.glyph;
    return {
        glyph: glyph + mark.mark,
        latin: stems[letter.slug] + mark.vowel,
        audio: `/harakat/${mark.id}/${letter.slug}.mp3`,
    };
}

// Each vowel is heard once, with a different neighbour for each pair.
export function listeningRound(random = Math.random) {
    const order = [...harakat];
    for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
    }
    const firstLeft = random() < 0.5;
    return order.map((target, i) => {
        const other = order[(i + 1) % order.length];
        const left = i === 0 ? firstLeft : i === 1 ? random() < 0.5 : !firstLeft;
        return { target, options: left ? [target, other] : [other, target] };
    });
}
