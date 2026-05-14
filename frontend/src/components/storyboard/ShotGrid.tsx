import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckSquare, Square, Sparkles, X, Zap } from 'lucide-react';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { CastFilter } from '@/components/cast';
import { EmptyState, Pill, SectionTitle, toast } from '@/design/atoms';
import { cn } from '@/lib/utils';
import { ShotCard } from './ShotCard';

export interface ShotGridProps {
  /** Optional callback fired when the user requests a prompt preview. */
  onPreview?: (shotId: string) => void;
  /** Header action — typically a "Generate All" button rendered in the toolbar. */
  toolbarRight?: React.ReactNode;
  /** Called when the user clicks the empty-state CTA. */
  onCreateNew?: () => void;
  /** Called when a shot's cast affordance is clicked. Usually opens CastDrawer. */
  onAssignCast?: (shotId: string) => void;
}

/**
 * Middle column of the Storyboard Studio cockpit.
 *
 * Owns the responsive shot grid, a sticky multi-select action bar, and the
 * empty/loading states. Selection and bulk-generation are delegated to the
 * store, so this component stays purely presentational beyond click routing.
 */
export function ShotGrid({
  onPreview,
  toolbarRight,
  onCreateNew,
  onAssignCast,
}: ShotGridProps) {
  const {
    shots,
    selectedShotIds,
    pendingShotIds,
    isLoading,
    isGenerating,
    toggleShotSelection,
    setShotSelection,
    clearShotSelection,
    generateShotMedia,
    batchGenerate,
    deleteShot,
  } = useStoryboardStore();

  const [castFilter, setCastFilter] = useState<string[]>([]);

  const sortedShots = useMemo(
    () => [...shots].sort((a, b) => a.sort_order - b.sort_order),
    [shots],
  );

  /**
   * AND-mode filter: a shot is visible only when it contains every selected
   * cast id. This makes "show me the scene that has both Mira and the dog"
   * trivially expressible by toggling two chips.
   */
  const visibleShots = useMemo(() => {
    if (castFilter.length === 0) return sortedShots;
    return sortedShots.filter((s) =>
      castFilter.every((cid) => s.character_ids?.includes(cid)),
    );
  }, [sortedShots, castFilter]);

  const allSelected = selectedShotIds.length > 0 && selectedShotIds.length === shots.length;
  const someSelected = selectedShotIds.length > 0;

  // ─── Multi-select actions ────────────────────────────────────────────
  const handleToggleAll = () => {
    if (allSelected) clearShotSelection();
    else setShotSelection(shots.map((s) => s.id));
  };

  const handleBulkGenerate = (outputType: 'image' | 'video') => {
    if (!someSelected) return;
    void batchGenerate(selectedShotIds, outputType);
    toast.info(
      `Queued ${selectedShotIds.length} shot${selectedShotIds.length > 1 ? 's' : ''} for ${outputType} generation`,
    );
  };

  const handleBulkDelete = () => {
    if (!someSelected) return;
    const ids = [...selectedShotIds];
    Promise.allSettled(ids.map((id) => deleteShot(id))).then(() => {
      toast.success(`Deleted ${ids.length} shot${ids.length > 1 ? 's' : ''}`);
    });
  };

  // ─── Empty / loading states ──────────────────────────────────────────
  if (isLoading || isGenerating) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-white/50">
          <Sparkles className="h-7 w-7 animate-pulse text-[var(--vs-accent)]" />
          <span className="text-sm">
            {isGenerating ? 'Composing your storyboard…' : 'Loading shots…'}
          </span>
        </div>
      </div>
    );
  }

  if (shots.length === 0) {
    return (
      <div className="flex h-full items-center justify-center px-6">
        <EmptyState
          icon={Sparkles}
          eyebrow="Storyboard"
          title="No shots yet"
          description="Head back to Create, describe the vibe you're after, and the director will draft a storyboard for you."
          primaryAction={
            onCreateNew
              ? { label: 'Create a story', onClick: onCreateNew }
              : undefined
          }
        />
      </div>
    );
  }

  // ─── Grid ────────────────────────────────────────────────────────────
  return (
    <div className="flex h-full flex-col">
      {/* Header toolbar */}
      <div className="flex shrink-0 flex-col gap-3 px-6 pt-6 pb-4">
        <div className="flex items-center justify-between gap-3">
          <SectionTitle
            eyebrow="Storyboard"
            size="md"
            subtitle={
              castFilter.length > 0
                ? `${visibleShots.length} / ${shots.length} shots · cast filtered`
                : `${shots.length} shots · ${shots.reduce((acc, s) => acc + (s.duration || 0), 0).toFixed(0)}s total`
            }
            actions={toolbarRight}
          >
            Scene grid
          </SectionTitle>
        </div>
        <CastFilter value={castFilter} onChange={setCastFilter} />
      </div>

      {/* Multi-select action bar — animates in when something is selected */}
      <AnimatePresence>
        {someSelected && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mx-6 mb-4 flex items-center justify-between gap-3 rounded-xl border border-[var(--vs-accent)]/40 bg-[var(--vs-accent)]/10 px-4 py-2.5"
          >
            <div className="flex items-center gap-3">
              <button
                onClick={handleToggleAll}
                className="flex items-center gap-2 text-sm text-white/80 hover:text-white"
                aria-label={allSelected ? 'Deselect all' : 'Select all'}
              >
                {allSelected ? (
                  <CheckSquare className="h-4 w-4" />
                ) : (
                  <Square className="h-4 w-4" />
                )}
                <span>{allSelected ? 'All selected' : 'Select all'}</span>
              </button>
              <Pill tone="accent" withDot>
                {selectedShotIds.length} selected
              </Pill>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleBulkGenerate('image')}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-white/80 hover:bg-white/10"
              >
                <Zap className="h-3.5 w-3.5" />
                Generate images
              </button>
              <button
                onClick={() => handleBulkGenerate('video')}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-white/80 hover:bg-white/10"
              >
                <Zap className="h-3.5 w-3.5" />
                Generate videos
              </button>
              <button
                onClick={handleBulkDelete}
                className="flex items-center gap-1.5 rounded-lg border border-[var(--vs-danger)]/30 bg-[var(--vs-danger)]/10 px-2.5 py-1.5 text-xs text-[var(--vs-danger)] hover:bg-[var(--vs-danger)]/20"
              >
                Delete
              </button>
              <button
                onClick={() => clearShotSelection()}
                className="rounded-lg p-1.5 text-white/60 hover:bg-white/10 hover:text-white"
                aria-label="Clear selection"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scrollable grid */}
      <div
        className="flex-1 overflow-y-auto px-6 pb-6"
        onClick={(e) => {
          // Click on empty grid background clears multi-selection. The cards
          // stop propagation when their internals are clicked, so this only
          // fires for true background clicks.
          if (e.target === e.currentTarget && someSelected) {
            clearShotSelection();
          }
        }}
      >
        {castFilter.length > 0 && visibleShots.length === 0 && (
          <div className="rounded-[var(--vs-radius-md)] border border-dashed border-[var(--vs-border)] bg-white/[0.02] px-6 py-10 text-center">
            <p className="text-sm text-white/55">
              No shots match this cast filter.
            </p>
            <button
              onClick={() => setCastFilter([])}
              className="mt-3 text-xs text-[var(--vs-accent)] hover:underline"
            >
              Clear cast filter
            </button>
          </div>
        )}
        <div
          className={cn(
            'grid gap-4',
            'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4',
          )}
        >
          {visibleShots.map((shot, i) => (
            <ShotCard
              key={shot.id}
              shot={shot}
              index={i}
              selected={selectedShotIds.includes(shot.id)}
              busy={pendingShotIds.includes(shot.id)}
              onSelect={(id, additive) => toggleShotSelection(id, additive)}
              onGenerate={(id, outputType) => generateShotMedia(id, outputType)}
              onDelete={(id) => {
                if (window.confirm('Delete this shot? This cannot be undone.')) {
                  void deleteShot(id);
                }
              }}
              onPreview={onPreview}
              onAssignCast={onAssignCast}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
