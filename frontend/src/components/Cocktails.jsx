import { useEffect, useRef } from 'react';
import { Activity, History, MapPin, SunMoon } from 'lucide-react';
import { workflowSteps, coreIntelligence } from '../../constants/index.js';
import '../styles/care-guide.css';

const symbols = [Activity, MapPin, History, SunMoon];

export default function Cocktails() {
  const guide = useRef(null);

  useEffect(() => {
    const section = guide.current;
    const targets = [...section.querySelectorAll('[data-care-motion]')];
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    function render() {
      frame = 0;
      const height = window.innerHeight;
      // Read every position before writing styles to avoid forced layouts during scroll.
      const progress = targets.map(target => {
        const { top, height: itemHeight } = target.getBoundingClientRect();
        const distance = Math.max(height * .24, itemHeight);
        return Math.max(0, Math.min(1, (height * .93 - top) / distance));
      });
      targets.forEach((target, index) => {
        target.style.setProperty('--care-progress', progress[index].toFixed(3));
      });
    }

    function update() {
      if (!frame && !reducedMotion.matches) frame = window.requestAnimationFrame(render);
    }

    function syncPreference() {
      if (reducedMotion.matches) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      } else {
        update();
      }
    }

    window.addEventListener('scroll', update, { passive: true, capture: true });
    window.addEventListener('resize', update);
    reducedMotion.addEventListener('change', syncPreference);
    update();

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
      reducedMotion.removeEventListener('change', syncPreference);
    };
  }, []);

  return (
    <section ref={guide} id="cocktails" className="care-guide" aria-labelledby="care-guide-title">
      <div className="care-spread">
        <div className="care-journey">
          <h2 id="care-guide-title">How BluCare+<br /><em>checks your health.</em></h2>
          <ol className="care-steps">
            {workflowSteps.map(({ name, detail }, index) => (
              <li key={name} data-care-motion>
                <span className="care-number" aria-hidden="true">0{index + 1}</span>
                <div><h3>{name}</h3><p>{detail}</p></div>
                {index < workflowSteps.length - 1 && (
                  <svg className="care-arrow" viewBox="0 0 52 40" data-care-motion fill="none" aria-hidden="true">
                    <path id={`care-curve-${index}`} pathLength="1" d="M17 2C17 20 44 11 40 35m-7-7 7 8 7-7" />
                    <use href={`#care-curve-${index}`} className="care-arrow-light" />
                  </svg>
                )}
              </li>
            ))}
          </ol>
        </div>
        <aside className="care-sheet" aria-labelledby="everyday-title">
          <h2 id="everyday-title">Built for<br /><em>everyday care.</em></h2>
          <div className="care-trace" data-care-motion aria-hidden="true">
            <svg viewBox="0 0 320 48" preserveAspectRatio="none">
              <path id="care-pulse-line" pathLength="1" d="M0 29h89q7 0 11-6t10 0l4 6h16l8 9 10-35 9 40 9-18 6 4h18q8-12 17 0h113" />
              <use href="#care-pulse-line" className="care-trace-light" />
            </svg>
          </div>
          <ul>{coreIntelligence.map(({ name, detail }, index) => {
            const Icon = symbols[index];
            return (
              <li key={name} data-care-motion>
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
