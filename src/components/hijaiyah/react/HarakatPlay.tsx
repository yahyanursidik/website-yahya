import { useEffect, useRef, useState } from 'react';
import { harakat, letterIndex, listeningRound, syllable, type HarakatLetter, type Mark } from '../../../lib/harakat';
import PlayIcon from '../PlayIcon';
import ProgressDots from './ProgressDots';
import useHarakatAudio from './useHarakatAudio';

function label(letter: HarakatLetter) {
    if (letter.slug === 'ha') return 'Ha (ح)';
    if (letter.slug === 'ha-besar') return 'Ha (ه)';
    return letter.name;
}

function LetterPicker({ letters, index, choose, stop }: {
    letters: HarakatLetter[]; index: number; choose: (i: number) => void; stop: () => void;
}) {
    const dialog = useRef<HTMLDialogElement>(null);
    const previous = (index + letters.length - 1) % letters.length;
    const next = (index + 1) % letters.length;

    return <div className="vowel-picker">
        <button type="button" className="back-button" aria-label={`Huruf sebelumnya, ${label(letters[previous])}`}
            onClick={() => choose(previous)}><PlayIcon name="left" /></button>
        <button type="button" aria-haspopup="dialog" className="pick-glyph" onClick={() => {
            stop();
            dialog.current?.showModal();
            dialog.current?.querySelector<HTMLButtonElement>('[aria-current]')?.focus();
        }}>
            <span aria-live="polite">Huruf {label(letters[index])}</span><PlayIcon name="down" size={21} />
        </button>
        <button type="button" className="back-button" aria-label={`Huruf berikutnya, ${label(letters[next])}`}
            onClick={() => choose(next)}><PlayIcon name="right" /></button>
        <dialog className="vowel-dialog" ref={dialog} aria-labelledby="vowel-list-title">
            <div className="play-row">
                <h2 id="vowel-list-title">Pilih huruf</h2>
                <button className="play-inline" type="button" onClick={() => dialog.current?.close()}>Tutup</button>
            </div>
            <div className="vowel-grid">
                {letters.map((letter, i) => <button type="button" key={letter.slug}
                    aria-current={i === index || undefined}
                    onClick={() => { dialog.current?.close(); choose(i); }}>
                    <span dir="rtl" lang="ar">{letter.glyph}</span>{letter.name}
                    {letter.slug === 'ha' && <small className="screen-reader"> dari tengah tenggorokan</small>}
                    {letter.slug === 'ha-besar' && <small className="screen-reader"> dari pangkal tenggorokan</small>}
                </button>)}
            </div>
        </dialog>
    </div>;
}

function MarkCards({ letter, selected, play }: {
    letter: HarakatLetter; selected: Mark | null; play: (mark: Mark) => void;
}) {
    return <div className="vowel-cards" role="group" aria-label={`Dengarkan huruf ${label(letter)}`}>
        {harakat.map(mark => {
            const sound = syllable(letter, mark);
            return <button type="button" key={mark.id} className="vowel-card"
                aria-current={selected === mark || undefined}
                onClick={() => play(mark)}>
                <span className="vowel-glyph" dir="rtl" lang="ar">{sound.glyph}</span>
                <span className="vowel-name">{mark.name}</span>
                <span className="vowel-listen"><PlayIcon name="sound" size={21} />{sound.latin}</span>
                <small className="screen-reader">. {mark.hint}. Dengarkan.</small>
            </button>;
        })}
    </div>;
}

