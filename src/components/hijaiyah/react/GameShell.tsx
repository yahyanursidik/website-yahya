import { useEffect, useRef, useState } from 'react';
import { makePairs, soundSessions, type Letter } from '../../../lib/hijaiyah';
import { completeLevel, readProgress, resumeIndex, saveAttempt } from '../../../lib/progress';
import PlayIcon from '../PlayIcon';
import ProgressDots from './ProgressDots';
import FindLetterGame from './FindLetterGame';
import ListenChooseGame from './ListenChooseGame';
import LetterChoices from './SimilarLetterGame';
import FeedbackBox from './FeedbackBox';

interface Props {
    letters: Letter[];
    targets: string[];
    island?: { id: string; title: string; number: number };
    next?: string;
}

export default function GameShell({ letters, targets, island, next }: Props) {
    const [pairs, setPairs] = useState<ReturnType<typeof makePairs>>([]);
    const [session, setSession] = useState(0);
    const [index, setIndex] = useState(0);
    const [selected, setSelected] = useState('');
    const [storageError, setStorageError] = useState(false);
    const heading = useRef<HTMLHeadingElement>(null);
    const container = useRef<HTMLDivElement>(null);
    const interacted = useRef(false);
    const playable = targets.length > 0 && new Set(letters.map(letter => letter.glyph)).size > 1;

    useEffect(() => {
        if (!playable) return;
        if (island) setIndex(resumeIndex(readProgress(), island.id, targets));
        setPairs(makePairs(letters, targets));
    }, [letters, targets, island, playable]);

    const sessions = island ? [pairs] : soundSessions(pairs);
    const round = sessions[session] ?? [];
    const step = round[index];
    const correct = !!step && selected === step.target.slug;
    const last = index === round.length - 1;

    useEffect(() => {
        if (!interacted.current) return;
        if (selected && !correct) {
            container.current?.querySelector('.feedback p')?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
            return;
        }
        const nextButton = container.current?.querySelector<HTMLButtonElement>('[data-next-question]');
        const focus = nextButton ?? heading.current;
        if (!focus) return;
        focus.focus({ preventScroll: true });
        focus.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }, [index, correct, selected]);

    function answer(slug: string) {
        if (correct) return;
        interacted.current = true;
        setSelected(slug);
        if (island && slug === step.target.slug) {
            try {
                if (last) completeLevel(island.id, targets);
                else saveAttempt(island.id, targets.slice(0, index + 1));
                setStorageError(false);
            } catch { setStorageError(true); }
        }
    }

    function advance() {
        if (!correct) return;
        setSelected('');
        setIndex(index + 1);
    }

    function replay() {
        setPairs(makePairs(letters, targets));
        setIndex(0);
        setSelected('');
    }

    if (!playable) return <div className="empty-game"><p>Huruf untuk bermain belum lengkap.</p>
        <a href="/hijaiyah/letters" className="play-inline">Buka kartu huruf</a></div>;
    if (!round.length) return <p role="status" className="game-loading">Menyiapkan huruf…</p>;
    const warning = storageError && <p role="alert">Progres belum bisa disimpan di perangkat ini. Kamu tetap bisa main.</p>;

    return <div ref={container} className="game" data-game={island ? 'match' : 'listen'}>
        {!step ? <div className="arrival">
            <span aria-hidden="true" className="island-art" data-art={island?.number ?? 9} />
            <h2 ref={heading} tabIndex={-1}>{island ? 'Kita sampai!' : 'Berhasil!'}</h2>
            <p>{island ? island.title + ' selesai. ' : `Sesi ${session + 1} dari ${sessions.length} selesai. `}
                Kamu sudah mencocokkan {round.length} huruf.</p>
            <div className="collected" dir="rtl" lang="ar">{round.map(pair => pair.target.glyph).join(' ')}</div>
            {warning}
            <div className="finish-actions">
                {session + 1 < sessions.length ?
                    <button type="button" className="play-button primary" onClick={() => {
                        setSession(session + 1);
                        setIndex(0);
                    }}>Sesi berikutnya <PlayIcon name="right" /></button>
                    : next ? <a href={`/hijaiyah/level/${next}`} className="play-button primary">Pulau berikutnya <PlayIcon name="right" /></a>
                        : <a href={island ? '/hijaiyah/progress' : '/hijaiyah/levels'} className="play-button primary">{island ? 'Lihat progres' : 'Pilih pulau'} <PlayIcon name="right" /></a>}
                <button type="button" className="play-button secondary" onClick={replay}><PlayIcon name="again" />{island ? 'Main lagi' : 'Ulangi sesi'}</button>
            </div>
            <a href="/hijaiyah" className="play-inline">Kembali ke beranda</a>
        </div> : <>
            <ProgressDots current={index + 1} total={round.length} />
            <h2 ref={heading} tabIndex={-1}>{island ? 'Mana yang sama?' : 'Dengar, lalu pilih.'}</h2>
            {island ? <FindLetterGame key={index} letter={step.target} /> :
                <ListenChooseGame key={index} letter={step.target} show={!!selected} />}
            <LetterChoices options={step.options} selected={selected} target={step.target.slug} onAnswer={answer} />
            <FeedbackBox target={step.target} selected={selected} last={last} onNext={advance} />
            {warning}
        </>}
    </div>;
}
