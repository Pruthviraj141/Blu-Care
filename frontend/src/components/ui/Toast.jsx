// src/components/ui/Toast.jsx
import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Sparkles } from 'lucide-react';
import { cn } from '../../utils/cn';

const Toast = ({ type = 'info', message }) => {
  const styles = {
    info: {
      icon: Sparkles,
      iconColor: 'text-[#3CAEA3]',
    },
    success: {
      icon: CheckCircle2,
      iconColor: 'text-emerald-400',
    },
    warning: {
      icon: AlertTriangle,
      iconColor: 'text-amber-400',
    },
    error: {
      icon: AlertCircle,
      iconColor: 'text-rose-400',
    },
  };

  const config = styles[type] || styles.info;
  const IconComponent = config.icon;

  return (
    <div
      className={cn(
        'toast-pill inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium tracking-tight whitespace-nowrap shadow-[0_6px_20px_rgba(0,0,0,0.22)]'
      )}
    >
      <IconComponent size={13} className={cn('shrink-0', config.iconColor)} />
      <span>{message}</span>
    </div>
  );
};

export default Toast;
