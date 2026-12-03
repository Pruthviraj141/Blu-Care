import { useEffect, useRef } from 'react';
import { Activity, History, MapPin, SunMoon } from 'lucide-react';
import { workflowSteps, coreIntelligence } from '../../constants/index.js';
import '../styles/care-guide.css';

const symbols = [Activity, MapPin, History, SunMoon];

export default function Cocktails() {
  const guide = useRef(null);

  useEffect(() => {
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        entry.target.classList.toggle('care-in-view', entry.isIntersecting);
      }
    }, { rootMargin: '0px 0px -6% 0px' });

    guide.current.querySelectorAll('h2, li, .care-arrow, .care-trace').forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={guide} id="cocktails" className="care-guide" aria-labelledby="care-guide-title">
      <div className="care-spread">
        <div>
          <h2 id="care-guide-title">How BluCare+<br /><em>checks your health.</em></h2>
          <ol className="care-steps">
            {workflowSteps.map(({ name, detail }, index) => (
              <li key={name} style={{ '--care-order': index }}>
                <span className="care-number" aria-hidden="true">0{index + 1}</span>
                <div><h3>{name}</h3><p>{detail}</p></div>
                {index < workflowSteps.length - 1 && (
                  <svg className="care-arrow" viewBox="0 0 28 34" fill="none" aria-hidden="true">
                    <path id={`care-curve-${index}`} pathLength="1" d="M19 2C5 10 5 21 18 29l-9-1m9 1-1-10" />
                    <use href={`#care-curve-${index}`} className="care-arrow-light" />
                  </svg>
                )}
              </li>
            ))}
          </ol>
        </div>
        <aside className="care-sheet" aria-labelledby="everyday-title">
          <h2 id="everyday-title">Built for<br /><em>everyday care.</em></h2>
          <div className="care-trace" aria-hidden="true">
            <svg viewBox="0 0 320 48" preserveAspectRatio="none">
              <path id="care-pulse-line" pathLength="1" d="M0 29h89q7 0 11-6t10 0l4 6h16l8 9 10-35 9 40 9-18 6 4h18q8-12 17 0h113" />
              <use href="#care-pulse-line" className="care-trace-light" />
            </svg>
          </div>
          <ul>{coreIntelligence.map(({ name, detail }, index) => {
            const Icon = symbols[index];
            return (
              <li key={name} style={{ '--care-order': index }}>
                <Icon size={22} strokeWidth={1.5} aria-hidden="true" />
                <div><h3>{name}</h3><p>{detail}</p></div>
              </li>
            );
          })}</ul>
        </aside>
      </div>
    </section>
  );
}
