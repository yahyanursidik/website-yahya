const key = 'hijaiyah-play-progress';

interface Attempt { level: string; solved: string[] }
export interface Progress {
    levels: string[];
    letters: string[];
    attempts: Attempt[];
}

function slugs(value: unknown): string[] {
    return Array.isArray(value) ? [...new Set(value.filter(item => typeof item === 'string' && item))] : [];
}

export function readProgress(): Progress {
    try {
        const stored = JSON.parse(localStorage.getItem(key) || '{}');
        const attempts: Attempt[] = [];
        if (Array.isArray(stored?.attempts)) {
            for (const item of stored.attempts) {
                const solved = slugs(item?.solved);
                if (typeof item?.level === 'string' && solved.length) attempts.push({ level: item.level, solved });
            }
        }
        return { levels: slugs(stored?.levels), letters: slugs(stored?.letters), attempts };
    } catch {
        return { levels: [], letters: [], attempts: [] };
    }
}

// Only resume the prefix that still matches the published lesson.
export function resumeIndex(progress: Progress, level: string, targets: string[]) {
    const saved = progress.attempts.find(item => item.level === level)?.solved ?? [];
    let index = 0;
    while (index < targets.length && saved[index] === targets[index]) index++;
    return index === targets.length ? 0 : index;
}

export function suggestedLevel(progress: Progress, levels: string[]) {
    return progress.attempts.find(item => levels.includes(item.level))?.level
        ?? levels.find(level => !progress.levels.includes(level))
        ?? levels[0];
}

function save(level: string, letters: string[], finished: boolean) {
    const current = readProgress();
    const attempts = current.attempts.filter(item => item.level !== level);
    if (!finished && letters.length) attempts.unshift({ level, solved: letters });
    localStorage.setItem(key, JSON.stringify({
        levels: finished ? slugs([...current.levels, level]) : current.levels,
        letters: slugs([...current.letters, ...letters]),
        attempts,
    }));
}

export function saveAttempt(level: string, solved: string[]) {
    save(level, solved, false);
}

export function completeLevel(level: string, letters: string[]) {
    save(level, letters, true);
}

export function clearProgress() {
    localStorage.removeItem(key);
}
