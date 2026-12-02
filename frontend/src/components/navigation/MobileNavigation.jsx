// src/components/navigation/MobileNavigation.jsx
import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  MessageSquare,
  Building2,
  User,
  Settings,
  Plus,
} from 'lucide-react';
import { createSession } from '../../utils/chatStorage';
import { useToast } from '../../contexts/ToastContext';

/**
 * Sleek Top Pill Navigation Strip for Mobile Viewports
 * Placed cleanly below TopHeader so the chat composer sits flush at the bottom
 */
const MobileNavigation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { addToast } = useToast();

  const handleQuickNewChat = () => {
    const newSess = createSession('New Health Consultation');
    window.dispatchEvent(new Event('blucare_sessions_updated'));
    navigate(`/app/chat/${newSess.id}`);
    addToast('New consultation initialized', 'info');
  };

  const navItems = [
    { to: '/app/chat', label: 'Chat', icon: MessageSquare },
    { to: '/app/hospitals', label: 'Facilities', icon: Building2 },
    { to: '/app/profile', label: 'Profile', icon: User },
    { to: '/app/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden w-full shrink-0 bg-white/90 backdrop-blur-xl border-b border-[#D8E6E8] px-2.5 py-1.5 z-20"
    >
      <div className="flex items-center justify-between gap-1 max-w-md mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.to === '/app/chat'
              ? location.pathname.startsWith('/app/chat')
              : location.pathname === item.to;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className="relative flex items-center justify-center gap-1.5 flex-1 min-h-[36px] px-2 py-1 rounded-full no-underline select-none active:scale-95 transition-transform"
            >
              {isActive && (
                <motion.span
                  layoutId="mobileTopNavActivePill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 rounded-full bg-[#E6F4F1] border border-[#0E7C86]/25"
                />
              )}
              <Icon
                size={14}
                strokeWidth={isActive ? 2.3 : 1.9}
                className={`relative z-10 shrink-0 transition-colors duration-200 ${
                  isActive ? 'text-[#0E7C86]' : 'text-[#526D75]'
                }`}
              />
              <span
                className={`relative z-10 text-[11px] tracking-tight truncate transition-colors duration-200 ${
                  isActive ? 'text-[#0E7C86] font-semibold' : 'text-[#526D75] font-medium'
                }`}
              >
                {item.label}
              </span>
            </NavLink>
          );
        })}

        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={handleQuickNewChat}
          className="w-8 h-8 rounded-full bg-[#0E7C86] text-white flex items-center justify-center shrink-0 shadow-xs hover:bg-[#0A5C64] transition-colors cursor-pointer ml-0.5"
          title="New Chat"
          aria-label="New Chat"
        >
          <Plus size={16} strokeWidth={2.4} />
        </motion.button>
      </div>
    </nav>
  );
};

export default MobileNavigation;
