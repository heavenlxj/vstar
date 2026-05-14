import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, Users, Search, X } from 'lucide-react';
import { useCharacterStore } from '@/stores/characterStore';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { CharacterCard } from '@/components/cast';
import {
  EmptyState,
  Pill,
  SectionTitle,
  Skeleton,
  toast,
} from '@/design/atoms';
import { cn } from '@/lib/utils';

/**
 * Character Lab / Cast Library page.
 *
 * Reads from the global `characterStore` so the same data is shared with the
 * storyboard CastDrawer and CastFilter. Includes a face-lock toggle, search,
 * and an inline create form.
 */
export default function CharactersPage() {
  const { id: projectId } = useParams<{ id: string }>();
  const {
    characters,
    isLoading,
    pendingIds,
    selectedCharacterId,
    load,
    create,
    remove,
    faceLock,
    selectCharacter,
  } = useCharacterStore();
  const { shots } = useStoryboardStore();

  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [draftName, setDraftName] = useState('');
  const [draftDesc, setDraftDesc] = useState('');

  useEffect(() => {
    void load(projectId);
  }, [projectId, load]);

  const shotCountByCharacter = useMemo(() => {
    const map = new Map<string, number>();
    shots.forEach((s) => {
      s.character_ids?.forEach((cid) => map.set(cid, (map.get(cid) ?? 0) + 1));
    });
    return map;
  }, [shots]);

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

  const handleDelete = (id: string) => {
    const c = characters.find((x) => x.id === id);
    if (!c) return;
    if (window.confirm(`Delete ${c.name}? This cannot be undone.`)) {
      void remove(id);
    }
  };

  return (
    <div className="min-h-screen px-6 pb-24 pt-24">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <SectionTitle
            eyebrow="Director Studio"
            size="lg"
            subtitle="Cast members keep faces, voices, and styling consistent across every shot."
            actions={
              <Pill tone="violet" icon={<Users />}>
                {characters.length} character{characters.length === 1 ? '' : 's'}
              </Pill>
            }
          >
            Cast Library
          </SectionTitle>
        </div>

        {/* Toolbar */}
        <div className="mb-6 flex flex-wrap items-center gap-2 rounded-[var(--vs-radius-md)] border border-[var(--vs-border)] bg-white/[0.02] p-2">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search cast by name, code, or description…"
              className="w-full rounded-md border border-transparent bg-black/20 py-2 pl-9 pr-3 text-sm text-white/85 placeholder:text-white/30 focus:border-[var(--vs-accent-violet)]/40 focus:outline-none"
            />
          </div>
          <button
            onClick={() => setShowCreate((v) => !v)}
            className={cn(
              'flex items-center gap-1.5 rounded-md border px-3 py-2 text-sm transition-colors',
              showCreate
                ? 'border-[var(--vs-accent-violet)] bg-[var(--vs-accent-violet)]/12 text-[var(--vs-accent-violet)]'
                : 'border-[var(--vs-accent-violet)]/30 bg-[var(--vs-accent-violet)]/8 text-[var(--vs-accent-violet)] hover:bg-[var(--vs-accent-violet)]/12',
            )}
          >
            <Plus className="h-4 w-4" />
            New character
          </button>
        </div>

        {/* Create */}
        <AnimatePresence initial={false}>
          {showCreate && (
            <motion.div
              key="create"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="mb-6 overflow-hidden rounded-[var(--vs-radius-md)] border border-[var(--vs-accent-violet)]/30 bg-[var(--vs-accent-violet)]/[0.05]"
            >
              <div className="space-y-3 p-5">
                <h3 className="text-sm font-semibold text-white/80">Create character</h3>
                <input
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Name — e.g. Mira the Detective"
                  className="w-full rounded-md border border-[var(--vs-border)] bg-black/30 px-3 py-2 text-sm text-white/85 placeholder:text-white/30 focus:border-[var(--vs-accent-violet)]/50 focus:outline-none"
                />
                <textarea
                  value={draftDesc}
                  onChange={(e) => setDraftDesc(e.target.value)}
                  placeholder="Description — appearance, personality, backstory, voice…"
                  rows={3}
                  className="w-full resize-none rounded-md border border-[var(--vs-border)] bg-black/30 px-3 py-2 text-sm text-white/85 placeholder:text-white/30 focus:border-[var(--vs-accent-violet)]/50 focus:outline-none"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={() => setShowCreate(false)}
                    className="rounded-md px-3 py-2 text-sm text-white/55 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreate}
                    disabled={!draftName.trim()}
                    className="rounded-md border border-[var(--vs-accent-violet)]/30 bg-[var(--vs-accent-violet)]/15 px-4 py-2 text-sm text-[var(--vs-accent-violet)] hover:bg-[var(--vs-accent-violet)]/25 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Create character
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading skeletons */}
        {isLoading && characters.length === 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="rounded-[var(--vs-radius-md)] border border-[var(--vs-border)] bg-white/[0.02] p-4"
              >
                <div className="flex items-start gap-3">
                  <Skeleton className="h-14 w-14" circle />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                  </div>
                </div>
                <Skeleton className="mt-4 h-3 w-full" />
                <Skeleton className="mt-2 h-3 w-4/5" />
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!isLoading && filtered.length === 0 && (
          <EmptyState
            icon={Users}
            eyebrow="Cast"
            title={search ? 'No matches' : 'No characters yet'}
            description={
              search
                ? 'Try a different name or clear the search.'
                : 'Create reusable cast members so their look and voice stay consistent across every shot.'
            }
            primaryAction={
              !search
                ? { label: 'Create your first character', onClick: () => setShowCreate(true) }
                : { label: 'Clear search', onClick: () => setSearch('') }
            }
          />
        )}

        {/* Grid */}
        {!isLoading && filtered.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c) => (
              <CharacterCard
                key={c.id}
                character={c}
                selected={selectedCharacterId === c.id}
                busy={pendingIds.includes(c.id)}
                shotCount={shotCountByCharacter.get(c.id)}
                onSelect={selectCharacter}
                onToggleFaceLock={(id) => void faceLock(id)}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {/* Floating dismiss button when filtering and overflowing */}
        {search && filtered.length > 0 && (
          <button
            onClick={() => setSearch('')}
            className="mt-6 inline-flex items-center gap-1.5 text-xs text-white/45 hover:text-white"
          >
            <X className="h-3 w-3" />
            Clear search
          </button>
        )}
      </div>
    </div>
  );
}
