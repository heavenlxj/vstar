import { NavLink, useLocation } from 'react-router';
import { motion } from 'motion/react';
import { Clapperboard, Sparkles, BookOpen, Users, Film, LayoutTemplate, User, Workflow } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { featureFlags } from '@/lib/featureFlags';

/** 分镜必须挂在 `/project/:id/storyboard`；入口统一走项目列表，避免无 id 的 `/storyboard` 死循环。 */
const NAV_ITEMS: {
  to: string;
  label: string;
  icon: LucideIcon;
  isActive: (pathname: string) => boolean;
}[] = [
  {
    to: '/',
    label: 'Create',
    icon: Sparkles,
    isActive: (p) => p === '/' || p === '/create',
  },
  {
    to: '/projects',
    label: 'Storyboard',
    icon: BookOpen,
    isActive: (p) =>
      p === '/projects' || /^\/project\/[^/]+\/storyboard(?:\/|$)/.test(p),
  },
  {
    to: '/characters',
    label: 'Characters',
    icon: Users,
    isActive: (p) =>
      p === '/characters' || /^\/project\/[^/]+\/characters(?:\/|$)/.test(p),
  },
  {
    to: '/editor',
    label: 'Editor',
    icon: Film,
    isActive: (p) => p === '/editor' || /^\/project\/[^/]+\/editor(?:\/|$)/.test(p),
  },
];

// Right-side items. Workflow is feature-gated; hidden by default per the
// "stable pipeline first, workflow low priority" product direction.
// Route stays mounted in App.tsx so power users can deep-link in.
// 项目列表由主导航「Storyboard」进入 `/projects`，此处不再重复「Projects」链接。
const RIGHT_ITEMS: { path: string; label: string; icon: typeof Workflow }[] = [
  ...(featureFlags.enableWorkflow
    ? [{ path: '/workflow', label: 'Workflow', icon: Workflow }]
    : []),
  { path: '/templates', label: 'Templates', icon: LayoutTemplate },
];

export function Navigation() {
  const location = useLocation();

  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 px-6 py-4"
      style={{ background: 'rgba(5, 5, 10, 0.8)', backdropFilter: 'blur(20px)' }}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <Clapperboard className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            VStar
          </span>
        </NavLink>

        {/* Main Nav */}
        <div className="flex items-center gap-1 px-2 py-1.5 rounded-2xl bg-white/5 border border-white/10">
          {NAV_ITEMS.map((item) => {
            const isActive = item.isActive(location.pathname);
            return (
              <NavLink
                key={item.label}
                to={item.to}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  isActive ? 'text-white' : 'text-white/60 hover:text-white/80'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-active"
                    className="absolute inset-0 bg-white/10 rounded-xl border border-white/10"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <item.icon className="w-4 h-4 relative z-10" />
                <span className="relative z-10">{item.label}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          {RIGHT_ITEMS.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive ? 'text-white bg-white/10' : 'text-white/60 hover:text-white/80 hover:bg-white/5'
                }`
              }
            >
              <item.icon className="w-4 h-4" />
              <span>{item.label}</span>
            </NavLink>
          ))}
          <div className="w-px h-6 bg-white/10" />
          <button className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center hover:opacity-90 transition-opacity">
            <User className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>
    </motion.nav>
  );
}
