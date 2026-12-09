// src/components/CareWorkflowSection.jsx - Responsive Two-Card Care Workflow & Everyday Care
import { motion } from 'motion/react';
import { workflowSteps, coreIntelligence } from '../../constants/index.js';

const IOS_EASE = [0.16, 1, 0.3, 1];

const EnergyStepConnector = ({ flip = false, delay = 0 }) => {
  const d = flip
    ? 'M 60 2 C 44 12, 44 26, 60 36'
    : 'M 60 2 C 76 12, 76 26, 60 36';
  const markerId = `goldArrow-${flip ? 'L' : 'R'}`;
  const gradId = `goldBeam-${flip ? 'L' : 'R'}`;

  return (
    <motion.div
      initial={{ opacity: 0, scaleY: 0.4, y: -4 }}
      whileInView={{ opacity: 1, scaleY: 1, y: 0 }}
      viewport={{ once: false, amount: 0.25 }}
      transition={{ duration: 0.45, delay: delay * 0.4, ease: IOS_EASE }}
      className="flex justify-center py-0.5 origin-top"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 120 40"
        fill="none"
        className="w-24 sm:w-28 h-8 sm:h-9 overflow-visible"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <marker
            id={markerId}
            viewBox="0 0 10 10"
            refX="7"
            refY="5"
            markerWidth="5.5"
            markerHeight="5.5"
            orient="auto-start-reverse"
          >
            <path
              d="M 1.5 1.5 L 8.5 5 L 1.5 8.5"
              fill="none"
              stroke="#FACC15"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </marker>
        </defs>

        <path
          d={d}
          stroke="var(--border-light)"
          strokeWidth="2.75"
          strokeLinecap="round"
          markerEnd={`url(#${markerId})`}
        />

        <motion.path
          d={d}
          stroke={`url(#${gradId})`}
          strokeWidth="3.2"
          strokeLinecap="round"
          style={{ filter: 'drop-shadow(0 0 4px rgba(250, 204, 21, 0.4))' }}
          initial={{ pathLength: 0.38, pathOffset: 0, opacity: 0 }}
          animate={{
            pathOffset: [0, 0.65],
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            duration: 1.35,
            repeat: Infinity,
            repeatDelay: 0.25,
            delay,
            ease: 'easeInOut',
          }}
        />
      </svg>
    </motion.div>
  );
};

const CareWorkflowSection = () => {
  return (
    <section
      id="cocktails"
      className="relative overflow-hidden bg-bg-surface py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-8"
    >
      {/* Decorative Leaves — strictly absolute so they never push layout flow */}
      <img
        src="/images/cocktail-left-leaf.png"
        alt=""
        aria-hidden="true"
        id="c-left-leaf"
        className="hidden lg:block absolute top-0 left-0 w-44 xl:w-56 opacity-12 pointer-events-none select-none"
      />
      <img
        src="/images/cocktail-right-leaf.png"
        alt=""
        aria-hidden="true"
        id="c-right-leaf"
        className="hidden lg:block absolute bottom-0 right-0 w-44 xl:w-56 opacity-12 pointer-events-none select-none"
      />

      <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-stretch">
        {/* Card 1: 4-Step Health Check Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.12 }}
          transition={{ duration: 0.5, ease: IOS_EASE }}
          className="p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-3xl bg-bg-card border border-light shadow-base flex flex-col"
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5 mb-5 sm:mb-6">
            <h2 className="text-gradient uppercase tracking-wider text-xs sm:text-sm font-semibold">
              How BluCare+ Checks Your Health
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-sage bg-sage/10 border border-sage/20 px-2.5 py-1 rounded-full shrink-0">
              <motion.span
                animate={{ scale: [1, 1.4, 1], opacity: [0.55, 1, 0.55] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                className="w-1.5 h-1.5 rounded-full bg-sage"
              />
              4 Steps
            </span>
          </div>

          <div className="relative flex-1">
            <div className="hidden sm:block absolute left-3 top-4 bottom-4 w-[2px] bg-light rounded-full overflow-hidden">
              <motion.div
                animate={{ y: ['-20%', '120%'] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                className="w-full h-14 bg-gradient-to-b from-transparent via-sage to-transparent"
              />
            </div>

            <div className="space-y-1 sm:pl-7">
              {workflowSteps.map(({ name, country, detail, price }, idx) => {
                const fromLeft = idx % 2 === 0;
                return (
                  <div key={name}>
                    <motion.div
                      initial={{ opacity: 0, x: fromLeft ? -16 : 16 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: false, amount: 0.15 }}
                      transition={{ duration: 0.45, delay: idx * 0.05, ease: IOS_EASE }}
                      whileTap={{ scale: 0.99 }}
                      className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-bg-base/70 border border-light hover:border-sage/35 transition-colors flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="text-primary text-sm sm:text-base lg:text-lg font-medium leading-snug">
                          {name}
                        </h3>
                        <p className="text-subdued text-[11px] mt-0.5 uppercase tracking-wider truncate">
                          {country} · {detail}
                        </p>
                      </div>
                      <span className="text-sage font-mono text-xs font-semibold px-2.5 py-1 rounded-full bg-sage/10 border border-sage/20 shrink-0">
                        {price}
                      </span>
                    </motion.div>

                    {idx < workflowSteps.length - 1 && (
                      <EnergyStepConnector flip={fromLeft} delay={idx * 0.2} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Card 2: Built For Everyday Care */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.12 }}
          transition={{ duration: 0.5, delay: 0.06, ease: IOS_EASE }}
          className="p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-3xl bg-bg-card border border-light shadow-base flex flex-col"
        >
          <div className="flex items-center justify-between gap-3 mb-5 sm:mb-6">
            <h2 className="text-gradient uppercase tracking-wider text-xs sm:text-sm font-semibold">
              Built For Everyday Care
            </h2>
            <svg width="76" height="24" viewBox="0 0 84 26" fill="none" aria-hidden="true" className="shrink-0">
              <path
                d="M2 14H20L25 5L31 22L37 9L41 14H82"
                stroke="var(--border-light)"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <motion.path
                d="M2 14H20L25 5L31 22L37 9L41 14H82"
                stroke="#FACC15"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0.35, pathOffset: 0, opacity: 0 }}
                animate={{ pathOffset: [0, 0.7], opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
              />
            </svg>
          </div>

          <div className="flex-1 flex flex-col justify-between gap-3 sm:gap-4">
            {coreIntelligence.map(({ name, country, detail, price }, idx) => {
              const fromLeft = idx % 2 === 1;
              return (
                <motion.div
                  key={name}
                  initial={{ opacity: 0, x: fromLeft ? -16 : 16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: false, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: idx * 0.05, ease: IOS_EASE }}
                  whileTap={{ scale: 0.99 }}
                  className="p-3.5 sm:p-4 lg:p-5 rounded-xl sm:rounded-2xl bg-bg-base/70 border border-light hover:border-sage/35 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="text-primary text-sm sm:text-base lg:text-lg font-medium leading-snug">
                      {name}
                    </h3>
                    <p className="text-subdued text-[11px] mt-0.5 uppercase tracking-wider truncate">
                      {country} · {detail}
                    </p>
                  </div>
                  <span className="text-sage font-mono text-xs font-semibold px-2.5 py-1 rounded-full bg-sage/10 border border-sage/20 shrink-0">
                    {price}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CareWorkflowSection;
