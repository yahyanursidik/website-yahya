const paths = {
    home: 'M3 10.5 12 3l9 7.5V19a2 2 0 0 1-2 2h-4v-6H9v6H5a2 2 0 0 1-2-2z',
    map: 'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9l4 .5M5 13l4 .5',
    medal: 'M8 14l-2 7 6-3 6 3-2-7M19 9a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM9 9l2 2 4-4',
    adult: 'M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM2 20v-1a6 6 0 0 1 12 0v1M21 11a2.8 2.8 0 1 1-5.6 0 2.8 2.8 0 0 1 5.6 0ZM16 16q6-1 6 4',
    play: 'M6 4.7a1.6 1.6 0 0 1 2.4-1.4l12 7.3a1.65 1.65 0 0 1 0 2.8l-12 7.3A1.6 1.6 0 0 1 6 19.3z',
    sound: 'M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8M19 4.5a10.5 10.5 0 0 1 0 15',
    pause: 'M8 5v14M16 5v14',
    flag: 'M5 21V4c5-5 9 4 15 0v10c-6 4-10-5-15 0',
    right: 'M4 12h16m-7-7 7 7-7 7',
    left: 'M20 12H4m7-7-7 7 7 7',
    down: 'm5 9 7 7 7-7',
    check: 'm4 12 5 5L20 6',
    again: 'M3 10a9 9 0 1 1 2 8M3 4v6h6',
    pencil: 'M3 21l1-6L16 3q1-1 2 0l3 3q1 1 0 2L9 20zM13 6l5 5M4 15l5 5',
    undo: 'M10 4 3 11l7 7M4 11h10q7 0 7 9',
    clear: 'M9 20l-6-6a2 2 0 0 1 0-3l8-8q1-1 3 0l7 7q1 1 0 3l-7 7H9zm-3-12 10 10m-2 2h8',
    print: 'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z',
};

export default function PlayIcon({ name, size = 23 }: { name: keyof typeof paths; size?: number }) {
    return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
        fill={name === 'play' ? 'currentColor' : 'none'} stroke="currentColor"
        strokeWidth={name === 'pause' ? 4 : 2.1} strokeLinecap="round" strokeLinejoin="round">
        <path d={paths[name]} />
    </svg>;
}