function Lesson({ letters, index, choose }: {
    letters: HarakatLetter[]; index: number; choose: (i: number) => void;
}) {
    const letter = letters[index];
    const { player, play, stop, reset, selected, failed, sequence } = useHarakatAudio(letter);
    const [round, setRound] = useState<ReturnType<typeof listeningRound>>([]);
    const [step, setStep] = useState(0);
    const [answer, setAnswer] = useState<Mark | null>(null);
    const [show, setShow] = useState(false);
    const question = round[step];
    const matched = answer === question?.target;
    const finished = round.length > 0 && !question;
    const replay = useRef<HTMLButtonElement>(null);
    const enter = useRef<HTMLButtonElement>(null);
    const complete = useRef<HTMLHeadingElement>(null);
    const next = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (matched) next.current?.focus();
        else if (finished) complete.current?.focus();
        else if (question) replay.current?.focus();
    }, [question, matched, finished]);

    function start() {
        const questions = listeningRound();
        setRound(questions);
        advance(0, questions);
    }

    function advance(position: number, questions = round) {
        setAnswer(null);
        setShow(false);
        setStep(position);
        const upcoming = questions[position];
        if (upcoming) play(upcoming.target);
        else stop();
    }

    function leave() {
        reset();
        setRound([]);
        setAnswer(null);
        requestAnimationFrame(() => enter.current?.focus());
    }

    return <>
        <audio ref={player} preload="none" />
        {!round.length ? <>
            <LetterPicker letters={letters} index={index} choose={i => { reset(); choose(i); }} stop={stop} />
            <p className="vowel-prompt">Ketuk satu kartu, lalu tirukan.</p>
            <MarkCards letter={letter} selected={selected} play={play} />
            <p className="vowel-hint" role="status" aria-atomic="true">
                {failed ? 'Suara belum terdengar. Ketuk lagi, ya.'
                    : selected ? `${selected.hint}. Bunyi ${selected.vowel} pendek.`
                    : 'Di mana tanda harakatnya?'}
            </p>
            <div className="vowel-actions">
                <button type="button" className="play-button primary"
                    onClick={() => sequence ? stop() : play(harakat[0], true)}>
                    <PlayIcon name={sequence ? 'pause' : 'play'} size={21} />{sequence ? 'Berhenti' : 'Putar semua'}
                </button>
                <button type="button" className="play-button sea" ref={enter} onClick={start}>
                    <PlayIcon name="sound" />Tebak bunyi
                </button>
            </div>
        </> : question ? <>
            <ProgressDots current={step + 1} total={round.length} />
            <h2>Mana bunyi yang tadi?</h2>
            <div className="vowel-replay">
                <button type="button" className="play-button sea" ref={replay} onClick={() => play(question.target)}>
                    <PlayIcon name="sound" />Dengar lagi
                </button>
                <button type="button" className="peek" aria-expanded={show} onClick={() => setShow(!show)}>
                    {show ? 'Tutup petunjuk' : 'Lihat petunjuk'}
                </button>
            </div>
            <p className="vowel-hint" role="status">{failed ? 'Suara belum terdengar. ' : ''}
                {show || failed || (answer && !matched) ? question.target.hint + '.' : ''}</p>
            <div className="choice-pair">
                {question.options.map(mark => {
                    const correct = matched && mark === question.target;
                    return <button key={mark.id} className="answer" type="button" disabled={matched}
                        data-result={correct ? 'correct' : answer === mark ? 'wrong' : undefined}
                        onClick={() => setAnswer(mark)}>
                        <span lang="ar" dir="rtl">{syllable(letter, mark).glyph}</span>
                        <small className="screen-reader">{label(letter)} {mark.name}, {mark.hint}</small>
                        {correct && <PlayIcon name="check" size={32} />}
                    </button>;
                })}
            </div>
            <div className="feedback">
                <p role="status">{answer && (matched ? `Ya, ${question.target.name}!` : 'Yuk, coba lagi.')}</p>
                {matched && <button className="play-button primary" ref={next} type="button" onClick={() => advance(step + 1)}>
                    {step + 1 === round.length ? 'Selesai' : 'Lanjut'}<PlayIcon name="right" />
                </button>}
            </div>
            <button className="play-inline" type="button" onClick={leave}><PlayIcon name="left" />Kembali belajar</button>
        </> : <div className="arrival">
            <span className="island-art" data-art="8" aria-hidden="true" />
            <h2 tabIndex={-1} ref={complete}>Tiga bunyi sudah kamu temukan!</h2>
            <p className="collected" lang="ar" dir="rtl">{harakat.map(mark => syllable(letter, mark).glyph).join(' ')}</p>
            <div className="finish-actions">
                <button type="button" className="play-button secondary" onClick={start}><PlayIcon name="again" />Main lagi</button>
                <button type="button" className="play-button primary" onClick={leave}>Kembali belajar</button>
            </div>
        </div>}
    </>;
}

export default function HarakatPlay({ letters }: { letters: HarakatLetter[] }) {
    const [index, setIndex] = useState(() => letterIndex(letters, null));

    useEffect(() => {
        const read = () => setIndex(letterIndex(letters, new URL(location.href).searchParams.get('huruf')));
        read();
        window.addEventListener('popstate', read);
        return () => window.removeEventListener('popstate', read);
    }, [letters]);

    function choose(i: number) {
        const url = new URL(location.href);
        url.searchParams.set('huruf', letters[i].slug);
        history.replaceState(history.state, '', url);
        setIndex(i);
    }

    return <div className="vowel-stage">
        <Lesson letters={letters} index={index} choose={choose} />
    </div>;
}
