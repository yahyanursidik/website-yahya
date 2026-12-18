import PlayIcon from '../PlayIcon';
import type { Letter } from '../../../lib/hijaiyah';

interface Props { target: Letter; selected: string; onNext: () => void; last: boolean; }

export default function FeedbackBox({ target, selected, onNext, last }: Props) {
    const correct = selected === target.slug;
    return <div className="feedback">
        <p role="status" aria-atomic="true">{selected && (
            correct ? <><PlayIcon name="check" /> Benar, ini {target.name}!</>
            : <>Coba lagi, yuk! {target.hint}</>
        )}</p>
        {correct && <button type="button" className="play-button primary" data-next-question onClick={onNext}>
            {last ? 'Lihat hasil' : 'Lanjut'} <PlayIcon name="right" />
        </button>}
    </div>;
}
