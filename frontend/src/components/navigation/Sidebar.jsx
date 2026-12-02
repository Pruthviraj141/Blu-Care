// src/components/navigation/Sidebar.jsx
import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate, useParams, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  Plus,
  MessageSquare,
  Pencil,
  Trash2,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Building2,
  User,
  Settings,
  HelpCircle,
} from 'lucide-react';
import BluCareLogo from '../common/BluCareLogo';
import {
  getSessions,
  createSession,
  renameSession,
  deleteSession,
  groupSessionsByDate,
  setActiveSessionId,
} from '../../utils/chatStorage';
import { useToast } from '../../contexts/ToastContext';

/**
 * ChatGPT / Gemini-style Left Sidebar & Smooth Mobile Slide-Over Drawer
 * Houses primary navigation (Chat, Facilities, Profile, Settings, Help) + Chat History
 */
const Sidebar = ({ isCollapsed, setIsCollapsed, isMobileOpen, onCloseMobile }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { sessionId } = useParams();
  const { addToast } = useToast();

  const [sessions, setSessions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');

  const loadSessions = () => {
    const list = getSessions();
    setSessions(list);
  };

  useEffect(() => {
    loadSessions();

    const handleStorageChange = () => loadSessions();
    window.addEventListener('blucare_sessions_updated', handleStorageChange);
    return () => window.removeEventListener('blucare_sessions_updated', handleStorageChange);
  }, [location.pathname]);

  const handleCreateNewChat = () => {
    const newSess = createSession('New Health Consultation');
    loadSessions();
    window.dispatchEvent(new Event('blucare_sessions_updated'));
    navigate(`/app/chat/${newSess.id}`);
    if (onCloseMobile) onCloseMobile();
    addToast('New chat', 'info', 450);
  };

  const handleStartRename = (e, sess) => {
    e.stopPropagation();
    e.preventDefault();
    setEditingId(sess.id);
    setEditingTitle(sess.title);
  };

  const handleSaveRename = (e, id) => {
    e.stopPropagation();
    e.preventDefault();
    if (editingTitle.trim()) {
      renameSession(id, editingTitle.trim());
      loadSessions();
      window.dispatchEvent(new Event('blucare_sessions_updated'));
      addToast('Conversation renamed', 'success');
    }
    setEditingId(null);
  };

  const handleCancelRename = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setEditingId(null);
  };

  const handleDelete = (e, id, title) => {
    e.stopPropagation();
    e.preventDefault();
    deleteSession(id);
    loadSessions();
    window.dispatchEvent(new Event('blucare_sessions_updated'));
    addToast(`Deleted "${title || 'Chat'}"`, 'info');

    if (sessionId === id) {
      navigate('/app/chat');
    }
  };

  const grouped = groupSessionsByDate(sessions);

  const primaryNav = [
    { to: '/app/hospitals', label: 'Hospitals & Clinics', icon: Building2 },
    { to: '/app/profile', label: 'Health Profile', icon: User },
    { to: '/app/settings', label: 'Settings', icon: Settings },
    { to: '/app/help', label: 'Help & Emergency', icon: HelpCircle },
  ];

  const renderSessionItem = (sess, isMobileDrawer = false) => {
    const isActive = location.pathname === `/app/chat/${sess.id}` || location.pathname === `/chat/${sess.id}`;
    const isEditing = editingId === sess.id;
    const collapsed = isCollapsed && !isMobileDrawer;

    if (isEditing) {
      return (
        <div key={sess.id} className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--clinical-teal)]/40">
          <input
            type="text"
            autoFocus
            value={editingTitle}
            onChange={(e) => setEditingTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSaveRename(e, sess.id);
              if (e.key === 'Escape') handleCancelRename(e);
            }}
            className="flex-1 bg-transparent text-xs text-[var(--text-primary)] outline-none min-w-0 font-sans"
          />
          <button
            type="button"
            onClick={(e) => handleSaveRename(e, sess.id)}
            className="p-1.5 text-[var(--clinical-teal)] hover:bg-[var(--bg-elevated)] rounded-lg cursor-pointer"
            title="Save"
          >
            <Check size={13} />
          </button>
          <button
            type="button"
            onClick={handleCancelRename}
            className="p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] rounded-lg cursor-pointer"
            title="Cancel"
          >
            <X size={13} />
          </button>
        </div>
      );
    }

    return (
      <NavLink
        key={sess.id}
        to={`/app/chat/${sess.id}`}
        onClick={() => {
          setActiveSessionId(sess.id);
          if (onCloseMobile) onCloseMobile();
        }}
        title={collapsed ? sess.title : undefined}
        className={`group relative flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs font-medium transition-all no-underline ${
          isActive
            ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-strong)] shadow-2xs'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] border border-transparent'
        }`}
      >
        {isActive && (
          <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[var(--clinical-teal)]" />
        )}

        <div className="flex items-center gap-2.5 min-w-0 flex-1 pl-1">
          <MessageSquare
            size={14}
            className={`shrink-0 ${isActive ? 'text-[var(--clinical-teal)]' : 'text-[var(--text-muted)] group-hover:text-[var(--text-primary)]'}`}
          />
          {!collapsed && <span className="truncate">{sess.title}</span>}
        </div>

        {!collapsed && (
          <div className="flex items-center gap-0.5 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity shrink-0">
            <button
              type="button"
              onClick={(e) => handleStartRename(e, sess)}
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
              title="Rename"
            >
              <Pencil size={11} />
            </button>
            <button
              type="button"
              onClick={(e) => handleDelete(e, sess.id, sess.title)}
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--severity-emergency)] hover:bg-[var(--severity-emergency)]/10 transition-colors cursor-pointer"
              title="Delete"
            >
              <Trash2 size={11} />
            </button>
          </div>
        )}
      </NavLink>
    );
  };

  const renderSidebarInner = (isMobileDrawer = false) => {
    const collapsed = isCollapsed && !isMobileDrawer;

    return (
      <aside
        role="navigation"
        aria-label="Main Navigation"
        aria-expanded={!collapsed}
        className={`h-full shrink-0 z-40 bg-[var(--bg-subtle)] border-r border-[var(--border-subtle)] transition-[width,background-color] duration-200 ease-in-out flex flex-col justify-between ${
          isMobileDrawer ? 'w-full' : collapsed ? 'w-16' : 'w-64'
        }`}
      >
        {/* Top Section */}
        <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
          {/* Brand Header */}
          <div className="h-14 flex items-center justify-between px-3.5 border-b border-[var(--border-subtle)] shrink-0">
            <NavLink
              to="/"
              onClick={() => isMobileDrawer && onCloseMobile?.()}
              className="flex items-center gap-2.5 no-underline shrink-0 group focus-visible:outline-2 focus-visible:outline-[var(--border-focus)] rounded-lg"
              title="BluCare+ Home"
            >
              <BluCareLogo size={32} className="shrink-0 group-hover:scale-105 transition-transform duration-200" />

              {!collapsed && (
                <span className="text-[var(--text-primary)] font-semibold text-sm tracking-tight whitespace-nowrap">
                  BluCare<span className="text-[var(--clinical-teal)]">+</span>
                </span>
              )}
            </NavLink>

            {isMobileDrawer ? (
              <button
                type="button"
                onClick={onCloseMobile}
                className="min-w-[38px] min-h-[38px] flex items-center justify-center rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
                aria-label="Close Menu"
              >
                <X size={18} />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="hidden md:flex p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer shrink-0"
                title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                aria-label={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
              >
                {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
              </button>
            )}
          </div>

          {/* New Chat CTA Button */}
          <div className="p-3 shrink-0">
            <button
              type="button"
              onClick={handleCreateNewChat}
              className={`w-full flex items-center justify-center gap-2 h-10 rounded-xl tactile-btn font-medium text-xs cursor-pointer ${
                collapsed ? 'px-2' : 'px-3.5'
              }`}
              title="New Chat"
            >
              <Plus size={16} className="shrink-0" />
              {!collapsed && <span className="font-sans">New Chat</span>}
            </button>
          </div>

          {/* Primary Workspace Navigation (ChatGPT / Gemini Style) */}
          <div className="px-2.5 pb-2.5 space-y-0.5 border-b border-[var(--border-subtle)] shrink-0">
            {primaryNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => isMobileDrawer && onCloseMobile?.()}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-all no-underline ${
                      collapsed ? 'justify-center' : ''
                    } ${
                      isActive
                        ? 'bg-[var(--clinical-teal)]/12 text-[var(--clinical-teal)] border border-[var(--clinical-teal)]/25 shadow-2xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]/70 border border-transparent'
                    }`
                  }
                >
                  <Icon size={15} className="shrink-0" />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              );
            })}
          </div>

          {/* Chronological Chat History List */}
          <div className="flex-1 overflow-y-auto px-2.5 py-2.5 space-y-3 scrollbar-thin">
            {grouped.today.length > 0 && (
              <div className="space-y-0.5">
                {!collapsed && (
                  <p className="px-2 text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Today
                  </p>
                )}
                {grouped.today.map((s) => renderSessionItem(s, isMobileDrawer))}
              </div>
            )}

            {grouped.yesterday.length > 0 && (
              <div className="space-y-0.5">
                {!collapsed && (
                  <p className="px-2 text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Yesterday
                  </p>
                )}
                {grouped.yesterday.map((s) => renderSessionItem(s, isMobileDrawer))}
              </div>
            )}

            {grouped.last7Days.length > 0 && (
              <div className="space-y-0.5">
                {!collapsed && (
                  <p className="px-2 text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Previous 7 Days
                  </p>
                )}
                {grouped.last7Days.map((s) => renderSessionItem(s, isMobileDrawer))}
              </div>
            )}

            {grouped.older.length > 0 && (
              <div className="space-y-0.5">
                {!collapsed && (
                  <p className="px-2 text-[10px] font-mono uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Older
                  </p>
                )}
                {grouped.older.map((s) => renderSessionItem(s, isMobileDrawer))}
              </div>
            )}

            {sessions.length === 0 && !collapsed && (
              <div className="py-6 text-center text-[var(--text-muted)] space-y-1.5">
                <Sparkles size={16} className="mx-auto opacity-50" />
                <p className="text-xs">No previous consultations</p>
              </div>
            )}
          </div>
        </div>
      </aside>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-full shrink-0">
        {renderSidebarInner(false)}
      </div>

      {/* Smooth Mobile Left Slide-Over Drawer (ChatGPT / Gemini Style) */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 bg-black/45 backdrop-blur-xs"
              onClick={onCloseMobile}
              aria-hidden="true"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-50 w-[78vw] max-w-[300px] h-full shadow-2xl will-change-transform"
            >
              {renderSidebarInner(true)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
