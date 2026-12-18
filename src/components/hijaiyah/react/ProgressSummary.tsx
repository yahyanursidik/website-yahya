import { useEffect, useState } from 'react';
import { readProgress, resumeIndex, suggestedLevel, type Progress } from '../../../lib/progress';
import type { Island } from '../../../lib/hijaiyah';
import PlayIcon from '../PlayIcon';

type Port = Pick<Island, 'id' | 'title' | 'targets' | 'number'>;

export default function ProgressSummary({ islands, alphabet }: { islands: Port[]; alphabet: string[] }) {
    const [progress, setProgress] = useState<Progress | null>(null);
    useEffect(() => {
        const refresh = () => setProgress(readProgress());
        refresh();
        window.addEventListener('pageshow', refresh);
        window.addEventListener('storage', refresh);
        return () => {
            window.removeEventListener('pageshow', refresh);
            window.removeEventListener('storage', refresh);
        };
    }, []);

    if (!progress) return <p className="game-loading" role="status">Membuka koleksi…</p>;
    const complete = islands.filter(({ id }) => progress.levels.includes(id)).length;
    const trained = alphabet.filter(slug => progress.letters.includes(slug)).length;
    const id = suggestedLevel(progress, islands.map(item => item.id));
    const badges = [
        { label: 'Pulau pertama', earned: complete >= 1 },
        { label: 'Tiga pulau', earned: complete >= 3 },
        { label: 'Sepuluh huruf', earned: trained >= 10 },
        { label: 'Semua pulau', earned: complete > 0 && complete === islands.length },
    ];
    return <>
        <div className="collection-totals">
            <span className="island-art" data-art="9" aria-hidden="true" />
            <div>
                <h2>{complete === islands.length && complete ? 'Semua pulau selesai!' : 'Perjalananku'}</h2>
                <p>{complete} dari {islands.length} pulau selesai</p>
                <a href="/hijaiyah/letters?filter=learned" className="play-inline">{trained} dari {alphabet.length} huruf dilatih</a>
            </div>
            {id && <a className="play-button primary" href={`/hijaiyah/level/${id}`}><PlayIcon name="play" />
                {progress.attempts.length ? 'Lanjut main' : complete === islands.length ? 'Main lagi' : complete ? 'Lanjut main' : 'Mulai main'}
            </a>}
        </div>
        <div className="stamp-book">
            {islands.map(island => {
                const done = progress.levels.includes(island.id);
                const index = resumeIndex(progress, island.id, island.targets);
                return <a key={island.id} className="stamp" href={`/hijaiyah/level/${island.id}`} data-earned={done}>
                    <span className="island-art" data-art={island.number} aria-hidden="true" />
                    <strong>{island.title}</strong>
                    <span>{done ? <><PlayIcon name="check" />Selesai</> : index ? `${index} dari ${island.targets.length}` : 'Belum mulai'}</span>
                </a>;
            })}
        </div>
        <h2>Lencana</h2>
        <ul className="badges">
            {badges.map(badge => <li key={badge.label} data-earned={badge.earned}>
                <PlayIcon name="medal" size={33} />
                <span><strong>{badge.label}</strong>{badge.earned ? 'Didapat' : 'Belum didapat'}</span>
            </li>)}
        </ul>
    </>;
}
