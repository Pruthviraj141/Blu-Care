// src/pages/LandingPage.jsx
import React from 'react';
import Hero from '../components/Hero';
import CareWorkflowSection from '../components/CareWorkflowSection';
import About from '../components/About';
import Menu from '../components/Menu';
import Contact from '../components/Contact';

const LandingPage = () => {
  return (
    <>
      <Hero />
      <CareWorkflowSection />
      <About />
      <Menu />
      <Contact />
    </>
  );
};

export default LandingPage;
