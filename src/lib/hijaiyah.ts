export interface Letter {
    slug: string;
    name: string;
    glyph: string;
    arabicName: string;
    hint: string;
    audio: string;
}

export interface Island {
    id: string;
    title: string;
    number: number;
    letters: Letter[];
    targets: string[];
}

export const shapes: Record<string, string> = {
    alif: 'Satu garis tegak.',
    ba: 'Satu titik di bawah perahu.',
    ta: 'Dua titik di atas perahu.',
    tsa: 'Tiga titik di atas perahu.',
    jim: 'Satu titik di dalam lengkungan.',
    ha: 'Seperti Jim, tanpa titik.',
    kha: 'Satu titik di atas lengkungan.',
    dal: 'Seperti siku, tanpa titik.',
    dzal: 'Seperti Dal, satu titik di atas.',
    ra: 'Ekornya melengkung ke bawah.',
    zay: 'Seperti Ra, satu titik di atas.',
    sin: 'Ada tiga gigi kecil.',
    syin: 'Tiga gigi dan tiga titik di atas.',
    shad: 'Ada lingkaran lonjong dan ekor.',
    dhad: 'Seperti Shad, satu titik di atas.',
    tha: 'Ada tongkat tinggi di atas lingkaran.',
    zha: 'Ada tongkat tinggi dan satu titik.',
    ain: 'Dua lengkungan, tanpa titik.',
    ghain: 'Seperti Ain, satu titik di atas.',
    fa: 'Satu titik di atas kepala bulat.',
    qaf: 'Dua titik di atas kepala bulat.',
    kaf: 'Ada garis kecil di dalamnya.',
    lam: 'Garis tinggi dengan ujung melengkung.',
    mim: 'Kepalanya bulat, ekornya turun.',
    nun: 'Satu titik di dalam mangkuk.',
    waw: 'Kepalanya bulat, ekornya melengkung.',
    'ha-besar': 'Ada dua lubang kecil.',
    hamzah: 'Lengkungan kecil di atas garis pendek.',
    ya: 'Dua titik di bawah.',
};

export const similarGroups = [
    ['ba', 'ta', 'tsa'], ['jim', 'ha', 'kha'], ['dal', 'dzal'], ['ra', 'zay'],
    ['sin', 'syin'], ['shad', 'dhad'], ['tha', 'zha'], ['ain', 'ghain'], ['fa', 'qaf'],
];

export type Card = Pick<Letter, 'slug'> & { audio: boolean };

export function groupSimilar<T extends Pick<Letter, 'slug'>>(cards: T[]) {
    return similarGroups.map(group => cards.filter(card => group.includes(card.slug)))
        .filter(group => group.length > 1);
}

export function filterCards<T extends Card>(cards: T[], filter: string, trained: string[]) {
    if (filter === 'audio') return cards.filter(card => card.audio);
    if (filter === 'mirip') return groupSimilar(cards).flat();
    if (filter === 'learned') return cards.filter(card => trained.includes(card.slug));
    if (filter === 'unlearned') return cards.filter(card => !trained.includes(card.slug));
    return cards;
}

export function lessonTargets(letters: Letter[]) {
    const total = letters.length;
    return total <= 6 ? letters.map(letter => letter.slug)
        : Array.from({ length: 6 }, (_, i) => letters[Math.round(i * (total - 1) / 5)].slug);
}

// Short listening turns keep every recording available without a 29-question round.
export function soundSessions<T>(items: T[]): T[][] {
    const size = 5;
    const groups: T[][] = [];
    for (let start = 0; start < items.length; start += size) {
        groups.push(items.slice(start, start + size));
    }
    return groups;
}

// Keep the child's current pair stable after a miss. Only shuffle between rounds.
export function makePairs(pool: Letter[], targets: string[], random = Math.random) {
    let previous = -1;
    let streak = 0;
    return targets.map(slug => {
        const target = pool.find(letter => letter.slug === slug)!;
        const others = pool.filter(letter => letter.glyph !== target.glyph);
        if (!others.length) throw new Error('Latihan memerlukan dua bentuk huruf yang berbeda.');
        const other = others[Math.floor(random() * others.length)];
        const side = streak === 2 ? 1 - previous : Math.floor(random() * 2);
        streak = side === previous ? streak + 1 : 1;
        previous = side;
        return { target, options: side === 0 ? [target, other] : [other, target] };
    });
}
