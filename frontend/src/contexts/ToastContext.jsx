// src/contexts/ToastContext.jsx
import React, { createContext, useContext, useCallback } from 'react';
import { Toaster, toast } from 'sonner';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const removeToast = useCallback((id) => {
    toast.dismiss(id);
  }, []);

  const addToast = useCallback((message, type = 'info', duration = 1800) => {
    const opts = { duration };
    if (type === 'success') return toast.success(message, opts);
    if (type === 'error') return toast.error(message, opts);
    if (type === 'warning') return toast.warning(message, opts);
    return toast(message, opts);
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      <Toaster
        position="bottom-center"
        toastOptions={{
          className: 'toast-pill !rounded-full !px-4 !py-2 !text-xs !font-medium !shadow-lg',
        }}
      />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
