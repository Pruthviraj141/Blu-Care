// src/components/auth/AuthShell.jsx
import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Activity, ArrowLeft, Moon, ShieldCheck, Sun } from 'lucide-react';

export function useAuthTheme() {
  const [theme, setTheme] = useState(() => {
    if (typeof window === 'undefined') return 'dark';
    return (
      document.documentElement.getAttribute('data-theme') ||
      localStorage.getItem('blucare_theme') ||
      'dark'
    );
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('blucare_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  return { theme, toggleTheme };
}

export function getClerkAppearance(isDark) {
  return {
    variables: isDark
      ? {
          colorPrimary: '#2E9E93',
          colorBackground: '#13161A',
          colorInputBackground: '#1B2027',
          colorInputText: '#F4F4F5',
          colorText: '#F4F4F5',
          colorTextSecondary: '#9CA3AF',
          colorNeutral: '#9CA3AF',
          colorDanger: '#F87171',
          borderRadius: '0.625rem',
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif',
        }
      : {
          colorPrimary: '#0E7C86',
          colorBackground: '#FFFFFF',
          colorInputBackground: '#F8FAFC',
          colorInputText: '#14313A',
          colorText: '#14313A',
          colorTextSecondary: '#475569',
          colorNeutral: '#475569',
          colorDanger: '#DC2626',
          borderRadius: '0.625rem',
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, sans-serif',
        },
    elements: {
      rootBox: 'w-full',
      cardBox: isDark
        ? 'w-full shadow-2xl rounded-2xl border border-white/10 bg-[#13161A] overflow-hidden'
        : 'w-full shadow-lg rounded-2xl border border-slate-200/90 bg-white overflow-hidden',
      card: 'bg-transparent shadow-none border-none px-6 py-6 sm:px-7 sm:py-7 w-full',
      headerTitle: isDark
        ? 'text-[#F4F4F5] text-xl font-semibold tracking-tight'
        : 'text-[#14313A] text-xl font-semibold tracking-tight',
      headerSubtitle: isDark ? 'text-[#9CA3AF] text-xs' : 'text-[#475569] text-xs',
      socialButtonsBlockButton: isDark
        ? 'bg-[#1B2027] border border-white/12 text-[#F4F4F5] hover:bg-[#222831] hover:border-white/20 text-xs font-medium rounded-xl py-2.5 transition-colors'
        : 'bg-[#F8FAFC] border border-slate-200 text-[#14313A] hover:bg-slate-100 text-xs font-medium rounded-xl py-2.5 transition-colors',
      socialButtonsBlockButtonText: isDark
        ? 'text-[#F4F4F5] font-medium text-xs'
        : 'text-[#14313A] font-medium text-xs',
      dividerLine: isDark ? 'bg-white/10' : 'bg-slate-200',
      dividerText: isDark
        ? 'text-[#7C848E] text-[10px] uppercase tracking-widest'
        : 'text-slate-400 text-[10px] uppercase tracking-widest',
      formFieldLabel: isDark
        ? 'text-[#D1D5DB] text-xs font-medium mb-1'
        : 'text-[#334155] text-xs font-medium mb-1',
      formFieldInput: isDark
        ? 'bg-[#1B2027] border border-white/12 text-[#F4F4F5] placeholder:text-[#6B7280] rounded-xl text-sm py-2.5 focus:border-[#2E9E93] focus:ring-1 focus:ring-[#2E9E93] outline-none'
        : 'bg-[#F8FAFC] border border-slate-200 text-[#14313A] placeholder:text-slate-400 rounded-xl text-sm py-2.5 focus:border-[#0E7C86] focus:ring-1 focus:ring-[#0E7C86] outline-none',
      formButtonPrimary: isDark
        ? 'bg-[#2E9E93] hover:bg-[#25857B] text-[#041514] font-semibold text-sm py-2.5 rounded-xl transition-colors shadow-sm'
        : 'bg-[#0E7C86] hover:bg-[#0B666E] text-white font-semibold text-sm py-2.5 rounded-xl transition-colors shadow-sm',
      footer: isDark
        ? 'bg-[#0F1216] border-t border-white/8 [&>div]:bg-transparent'
        : 'bg-slate-50/90 border-t border-slate-200/80 [&>div]:bg-transparent',
      footerActionLink: isDark
        ? 'text-[#2E9E93] hover:text-[#34D399] hover:underline text-xs font-semibold'
        : 'text-[#0E7C86] hover:underline text-xs font-semibold',
      footerActionText: isDark ? 'text-[#9CA3AF] text-xs' : 'text-slate-500 text-xs',
      identityPreviewText: isDark ? 'text-[#F4F4F5] text-xs' : 'text-[#14313A] text-xs',
      identityPreviewEditButton: isDark ? 'text-[#2E9E93] text-xs' : 'text-[#0E7C86] text-xs',
    },
  };
}

const AuthShell = ({ subtitle, theme, onToggleTheme, children }) => {
  const isDark = theme === 'dark';

  return (
    <div
      className={`min-h-screen w-full flex flex-col items-center justify-center relative p-4 sm:p-6 transition-colors duration-300 ${
        isDark ? 'bg-[#0A0C0F] text-[#F4F4F5]' : 'bg-[#F4F8F8] text-[#14313A]'
      }`}
    >
      {/* Top Bar: Back to Home + Theme Toggle */}
      <div className="w-full max-w-md flex items-center justify-between mb-6">
        <NavLink
          to="/"
          className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors no-underline ${
            isDark
              ? 'border-white/10 bg-[#13161A] text-[#9CA3AF] hover:text-[#F4F4F5] hover:border-white/20'
              : 'border-slate-200 bg-white text-[#475569] hover:text-[#14313A] hover:border-slate-300'
          }`}
        >
          <ArrowLeft size={13} />
          <span>Home</span>
        </NavLink>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border cursor-pointer transition-colors ${
            isDark
              ? 'border-white/10 bg-[#13161A] text-[#D1D5DB] hover:border-white/20'
              : 'border-slate-200 bg-white text-[#334155] hover:border-slate-300'
          }`}
        >
          {isDark ? <Sun size={13} className="text-amber-400" /> : <Moon size={13} className="text-[#0E7C86]" />}
          <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </div>

      {/* Main Container */}
      <div className="w-full max-w-md z-10 space-y-5">
        {/* Brand Header */}
        <div className="text-center space-y-1.5">
          <NavLink to="/" className="inline-flex items-center gap-2.5 no-underline group">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-colors ${
                isDark
                  ? 'bg-[#2E9E93]/15 border-[#2E9E93]/35 text-[#2E9E93]'
                  : 'bg-[#0E7C86]/12 border-[#0E7C86]/30 text-[#0E7C86]'
              }`}
            >
              <Activity size={18} />
            </div>
            <span className="font-semibold text-2xl tracking-tight">
              BluCare<span className={isDark ? 'text-[#2E9E93]' : 'text-[#0E7C86]'}>+</span>
            </span>
          </NavLink>

          <p className={`text-xs ${isDark ? 'text-[#9CA3AF]' : 'text-[#475569]'}`}>{subtitle}</p>
        </div>

        {/* Clerk Component */}
        <div className="w-full flex justify-center">{children}</div>

        {/* Footer Trust Line */}
        <div
          className={`flex items-center justify-center gap-1.5 text-[11px] text-center ${
            isDark ? 'text-[#7C848E]' : 'text-slate-500'
          }`}
        >
          <ShieldCheck size={13} className={isDark ? 'text-[#2E9E93]' : 'text-[#0E7C86]'} />
          <span>Secure patient session · Powered by Clerk</span>
        </div>
      </div>
    </div>
  );
};

export default AuthShell;
