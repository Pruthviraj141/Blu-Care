// src/layouts/PublicLayout.jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import { motion, useScroll, useSpring } from 'motion/react';
import Navbar from '../components/Navbar';

const PublicLayout = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <div className="w-full min-h-dvh overflow-x-hidden bg-bg-base text-primary font-sans relative">
      {/* Sleek 2px Top Scroll Progress Bar */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-sage via-[#38BDF8] to-[#2DD4BF] origin-left z-[60] pointer-events-none"
        aria-hidden="true"
      />
      <Navbar />
      <main className="w-full">
        <Outlet />
      </main>
    </div>
  );
};

export default PublicLayout;
