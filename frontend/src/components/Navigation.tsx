import { useState, useRef, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router';
import { motion } from 'motion/react';
import { Sparkles, BookOpen, Users, Film, LayoutTemplate, FolderOpen, Workflow, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

const NAV_ITEMS = [
  { path: '/', label: 'Create', icon: Sparkles },
  { path: '/storyboard', label: 'Storyboard', icon: BookOpen },
  { path: '/characters', label: 'Characters', icon: Users },
  { path: '/editor', label: 'Editor', icon: Film },
];

const RIGHT_ITEMS = [
  { path: '/workflow', label: 'Workflow', icon: Workflow },
  { path: '/templates', label: 'Templates', icon: LayoutTemplate },
  { path: '/projects', label: 'Projects', icon: FolderOpen },
];

export function Navigation() {
  const location = useLocation();
  const { user, setShowAuth, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <motion.nav
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 right-0 z-50 px-6 py-3 glass-nav border-b border-white/[0.04]"
    >
      <div className="max-w-7xl mx-auto flex items-center gap-8">
        {/* Logo — single accent, no gradient */}
        <NavLink to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 bg-[var(--accent)] rounded-md flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.3)]">
            <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" className="w-4.5 h-4.5">
              <rect x="2" y="4" width="20" height="16" rx="2"/><path d="M8 2v4M16 2v4"/><circle cx="12" cy="13" r="2"/><path d="M10 17l-4 3M14 17l4 3"/>
            </svg>
          </div>
          <span className="text-[17px] font-semibold tracking-[-0.3px] text-[var(--text-primary)]">VStar</span>
        </NavLink>

        {/* Main Nav — capsule pill group */}
        <div className="flex items-center gap-1 px-1 py-1 rounded-xl bg-[var(--color-surface)] border border-[var(--border-default)]">
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                  isActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-active"
                    className="absolute inset-0 bg-white/[0.06] rounded-lg shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                    transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
                  />
                )}
                <item.icon className={`w-[15px] h-[15px] relative z-10 ${isActive ? 'text-[var(--accent)]' : 'opacity-50'}`} />
                <span className="relative z-10">{item.label}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-2 ml-auto">
          {RIGHT_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 ${
                  isActive ? 'text-[var(--text-primary)] bg-white/[0.06]' : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:bg-white/[0.03]'
                }`
              }
            >
              <item.icon className="w-[15px] h-[15px] opacity-50" />
              <span>{item.label}</span>
            </NavLink>
          ))}
          <div className="w-px h-5 bg-[var(--border-default)] mx-1" />
          <div className="relative" ref={menuRef}>
            {user ? (
              <>
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="w-7.5 h-7.5 rounded-full bg-[var(--color-elevated)] border border-[var(--border-visible)] flex items-center justify-center hover:border-white/20 transition-colors text-xs font-semibold text-[var(--text-secondary)] cursor-pointer"
                >
                  {(user.email || 'U')[0].toUpperCase()}
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-[var(--border-default)] bg-[rgba(15,17,20,0.96)] backdrop-blur-xl shadow-[var(--shadow-elevated)] overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-[var(--border-subtle)]">
                      <p className="text-[13px] text-[var(--text-primary)] truncate">{user.email}</p>
                    </div>
                    <button
                      onClick={async () => { setMenuOpen(false); await signOut(); }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-[13px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-white/[0.04] transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 opacity-50" />
                      Sign Out
                    </button>
                  </div>
                )}
              </>
            ) : (
              <button
                onClick={() => setShowAuth(true)}
                className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-[13px] font-semibold transition-all shadow-[0_0_20px_rgba(99,102,241,0.25)] cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
