import type { Letter } from '../../../lib/hijaiyah';
import PlayIcon from '../PlayIcon';

interface Props {
    options: Letter[];
    selected: string;
    target: string;
    onAnswer: (slug: string) => void;
}

export default function LetterChoices({ options, selected, target, onAnswer }: Props) {
    return <div className="choice-pair">
        {options.map(option => {
            const result = option.slug !== selected ? undefined : selected === target ? 'correct' : 'wrong';
            return <button key={option.slug} type="button" className="answer" data-letter={option.slug}
                aria-label={`${option.name} (${option.glyph})`} disabled={selected === target} data-result={result}
                onClick={() => onAnswer(option.slug)}>
                <span lang="ar" dir="rtl">{option.glyph}</span>
                {result && <PlayIcon name={result === 'correct' ? 'check' : 'again'} size={28} />}
            </button>;
        })}
    </div>;
}
