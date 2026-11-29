import { useEffect, useRef, useState } from 'react';
import { VIDEO } from '../data/profile.js';
import { gsap, reveal, prefersReducedMotion } from '../lib/motion.js';

const BASE = import.meta.env.BASE_URL;

/**
 * A facade, not an iframe. A YouTube embed pulls roughly 700 KB and three
 * extra origins on page load even if nobody presses play, so the real player
 * only arrives on click.
 */
export default function Video() {
  const root = useRef(null);
  const frame = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const ctx = gsap.context(() => {
      reveal('[data-reveal]', { scope: root.current, start: 'top 80%' });

      if (!prefersReducedMotion() && frame.current) {
        gsap.fromTo(
          frame.current,
          { scale: 0.82, borderRadius: 28 },
          {
            scale: 1,
            borderRadius: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: frame.current,
              start: 'top 85%',
              end: 'center center',
              scrub: 0.5,
            },
          }
        );
      }
    }, root);
    return () => ctx.revert();
  }, []);

  const src = VIDEO.selfHosted
    ? null
    : `https://www.youtube-nocookie.com/embed/${VIDEO.youtubeId}?autoplay=1&rel=0`;

  return (
    <section className="section video" id="video" ref={root}>
      <div className="shell">
        <div className="section-head">
          <h2 className="section-title">In motion</h2>
          <span className="eyebrow">06 — Walkthrough</span>
        </div>
      </div>

      <div className="video__frame" ref={frame}>
        {/* Self-hosted takes priority when a file is set in data/profile.js */}
        {VIDEO.selfHosted ? (
          <video
            className="video__file"
            controls
            preload="none"
            playsInline
            poster={`${BASE}img/work/moviefliq.jpg`}
            width="1280"
            height="720"
          >
            <source src={`${BASE}${VIDEO.selfHosted}`} type="video/mp4" />
          </video>
        ) : playing ? (
          <iframe
            className="video__embed"
            src={src}
            title={VIDEO.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button className="video__facade" onClick={() => setPlaying(true)}>
            <img
              src={`${BASE}img/work/moviefliq.jpg`}
              width="960" height="470"
              loading="lazy" decoding="async"
              alt=""
            />
            <span className="video__play" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            <span className="sr-only">Play {VIDEO.title}</span>
          </button>
        )}
      </div>
    </section>
  );
}
