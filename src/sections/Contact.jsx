import { useEffect, useRef, useState } from 'react';
import { profile, CONTACT_ENDPOINT } from '../data/profile.js';
import { gsap, reveal } from '../lib/motion.js';

export default function Contact() {
  const root = useRef(null);
  const form = useRef(null);
  const [state, setState] = useState({ busy: false, message: null, error: false });

  useEffect(() => {
    const ctx = gsap.context(() => {
      reveal('[data-reveal]', { scope: root.current, start: 'top 80%', stagger: 0.08 });
    }, root);
    return () => ctx.revert();
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    const el = form.current;
    if (!el) return;

    // Honeypot: real people never fill this in.
    if (el.elements.company?.value) return;

    setState({ busy: true, message: 'Sending…', error: false });

    try {
      // URLSearchParams reproduces exactly the url-encoded body the old
      // jQuery .serialize() sent, which is what the Apps Script parses.
      // A bare FormData would send multipart and silently drop the fields.
      await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        body: new URLSearchParams(new FormData(el)),
      });
      el.reset();
      setState({ busy: false, message: 'Thanks. I will get back to you shortly.', error: false });
    } catch {
      setState({
        busy: false,
        error: true,
        message: `Could not send. Email me directly at ${profile.email}.`,
      });
    }
  };

  return (
    <section className="section contact" id="contact" ref={root}>
      <div className="shell">
        <div className="section-head">
          <h2 className="section-title">Get in touch</h2>
          <span className="eyebrow">07 — Say hello</span>
        </div>

        <a className="contact__email" href={`mailto:${profile.email}`} data-reveal>
          {profile.email}
        </a>

        <div className="contact__grid">
          <div className="contact__details" data-reveal>
            <dl>
              <div>
                <dt className="eyebrow">Phone</dt>
                <dd>
                  {profile.phones.map((p) => (
                    <a key={p} href={`tel:${p.replace(/\s/g, '')}`}>{p}</a>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="eyebrow">Location</dt>
                <dd>{profile.location}</dd>
              </div>
              <div>
                <dt className="eyebrow">Elsewhere</dt>
                <dd className="contact__socials">
                  {profile.socials.map((s) => (
                    <a key={s.label} href={s.href} target="_blank" rel="noopener">{s.label}</a>
                  ))}
                </dd>
              </div>
            </dl>
          </div>

          <form className="contact__form" ref={form} onSubmit={onSubmit} data-reveal noValidate>
            <div className="field">
              <label htmlFor="Name">Name</label>
              <input id="Name" name="Name" type="text" autoComplete="name" required />
            </div>
            <div className="field">
              <label htmlFor="Email">Email</label>
              <input id="Email" name="Email" type="email" autoComplete="email" required />
            </div>
            <div className="field">
              <label htmlFor="Phone">Phone</label>
              <input id="Phone" name="Phone" type="tel" autoComplete="tel" />
            </div>
            <div className="field">
              {/* The field name below has a typo in it, but the Google Apps
                  Script behind this form reads `lMessage`, so it has to stay. */}
              <label htmlFor="lMessage">Message</label>
              <textarea id="lMessage" name="lMessage" rows="5" required />
            </div>

            <div className="field field--trap" aria-hidden="true">
              <label htmlFor="company">Company</label>
              <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <button className="btn" type="submit" disabled={state.busy}>
              {state.busy ? 'Sending…' : 'Send message'}
            </button>

            <p
              className={`form-status${state.error ? ' is-error' : ''}`}
              role="status"
              aria-live="polite"
            >
              {state.message}
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
