import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import PlayIcon from '../PlayIcon';

type Point = { x: number; y: number };

export default function TracingBoard({ glyph, name }: { glyph: string; name: string }) {
    const [lines, setLines] = useState<string[]>([]);
    const pointer = useRef<number | null>(null);
    const [cursor, setCursor] = useState<Point>({ x: 160, y: 60 });
    const [drawing, setDrawing] = useState(false);

    function point(event: PointerEvent<SVGSVGElement>): Point {
        const box = event.currentTarget.getBoundingClientRect();
        return { x: Math.round((event.clientX - box.left) * 320 / box.width),
            y: Math.round((event.clientY - box.top) * 240 / box.height) };
    }
    function start({ x, y }: Point) {
        setLines(prev => [...prev, `M${x} ${y}l.1 .1`]);
    }
    function extend({ x, y }: Point) {
        setLines(prev => prev.length ? [...prev.slice(0, -1), prev[prev.length - 1] + `L${x} ${y}`] : prev);
    }
    function onKey(event: KeyboardEvent<SVGSVGElement>) {
        if (event.key === 'Escape') { setDrawing(false); return; }
        if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            if (event.repeat) return;
            if (!drawing) start(cursor);
            setDrawing(!drawing);
            return;
        }
        const delta: Record<string, number[]> = { ArrowDown: [0, 8], ArrowUp: [0, -8], ArrowLeft: [-8, 0], ArrowRight: [8, 0] };
        const move = delta[event.key];
        if (!move) return;
        event.preventDefault();
        const next = {x: Math.max(0, Math.min(320, cursor.x + move[0])), y: Math.max(0, Math.min(240, cursor.y + move[1]))};
        setCursor(next);
        if (drawing) extend(next);
    }
    return <div className="tracer">
        <div className="drawing-paper">
            <span lang="ar" dir="rtl">{glyph}</span>
            <svg viewBox="0 0 320 240" tabIndex={0} role="group"
                aria-label={`Papan untuk menebalkan huruf ${name}`} aria-describedby="drawing-instructions"
                onPointerDown={event => {
                    if (event.button !== 0 || pointer.current !== null) return;
                    event.currentTarget.setPointerCapture(event.pointerId);
                    pointer.current = event.pointerId;
                    setDrawing(false);
                    start(point(event));
                }}
                onPointerMove={event => { if (pointer.current === event.pointerId) extend(point(event)); }}
                onLostPointerCapture={() => { pointer.current = null; }}
                onKeyDown={onKey} onBlur={() => setDrawing(false)}>
                {lines.map((line, i) => <path key={i} d={line} fill="none" stroke="currentColor"
                    strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />)}
                <circle className="pen-cursor" cx={cursor.x} cy={cursor.y} r="8"
                    stroke="currentColor" fill={drawing ? 'currentColor' : 'white'} strokeWidth="3" />
            </svg>
        </div>
        <div className="pen-tools">
            <button type="button" disabled={!lines.length} onClick={() => setLines(prev => prev.slice(0, -1))}>
                <PlayIcon name="undo" />Urungkan
            </button>
            <button type="button" disabled={!lines.length} onClick={() => setLines([])}>
                <PlayIcon name="clear" />Hapus
            </button>
        </div>
        <p id="drawing-instructions">Gerakkan pensil dengan tombol panah. Spasi untuk mulai atau berhenti menggambar.</p>
    </div>;
}
