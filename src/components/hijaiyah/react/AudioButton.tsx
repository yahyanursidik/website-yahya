import { useEffect, useRef, useState } from 'react';
import PlayIcon from '../PlayIcon';

interface Props { audioPath: string; onFailure?: () => void; }

export default function AudioButton({ audioPath, onFailure }: Props) {
    const ref = useRef<HTMLAudioElement>(null);
    const [playing, setPlaying] = useState(false);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        const player = ref.current;
        return () => player?.pause();
    }, []);

    async function toggle() {
        const player = ref.current;
        if (!player) return;
        if (!player.paused) {
            player.pause();
            return;
        }
        try {
            if (failed) player.load();
            player.currentTime = 0;
            await player.play();
            setFailed(false);
        } catch (error) {
            if (error instanceof DOMException && error.name === 'AbortError') return;
            setPlaying(false);
            setFailed(true);
            onFailure?.();
        }
    }

    return <div className="listen">
        <button type="button" className="play-button sea" onClick={toggle}>
            <PlayIcon name={playing ? 'pause' : 'sound'} size={27} />
            {playing ? 'Berhenti' : failed ? 'Coba suara lagi' : 'Dengar'}
        </button>
        <audio ref={ref} src={audioPath} onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} preload="none" />
        {failed && <p role="status">Suara belum terdengar. Lihat bentuknya, ya.</p>}
    </div>;
}
