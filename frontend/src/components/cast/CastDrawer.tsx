import { useMemo, useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, Users, X, Search, Check, Lock } from 'lucide-react';
import { useCharacterStore } from '@/stores/characterStore';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { Avatar, IconButton, Pill, toast } from '@/design/atoms';
import { cn } from '@/lib/utils';

interface CastDrawerProps {
  open: boolean;
  onClose: () => void;
  projectId: string | undefined;
}

/**
 * Right-side slide-in drawer for cast management inside Storyboard Studio.
 *
 * Two responsibilities:
 *   1. List + create + delete characters scoped to the current project.
 *   2. When one or more shots are selected in the grid, toggle character
 *      membership on those shots via the storyboardStore's bulk-apply.
 *
 * The drawer is intentionally narrow (340px) so it co-exists with the
 * three-column cockpit without forcing extra layout reflow on small displays.
 */
export function CastDrawer({ open, onClose, projectId }: CastDrawerProps) {
  const {
    characters,
    isLoading,
    pendingIds,
    load,
    create,
    remove,
    faceLock,
  } = useCharacterStore();
  const { shots, selectedShotIds, applyCinematicToShots } = useStoryboardStore();

  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftDesc, setDraftDesc] = useState('');

  // Initial load when the drawer is first opened for a given project, so the
  // sidebar doesn't refetch every time the user toggles it.
  useEffect(() => {
    if (open && projectId && characters.length === 0 && !isLoading) {
      void load(projectId);
    }
  }, [open, projectId, characters.length, isLoading, load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return characters;
    return characters.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q),
    );
  }, [characters, search]);

  // Build a map of which selected shots contain each character — drives the
  // tri-state assignment indicator (all / some / none).
  const assignmentState = useMemo(() => {
    const map = new Map<string, 'all' | 'some' | 'none'>();
    if (selectedShotIds.length === 0) return map;
    const selectedShots = shots.filter((s) => selectedShotIds.includes(s.id));
    characters.forEach((c) => {
      const count = selectedShots.filter((s) => s.character_ids?.includes(c.id)).length;
      map.set(
        c.id,
        count === 0 ? 'none' : count === selectedShots.length ? 'all' : 'some',
      );
    });
    return map;
  }, [characters, shots, selectedShotIds]);

  const toggleAssignment = async (characterId: string) => {
    if (selectedShotIds.length === 0) {
      toast.info('No shots selected', 'Pick one or more shots in the grid first.');
      return;
    }
    const state = assignmentState.get(characterId) ?? 'none';
    // Remove if every selected shot has them; otherwise add to every selected shot.
    const removing = state === 'all';
    const targetShots = shots.filter((s) => selectedShotIds.includes(s.id));

    await Promise.all(
      targetShots.map((shot) => {
        const ids = new Set(shot.character_ids || []);
        if (removing) ids.delete(characterId);
        else ids.add(characterId);
        return applyCinematicToShots([shot.id], { character_ids: Array.from(ids) });
      }),
    );

    toast.success(
      removing ? 'Unlinked from shots' : 'Linked to shots',
      `${targetShots.length} shot${targetShots.length > 1 ? 's' : ''} updated`,
    );
  };

  const handleCreate = async () => {
    if (!draftName.trim()) return;
    const created = await create({
      name: draftName.trim(),
      description: draftDesc.trim() || undefined,
      project_id: projectId,
    });
    if (created) {
      setDraftName('');
      setDraftDesc('');
      setShowCreate(false);
      toast.success('Character created', `${created.name} joined the cast.`);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: 380, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 380, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className={cn(
              'fixed right-0 top-[72px] z-50 flex h-[calc(100vh-72px)] w-[360px] flex-col',
              'border-l border-[var(--vs-border)] bg-[var(--vs-surface)] shadow-[var(--vs-shadow-s4)]',
            )}
            aria-label="Cast drawer"
          >
            {/* Header */}
            <header className="flex shrink-0 items-center justify-between border-b border-[var(--vs-border)] px-4 py-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-white/90">
                <span
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[color:rgb(158_107_240_/_0.18)] text-[var(--vs-accent-violet)]"
                  aria-hidden
                >
                  <Users className="h-3.5 w-3.5" />
                </span>
                Cast
                <span className="text-xs font-normal text-white/40">{characters.length}</span>
              </div>
              <div className="flex items-center gap-1">
                <IconButton
                  icon={<Plus />}
                  label="New character"
                  size="sm"
                  variant="subtle"
                  active={showCreate}
                  onClick={() => setShowCreate((v) => !v)}
                />
                <IconButton
                  icon={<X />}
                  label="Close cast drawer"
                  size="sm"
                  variant="ghost"
                  onClick={onClose}
                />
              </div>
            </header>

            {/* Selection banner */}
            {selectedShotIds.length > 0 && (
              <div className="border-b border-[var(--vs-border)] bg-[var(--vs-accent)]/8 px-4 py-2 text-xs text-white/75">
                <span className="font-medium text-[var(--vs-accent)]">
                  {selectedShotIds.length} shot{selectedShotIds.length > 1 ? 's' : ''} selected
                </span>{' '}
                — tap a character to link/unlink.
              </div>
            )}

            {/* Create panel */}
            <AnimatePresence initial={false}>
              {showCreate && (
                <motion.div
                  key="create"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="overflow-hidden border-b border-[var(--vs-border)] bg-white/[0.02]"
                >
                  <div className="space-y-2 p-4">
                    <input
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      placeholder="Character name"
                      className="w-full rounded-md border border-[var(--vs-border)] bg-black/30 px-3 py-2 text-sm text-white/85 placeholder:text-white/30 focus:border-[var(--vs-accent-violet)]/50 focus:outline-none"
                    />
                    <textarea
                      value={draftDesc}
                      onChange={(e) => setDraftDesc(e.target.value)}
                      placeholder="Description (look, voice, vibe…)"
                      rows={2}
                      className="w-full resize-none rounded-md border border-[var(--vs-border)] bg-black/30 px-3 py-2 text-sm text-white/85 placeholder:text-white/30 focus:border-[var(--vs-accent-violet)]/50 focus:outline-none"
                    />
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        onClick={() => setShowCreate(false)}
                        className="rounded-md px-3 py-1.5 text-xs text-white/55 hover:text-white"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={handleCreate}
                        disabled={!draftName.trim()}
                        className="rounded-md border border-[var(--vs-accent-violet)]/30 bg-[var(--vs-accent-violet)]/10 px-3 py-1.5 text-xs text-[var(--vs-accent-violet)] hover:bg-[var(--vs-accent-violet)]/20 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        Create
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Search */}
            <div className="shrink-0 border-b border-[var(--vs-border)] px-3 py-2">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/30" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search cast…"
                  className="w-full rounded-md border border-[var(--vs-border)] bg-black/20 py-1.5 pl-7 pr-2 text-xs text-white/80 placeholder:text-white/30 focus:border-white/25 focus:outline-none"
                />
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto py-2">
              {isLoading && characters.length === 0 && (
                <div className="flex items-center justify-center py-10 text-xs text-white/45">
                  Loading cast…
                </div>
              )}

              {!isLoading && filtered.length === 0 && (
                <div className="px-4 py-8 text-center text-xs text-white/40">
                  {search ? 'No matches.' : 'No characters yet. Tap + to add one.'}
                </div>
              )}

              {filtered.map((c) => {
                const state = assignmentState.get(c.id) ?? 'none';
                const busy = pendingIds.includes(c.id);
                return (
                  <div
                    key={c.id}
                    className={cn(
                      'group flex items-center gap-3 border-b border-white/[0.04] px-4 py-2.5 transition-colors',
                      'hover:bg-white/[0.03]',
                    )}
                  >
                    <Avatar
                      src={c.thumbnail_url}
                      name={c.name}
                      faceLocked={c.face_locked}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-medium text-white/90">{c.name}</span>
                        {c.code && (
                          <span className="rounded bg-white/[0.06] px-1 font-mono text-[10px] text-white/45">
                            {c.code.startsWith('@') ? c.code : `@${c.code}`}
                          </span>
                        )}
                      </div>
                      {c.description && (
                        <p className="line-clamp-1 text-[11px] text-white/45">{c.description}</p>
                      )}
                    </div>

                    {/* Assignment toggle */}
                    {selectedShotIds.length > 0 ? (
                      <button
                        onClick={() => toggleAssignment(c.id)}
                        title={
                          state === 'all'
                            ? 'Linked — click to remove'
                            : state === 'some'
                              ? 'Mixed — click to link all'
                              : 'Click to link'
                        }
                        className={cn(
                          'flex h-7 w-7 items-center justify-center rounded-md border transition-colors',
                          state === 'all'
                            ? 'border-[var(--vs-success)] bg-[var(--vs-success)]/15 text-[var(--vs-success)]'
                            : state === 'some'
                              ? 'border-[var(--vs-warning)]/50 bg-[var(--vs-warning)]/10 text-[var(--vs-warning)]'
                              : 'border-[var(--vs-border)] text-white/35 hover:border-[var(--vs-accent)]/50 hover:text-[var(--vs-accent)]',
                        )}
                      >
                        {state === 'all' ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : state === 'some' ? (
                          <span className="text-[10px] font-bold">~</span>
                        ) : (
                          <Plus className="h-3.5 w-3.5" />
                        )}
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                        {!c.face_locked && (
                          <IconButton
                            icon={<Lock />}
                            label="Lock face reference"
                            size="sm"
                            variant="ghost"
                            loading={busy}
                            onClick={() => void faceLock(c.id)}
                          />
                        )}
                        <IconButton
                          icon={<X />}
                          label="Delete character"
                          size="sm"
                          variant="danger"
                          onClick={() => {
                            if (window.confirm(`Delete ${c.name}?`)) {
                              void remove(c.id);
                            }
                          }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <footer className="shrink-0 border-t border-[var(--vs-border)] px-4 py-2.5 text-[10px] text-white/35">
              Tip: select shots in the grid, then click a character to link/unlink them.
            </footer>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
