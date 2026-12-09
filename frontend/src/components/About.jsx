// src/components/About.jsx
import { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const GALLERY_IMAGES = [
  { src: '/images/abt1.webp', alt: 'Clinical assessment & patient care', label: 'Symptom Check' },
  { src: '/images/abt2.jpg', alt: 'Medical diagnostics & lab review', label: 'Lab Report Review' },
  { src: '/images/abt5.webp', alt: 'Trusted doctor consultation', label: 'Doctor Guidance' },
  { src: '/images/abt3.webp', alt: 'Hospital & OPD care support', label: 'Hospital & OPD' },
  { src: '/images/abt4.webp', alt: '24/7 emergency ambulance readiness', label: '108 Emergency' },
];

const About = () => {
  const sectionRef = useRef(null);
  const carouselRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.4,
  });
  const leftParallax = useTransform(smoothProgress, [0, 1], [-16, 16]);
  const rightParallax = useTransform(smoothProgress, [0, 1], [16, -16]);

  // Gentle auto-advance on mobile carousel unless user interacts
  useEffect(() => {
    const timer = setInterval(() => {
      const el = carouselRef.current;
      if (!el || window.innerWidth >= 768) return;
      setActiveSlide((prev) => {
        const next = (prev + 1) % GALLERY_IMAGES.length;
        const cardWidth = el.firstElementChild?.offsetWidth || 280;
        el.scrollTo({ left: next * (cardWidth + 16), behavior: 'smooth' });
        return next;
      });
    }, 4200);
    return () => clearInterval(timer);
  }, []);

  const scrollCarousel = (dir) => {
    const el = carouselRef.current;
    if (!el) return;
    const next = Math.max(0, Math.min(GALLERY_IMAGES.length - 1, activeSlide + dir));
    setActiveSlide(next);
    const cardWidth = el.firstElementChild?.offsetWidth || 280;
    el.scrollTo({ left: next * (cardWidth + 16), behavior: 'smooth' });
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const cardWidth = el.firstElementChild?.offsetWidth || 280;
    const idx = Math.round(el.scrollLeft / (cardWidth + 16));
    setActiveSlide(Math.max(0, Math.min(GALLERY_IMAGES.length - 1, idx)));
  };

  return (
    <section ref={sectionRef} id="about" className="py-14 sm:py-16 lg:py-24 overflow-hidden bg-bg-base">
      <div className="mb-10 md:mb-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-4">
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="inline-block bg-sage/10 border border-sage/25 text-sage px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider"
            >
              Careful Diagnosis
            </motion.span>

            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.55, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="text-3xl sm:text-5xl md:text-6xl font-sans font-light leading-tight text-primary"
            >
              Every symptom matters <span className="text-subdued">—</span> from{' '}
              <span className="text-gradient font-normal">first check</span> to{' '}
              <span className="text-gradient font-normal">recovery</span>
            </motion.h2>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 flex flex-col justify-end space-y-5"
          >
            <p className="text-secondary text-sm sm:text-base md:text-lg font-light leading-relaxed">
              Every care journey is built on thoughtful review — from understanding your symptoms to planning safe, practical next steps.
            </p>

            <div className="flex items-end gap-4">
              <p className="text-3xl md:text-5xl font-bold text-primary">
                <span className="text-gradient">120k+</span>
              </p>
              <p className="text-xs text-subdued uppercase tracking-widest mb-1.5">
                WHO-Aligned Medical References
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Mobile Swipeable Carousel */}
      <div className="md:hidden">
        <div
          ref={carouselRef}
          onScroll={handleCarouselScroll}
          className="flex overflow-x-auto snap-x snap-mandatory gap-4 px-5 pb-4 scrollbar-none"
        >
          {GALLERY_IMAGES.map((img, i) => (
            <motion.div
              key={i}
              initial={{ filter: 'blur(8px)', opacity: 0, scale: 0.96 }}
              whileInView={{ filter: 'blur(0px)', opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.65, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="snap-center shrink-0 w-[82vw] max-w-[340px] h-64 rounded-3xl overflow-hidden border border-light relative bg-bg-card shadow-base"
            >
              <img src={img.src} alt={img.alt} className="object-cover w-full h-full" />
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/35 to-transparent">
                <span className="text-xs font-semibold text-white tracking-wide">{img.label}</span>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="flex items-center justify-center gap-3 mt-1 px-5">
          <button
            type="button"
            onClick={() => scrollCarousel(-1)}
            disabled={activeSlide === 0}
            className="p-2 rounded-full bg-bg-card border border-light text-secondary disabled:opacity-30 cursor-pointer"
            aria-label="Previous image"
          >
            <ChevronLeft size={16} />
          </button>
          <div className="flex items-center gap-1.5">
            {GALLERY_IMAGES.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === activeSlide ? 'w-5 bg-sage' : 'w-1.5 bg-light'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => scrollCarousel(1)}
            disabled={activeSlide === GALLERY_IMAGES.length - 1}
            className="p-2 rounded-full bg-bg-card border border-light text-secondary disabled:opacity-30 cursor-pointer"
            aria-label="Next image"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Desktop Bento Grid with Apple-Style Scroll-Linked Parallax */}
      <div className="hidden md:grid container mx-auto px-5 grid-cols-12 gap-5">
        <motion.div
          style={{ y: leftParallax }}
          initial={{ opacity: 0, x: -32, scale: 0.97 }}
          whileInView={{ opacity: 1, x: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="col-span-3 rounded-3xl overflow-hidden border border-light h-72 relative group shadow-base"
        >
          <img
            src="/images/abt1.webp"
            alt="Clinical assessment"
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="col-span-6 rounded-3xl overflow-hidden border border-light h-72 relative group shadow-base"
        >
          <img
            src="/images/abt2.jpg"
            alt="Medical diagnostics"
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
          />
        </motion.div>

        <motion.div
          style={{ y: rightParallax }}
          initial={{ opacity: 0, x: 32, scale: 0.97 }}
          whileInView={{ opacity: 1, x: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="col-span-3 rounded-3xl overflow-hidden border border-light h-72 relative group shadow-base"
        >
          <img
            src="/images/abt5.webp"
            alt="Doctor consultation"
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
          />
        </motion.div>

        <motion.div
          style={{ y: leftParallax }}
          initial={{ opacity: 0, x: -32, scale: 0.97 }}
          whileInView={{ opacity: 1, x: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="col-span-8 rounded-3xl overflow-hidden border border-light h-72 relative group shadow-base"
        >
          <img
            src="/images/abt3.webp"
            alt="Hospital and OPD care"
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
          />
        </motion.div>

        <motion.div
          style={{ y: rightParallax }}
          initial={{ opacity: 0, x: 32, scale: 0.97 }}
          whileInView={{ opacity: 1, x: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          className="col-span-4 rounded-3xl overflow-hidden border border-light h-72 relative group shadow-base"
        >
          <img
            src="/images/abt4.webp"
            alt="Emergency 108 readiness"
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
          />
        </motion.div>
      </div>
    </section>
  );
};

export default About;
