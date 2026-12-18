import { useState } from 'react';
import type { Letter } from '../../../lib/hijaiyah';
import AudioButton from './AudioButton';

export default function ListenChooseGame({ letter, show }: { letter: Letter; show: boolean }) {
    const [peek, setPeek] = useState(false);
    return <div className="example">
        {peek || show ? <span className="big-glyph" lang="ar" dir="rtl">{letter.glyph}</span> : null}
        <div>
            {peek || show ? <strong>{letter.name}</strong> : null}
            <AudioButton audioPath={letter.audio} onFailure={() => setPeek(true)} />
            {!peek && !show && <button className="peek" type="button" onClick={() => setPeek(true)}>Lihat huruf</button>}
        </div>
    </div>;
}
