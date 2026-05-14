/**
 * Toast — lightweight global notification system.
 *
 * Phase 0 ships:
 *   - A zustand-backed store + `pushToast(...)` imperative API
 *   - A <ToastViewport /> that mounts once near App root (caller's job)
 *   - Five tones: info / success / warning / danger / loading
 *
 * Later phases can swap the viewport for a richer component or queue the
 * background-task lifecycle (start → progress → done) without changing callers.
 */
import { useEffect } from 'react';
import { create } from 'zustand';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, AlertTriangle, XCircle, Loader2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ToastTone = 'info' | 'success' | 'warning' | 'danger' | 'loading';

export interface ToastItem {
  id: string;
  tone: ToastTone;
  title: string;
  description?: string;
  /** Auto-dismiss timeout in ms. `null` = stay until manually dismissed. */
  duration?: number | null;
}

interface ToastStore {
  toasts: ToastItem[];
  push: (t: Omit<ToastItem, 'id'> & { id?: string }) => string;
  dismiss: (id: string) => void;
  clear: () => void;
}

const useToastStore = create<ToastStore>((set) => ({
  toasts: [],
  push: ({ id, ...t }) => {
    const newId = id ?? `tst-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({ toasts: [...s.toasts.filter((x) => x.id !== newId), { id: newId, ...t }] }));
    return newId;
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  clear: () => set({ toasts: [] }),
}));

/** Imperative API — call from anywhere (store actions, async pipelines). */
export const toast = {
  info: (title: string, description?: string, duration: number | null = 3500) =>
    useToastStore.getState().push({ tone: 'info', title, description, duration }),
  success: (title: string, description?: string, duration: number | null = 3500) =>
    useToastStore.getState().push({ tone: 'success', title, description, duration }),
  warning: (title: string, description?: string, duration: number | null = 4500) =>
    useToastStore.getState().push({ tone: 'warning', title, description, duration }),
  danger: (title: string, description?: string, duration: number | null = 6000) =>
    useToastStore.getState().push({ tone: 'danger', title, description, duration }),
  loading: (title: string, description?: string) =>
    useToastStore.getState().push({ tone: 'loading', title, description, duration: null }),
  /** Update an existing toast (e.g. promote a loading toast to success). */
  update: (id: string, patch: Partial<Omit<ToastItem, 'id'>>) =>
    useToastStore.getState().push({ id, tone: 'info', title: '', ...patch } as ToastItem),
  dismiss: (id: string) => useToastStore.getState().dismiss(id),
  clear: () => useToastStore.getState().clear(),
};

const toneIcon: Record<ToastTone, { Icon: typeof CheckCircle2; color: string; ring: string }> = {
  info: { Icon: Info, color: 'text-[var(--vs-accent)]', ring: 'ring-[color:rgb(91_141_239_/_0.3)]' },
  success: { Icon: CheckCircle2, color: 'text-[var(--vs-success)]', ring: 'ring-[color:rgb(63_185_80_/_0.3)]' },
  warning: { Icon: AlertTriangle, color: 'text-[var(--vs-warning)]', ring: 'ring-[color:rgb(240_183_47_/_0.3)]' },
  danger: { Icon: XCircle, color: 'text-[var(--vs-danger)]', ring: 'ring-[color:rgb(248_81_73_/_0.3)]' },
  loading: { Icon: Loader2, color: 'text-[var(--vs-accent-cyan)]', ring: 'ring-[color:rgb(77_200_224_/_0.3)]' },
};

/**
 * <ToastViewport /> — mount once near the App root. Renders stacked toasts in
 * the bottom-right corner. Animated by `motion`, no portal needed because the
 * viewport itself is fixed-positioned.
 */
export function ToastViewport() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex w-full max-w-sm flex-col-reverse gap-2 pointer-events-none">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <ToastItemView key={t.id} item={t} onDismiss={() => dismiss(t.id)} />
        ))}
      </AnimatePresence>
    </div>
  );
}

function ToastItemView({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  const { Icon, color, ring } = toneIcon[item.tone];

  useEffect(() => {
    if (item.duration === null || item.duration === undefined) return;
    const handle = window.setTimeout(onDismiss, item.duration);
    return () => window.clearTimeout(handle);
  }, [item.duration, onDismiss]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, transition: { duration: 0.18 } }}
      transition={{ type: 'spring', bounce: 0.18, duration: 0.4 }}
      className={cn(
        'pointer-events-auto flex items-start gap-3 rounded-[var(--vs-radius-md)] border border-[var(--vs-border)]',
        'bg-[var(--vs-glass-bg-strong)] backdrop-blur-[24px] shadow-[var(--vs-shadow-s3)] ring-1 ring-inset',
        ring,
        'px-4 py-3',
      )}
    >
      <Icon className={cn('mt-0.5 h-4 w-4 flex-shrink-0', color, item.tone === 'loading' && 'animate-spin')} />
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-[var(--vs-fg)]">{item.title}</div>
        {item.description && (
          <div className="mt-0.5 text-xs text-[var(--vs-fg-muted)]">{item.description}</div>
        )}
      </div>
      <button
        onClick={onDismiss}
        className="rounded-md p-1 text-[var(--vs-fg-faint)] transition-colors hover:bg-white/[0.08] hover:text-[var(--vs-fg)]"
        aria-label="Dismiss"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </motion.div>
  );
}
