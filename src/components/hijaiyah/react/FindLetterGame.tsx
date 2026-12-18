import type { Letter } from '../../../lib/hijaiyah';
import AudioButton from './AudioButton';

export default function FindLetterGame({ letter }: { letter: Letter }) {
    return <div className="example">
        <span className="big-glyph" lang="ar" dir="rtl">{letter.glyph}</span>
        <div>
            <strong>{letter.name}</strong>
            {letter.audio && <AudioButton audioPath={letter.audio} />}
        </div>
    </div>;
}
