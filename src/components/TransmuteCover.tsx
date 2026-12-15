// Lines flow into the mark from either side of the cover.
function FileStream() {
  return (
    <g stroke="#ff5039" fill="none" strokeWidth="1.6">
      {Array.from({ length: 30 }, (_, i) => (
        <path key={i} opacity={1 - i / 36} d={`M-30 ${395 - i * 8} C100 ${350 - i * 12}, 34 ${-40 + i * 8}, 320 ${-14 - i * 5}`} />
      ))}
    </g>
  );
}

export default function TransmuteCover() {
  return (
    <div aria-hidden="true" className="transmute-cover">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 840 360" preserveAspectRatio="xMidYMid slice">
        <FileStream />
        <g transform="rotate(180 420 180)"><FileStream /></g>
      </svg>
      <svg className="mr-[.28em] w-[1.18em]" viewBox="0 0 64 64" fill="none">
        <rect fill="#ed3e33" width="64" height="64" rx="14" />
        <path d="M25 14h14M27 15v12L16 44q-4 7 5 7h22q9 0 5-7L37 27V15" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M27 15h10v12l6 10H21l6-10Z" fill="#fff"/>
      </svg>
      Transmute
    </div>
  );
}
