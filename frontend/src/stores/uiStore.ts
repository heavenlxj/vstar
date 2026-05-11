import { create } from 'zustand';

type Panel = 'style' | 'camera' | 'characters' | 'timeline' | null;

interface UIState {
  // Sidebar / panel
  activePanel: Panel;
  isSidebarOpen: boolean;

  // Modals
  isCommandPaletteOpen: boolean;

  // View mode
  viewMode: 'grid' | 'list';

  // Theme
  theme: 'dark' | 'light';

  // Actions
  setActivePanel: (panel: Panel) => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setViewMode: (mode: 'grid' | 'list') => void;
  setTheme: (theme: 'dark' | 'light') => void;
}

export const useUIStore = create<UIState>((set) => ({
  activePanel: null,
  isSidebarOpen: false,
  isCommandPaletteOpen: false,
  viewMode: 'grid',
  theme: 'dark',

  setActivePanel: (activePanel) => set({ activePanel }),
  toggleSidebar: () => set((s) => ({ isSidebarOpen: !s.isSidebarOpen })),
  setSidebarOpen: (isSidebarOpen) => set({ isSidebarOpen }),
  setCommandPaletteOpen: (isCommandPaletteOpen) => set({ isCommandPaletteOpen }),
  setViewMode: (viewMode) => set({ viewMode }),
  setTheme: (theme) => set({ theme }),
}));
