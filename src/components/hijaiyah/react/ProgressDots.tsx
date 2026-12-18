export default function ProgressDots({ current, total }: { current: number; total: number }) {
    return <div className="question-meter">
        <span role="status" aria-atomic="true">{current} dari {total}</span>
        <span className="steps" aria-hidden="true">
            {Array.from({ length: total }, (_, i) => (
                <span key={i} data-step={i + 1 === current ? 'now' : i < current ? 'past' : 'later'}
                    className={i + 1 === current ? 'island-art' : undefined}
                    data-art={i + 1 === current ? '8' : undefined} />
            ))}
        </span>
    </div>;
}
