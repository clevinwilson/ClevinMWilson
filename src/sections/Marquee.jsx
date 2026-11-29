import { useEffect, useRef } from 'react';

const WORDS = [
  'Generative AI', 'RAG', 'LangChain', 'Vector Search', 'React', 'TypeScript',
  'Node.js', 'FastAPI', 'PostgreSQL', 'Prisma', 'Docker', 'AWS', 'Qdrant',
  'Prompt Engineering', 'Next.js', 'Angular', 'Electron',
];

/**
 * A continuous ticker. Pure CSS transform, with scroll velocity nudging the
 * skew so it feels connected to the page without a scroll callback per frame.
 */
export default function Marquee() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let raf;
    const tick = () => {
      const v = window.__lenis?.velocity ?? 0;
      const skew = Math.max(-8, Math.min(8, v * 0.18));
      el.style.setProperty('--skew', `${skew}deg`);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const row = WORDS.map((w) => (
    <span className="marquee__item" key={w}>
      {w}
      <span className="marquee__sep" aria-hidden="true">✦</span>
    </span>
  ));

  return (
    <div className="marquee" ref={ref} aria-hidden="true">
      <div className="marquee__track">
        {row}{row}
      </div>
    </div>
  );
}
