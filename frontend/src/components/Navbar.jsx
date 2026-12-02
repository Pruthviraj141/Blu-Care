// src/components/Navbar.jsx
import React, { useState, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { Link } from 'react-router-dom';
import { useAuth, useUser } from '@clerk/clerk-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/all';
import { useGSAP } from '@gsap/react';
import BluCareLogo from './common/BluCareLogo';

gsap.registerPlugin(ScrollTrigger);

const Navbar = () => {
  const [theme, setTheme] = useState(localStorage.getItem('blucare_theme') || 'dark');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { isSignedIn } = useAuth();
  const { user } = useUser();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('blucare_theme', theme);
  }, [theme]);

  const toggleTheme = (e) => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!document.startViewTransition || prefersReducedMotion) {
      setTheme(nextTheme);
      return;
    }

    const rect = e?.currentTarget?.getBoundingClientRect?.();
    const x = e?.clientX || (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
    const y = e?.clientY || (rect ? rect.top + rect.height / 2 : window.innerHeight / 2);

    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    document.documentElement.classList.add('theme-transitioning');

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        document.documentElement.setAttribute('data-theme', nextTheme);
        localStorage.setItem('blucare_theme', nextTheme);
        setTheme(nextTheme);
      });
    });

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 1050,
          easing: 'cubic-bezier(0.25, 1, 0.35, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    });

    transition.finished.finally(() => {
      document.documentElement.classList.remove('theme-transitioning');
    });
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  useGSAP(() => {
    if (isMobileMenuOpen) {
      gsap.to('.mobile-shelf', { x: 0, duration: 0.5, ease: 'power3.out' });
    } else {
      gsap.to('.mobile-shelf', { x: '100%', duration: 0.5, ease: 'power3.in' });
    }
  }, [isMobileMenuOpen]);

  useGSAP(() => {
    const navTween = gsap.timeline({
      scrollTrigger: {
        trigger: 'nav',
        start: 'bottom top',
      },
    });

    navTween.fromTo(
      'nav',
      { backgroundColor: 'transparent', backdropFilter: 'blur(0px)' },
      {
        backgroundColor: 'var(--nav-bg)',
        backdropFilter: 'blur(10px)',
        duration: 0.6,
        ease: 'power2.inOut',
      }
    );
  });

  return (
    <>
      <nav className="fixed z-50 w-full h-16 md:h-20 px-4 sm:px-6 md:px-10 flex items-center justify-between">
        <div className="flex items-center justify-between w-full">
          {/* Logo brand link pointing to Landing Page / */}
          <Link
            to="/"
            className="flex items-center gap-2.5 no-underline text-primary font-medium text-base md:text-[1.1rem] tracking-[-0.01em] shrink-0 group"
          >
            <BluCareLogo size={30} className="shrink-0 group-hover:scale-105 transition-transform duration-200" />
            <span className="font-semibold tracking-tight">BluCare<span className="text-gradient">+</span></span>
          </Link>

          <div className="flex items-center gap-2 md:gap-4 lg:gap-8">
            <div className="hidden md:flex items-center gap-6">
              <Link
                to={isSignedIn ? '/app/chat' : '/sign-in'}
                className="cursor-pointer text-nowrap text-[0.9rem] transition-colors text-subdued hover:text-lavender no-underline font-medium"
              >
                {isSignedIn ? 'Open Health Chat' : 'Start Health Check'}
              </Link>

              {isSignedIn ? (
                <Link
                  to="/app/hospitals"
                  className="cursor-pointer text-nowrap text-[0.9rem] transition-colors text-subdued hover:text-lavender no-underline font-medium"
                >
                  Hospitals & 108 Ambulance
                </Link>
              ) : (
                <Link
                  to="/sign-in"
                  className="cursor-pointer text-nowrap text-[0.9rem] transition-colors text-sage hover:underline no-underline font-semibold"
                >
                  Sign In
                </Link>
              )}

              <button onClick={toggleTheme} className="theme-toggle" title="Toggle Theme">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {theme === 'light' ? (
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                  ) : (
                    <>
                      <circle cx="12" cy="12" r="5" />
                      <line x1="12" y1="1" x2="12" y2="3" />
                      <line x1="12" y1="21" x2="12" y2="23" />
                      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                      <line x1="1" y1="12" x2="3" y2="12" />
                      <line x1="21" y1="12" x2="23" y2="12" />
                      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                    </>
                  )}
                </svg>
              </button>
            </div>

            <div className="user-profile hidden md:flex items-center gap-2">
              {isSignedIn ? (
                <Link to="/app/chat" className="flex items-center gap-2 no-underline">
                  {user?.imageUrl ? (
                    <img
                      src={user.imageUrl}
                      alt={user?.fullName || 'User'}
                      className="w-8 h-8 rounded-full border border-sage/30 object-cover shadow-[0_0_10px_var(--glow-sage)]"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-sage/15 border border-sage/30 text-sage flex items-center justify-center font-semibold text-xs shadow-[0_0_10px_var(--glow-sage)]">
                      {(user?.fullName || user?.firstName || 'P').charAt(0)}
                    </div>
                  )}
                  <span className="text-[0.85rem] font-medium text-primary">
                    Hi, {user?.firstName || user?.fullName || 'Patient'}
                  </span>
                </Link>
              ) : (
                <Link
                  to="/sign-in"
                  className="px-4 py-1.5 rounded-full bg-sage/15 border border-sage/30 text-sage text-xs font-semibold hover:bg-sage hover:text-bg-base transition-all no-underline shadow-[0_0_12px_var(--glow-sage)]"
                >
                  Sign In
                </Link>
              )}
            </div>

            {/* Compact Mobile Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="md:hidden theme-toggle min-w-[38px] min-h-[38px] flex items-center justify-center rounded-full"
              title="Toggle Theme"
              aria-label="Toggle Theme"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-4 h-4"
              >
                {theme === 'light' ? (
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                ) : (
                  <>
                    <circle cx="12" cy="12" r="5" />
                    <line x1="12" y1="1" x2="12" y2="3" />
                    <line x1="12" y1="21" x2="12" y2="23" />
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                    <line x1="1" y1="12" x2="3" y2="12" />
                    <line x1="21" y1="12" x2="23" y2="12" />
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                  </>
                )}
              </svg>
            </button>

          </div>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
