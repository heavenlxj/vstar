import { motion } from 'motion/react';
import { Film, Layout, Users, Edit3, FolderOpen, Sparkles } from 'lucide-react';

interface NavigationProps {
  activeView: string;
  onViewChange: (view: 'create' | 'storyboard' | 'characters' | 'editor') => void;
}

export function Navigation({ activeView, onViewChange }: NavigationProps) {
  const navItems = [
    { id: 'create', label: 'Create', icon: Sparkles },
    { id: 'storyboard', label: 'Storyboard', icon: Layout },
    { id: 'characters', label: 'Characters', icon: Users },
    { id: 'editor', label: 'Editor', icon: Edit3 },
  ];

  return (
    <nav className="relative z-20 px-8 py-6 flex items-center justify-between border-b border-white/5">
      {/* Logo */}
      <motion.div
        className="flex items-center gap-3"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
          <Film className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Cinema AI</h1>
          <p className="text-xs text-white/40">Director Studio</p>
        </div>
      </motion.div>

      {/* Nav Items */}
      <motion.div
        className="flex items-center gap-2"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id as any)}
              className="relative px-5 py-2.5 rounded-lg transition-colors group"
            >
              <div className="relative z-10 flex items-center gap-2">
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-white/50 group-hover:text-white/80'}`} />
                <span className={`text-sm font-medium ${isActive ? 'text-white' : 'text-white/50 group-hover:text-white/80'}`}>
                  {item.label}
                </span>
              </div>

              {isActive && (
                <motion.div
                  layoutId="activeNav"
                  className="absolute inset-0 bg-white/5 rounded-lg border border-white/10"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                />
              )}
            </button>
          );
        })}
      </motion.div>

      {/* Right Actions */}
      <motion.div
        className="flex items-center gap-3"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      >
        <button className="px-4 py-2 text-sm text-white/60 hover:text-white transition-colors">
          Templates
        </button>
        <button className="px-4 py-2 text-sm text-white/60 hover:text-white transition-colors flex items-center gap-2">
          <FolderOpen className="w-4 h-4" />
          Projects
        </button>
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-sm font-semibold cursor-pointer hover:scale-105 transition-transform">
          JD
        </div>
      </motion.div>
    </nav>
  );
}
