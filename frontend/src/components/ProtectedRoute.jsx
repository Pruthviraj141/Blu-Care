// src/components/ProtectedRoute.jsx
import React from 'react';
import { useAuth } from '@clerk/clerk-react';
import { Navigate, Outlet } from 'react-router-dom';
import { motion } from 'motion/react';
import BluCareLogo from './common/BluCareLogo';

const ProtectedRoute = () => {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <div className="workspace-root min-h-dvh w-full flex flex-col items-center justify-center bg-[var(--bg-app)] text-[var(--text-primary)] p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center gap-5 text-center"
        >
          <div className="relative flex items-center justify-center">
            <motion.div
              animate={{ scale: [1, 1.18, 1], opacity: [0.35, 0.1, 0.35] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute w-16 h-16 rounded-full bg-[var(--clinical-teal)]/25"
            />
            <BluCareLogo size={48} className="relative z-10 shadow-md rounded-2xl" />
          </div>

          <div className="space-y-1.5">
            <p className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
              BluCare<span className="text-[var(--clinical-teal)]">+</span>
            </p>
            <div className="w-28 h-1 rounded-full bg-[var(--bg-elevated)] overflow-hidden mx-auto">
              <motion.div
                animate={{ x: ['-100%', '100%'] }}
                transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                className="w-1/2 h-full rounded-full bg-[var(--clinical-teal)]"
              />
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/sign-in" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
