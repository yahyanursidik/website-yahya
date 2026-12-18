import { existsSync } from 'node:fs';

export function letterAudio(path?: string) {
    if (!path || !path.startsWith('/audio/')) return path ?? '';
    return existsSync(`public${path}`) ? path : '';
}
