// The lines extend off the page, but keep the disc and its registration
// marks in the same coordinate system as the portrait across breakpoints.
function Contours() {
  return (
    <svg className="contours" viewBox="0 0 1000 650" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
      {Array.from({ length: 44 }, (_, i) => (
        <path
          key={i}
          d={`M0 ${520 + 8 * i} C220 ${140 + 8 * i}, 390 ${650 - 5 * i}, 610 ${295 + 5 * i} S900 ${45 + 7 * i}, 1060 ${64 + 12 * i}`}
        />
      ))}
    </svg>
  );
}

export default function Portrait() {
  return (
    <div className="portrait">
      <Contours />
      <div className="portrait-disc" aria-hidden="true" />
      <img
        className="portrait-image"
        src="/headshot-hero-1000.webp"
        srcSet="/headshot-hero-600.webp 696w, /headshot-hero-1000.webp 1160w"
        sizes="(min-width: 1328px) 680px, (min-width: 768px) 51vw, 96vw"
        width={1160}
        height={885}
        alt="Chase Roohms"
        fetchPriority="high"
      />
      <span className="registration registration-left" aria-hidden="true" />
      <span className="registration registration-right" aria-hidden="true" />
    </div>
  );
}
