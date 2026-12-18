import { useEffect, useRef, useState } from 'react';
import { harakat, syllable, type HarakatLetter, type Mark } from '../../../lib/harakat';

export default function useHarakatAudio(letter: HarakatLetter) {
    const player = useRef<HTMLAudioElement>(null);
    const wait = useRef<number | undefined>(undefined);
    const request = useRef(0);
    const [selected, setSelected] = useState<Mark | null>(null);
    const [sequence, setSequence] = useState(false);
    const [failed, setFailed] = useState(false);

    function stop() {
        request.current++;
        window.clearTimeout(wait.current);
        const audio = player.current;
        if (audio) {
            audio.onended = null;
            audio.onerror = null;
            audio.pause();
        }
        setSequence(false);
    }

    useEffect(() => {
        const audio = player.current;
        function pauseWhenHidden() {
            if (document.hidden) stop();
        }
        document.addEventListener('visibilitychange', pauseWhenHidden);
        window.addEventListener('pagehide', stop);
        return () => {
            document.removeEventListener('visibilitychange', pauseWhenHidden);
            window.removeEventListener('pagehide', stop);
            window.clearTimeout(wait.current);
            request.current++;
            audio?.pause();
        };
    }, []);

    function play(mark: Mark, together = false) {
        const audio = player.current;
        if (!audio) return;
        stop();
        const id = request.current;
        setSelected(mark);
        setSequence(together);
        setFailed(false);
        const fail = () => {
            if (request.current !== id) return;
            stop();
            setFailed(true);
        };
        audio.src = syllable(letter, mark).audio;
        audio.onerror = fail;
        audio.onended = () => {
            if (request.current !== id) return;
            const next = harakat[harakat.indexOf(mark) + 1];
            if (together && next) {
                wait.current = window.setTimeout(() => play(next, true), 2100);
            } else {
                setSequence(false);
            }
        };
        audio.play().catch(fail);
    }

    function reset() {
        stop();
        setSelected(null);
        setFailed(false);
    }

    return { player, selected, sequence, failed, play, stop, reset };
}
