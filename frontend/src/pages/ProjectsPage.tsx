import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { FolderOpen, LayoutGrid, List, Plus, Search } from 'lucide-react';
import { projectsApi } from '@/services/api';
import { ProjectCard, type ProjectSummary } from '@/components/projects';
import {
  EmptyState,
  Pill,
  SectionTitle,
  Skeleton,
  toast,
} from '@/design/atoms';
import { cn } from '@/lib/utils';

type StatusFilter = 'all' | 'draft' | 'storyboarding' | 'generating' | 'ready' | 'exported';
type ViewMode = 'grid' | 'list';

const STATUS_FILTERS: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'draft', label: 'Drafts' },
  { id: 'storyboarding', label: 'Storyboarding' },
  { id: 'generating', label: 'Generating' },
  { id: 'ready', label: 'Ready' },
  { id: 'exported', label: 'Exported' },
];

export default function ProjectsPage() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      try {
        const data = await projectsApi.list();
        if (!cancelled) setProjects(data ?? []);
      } catch (e: unknown) {
        toast.danger(
          'Failed to load projects',
          e instanceof Error ? e.message : 'Network error',
        );
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (status !== 'all' && p.status !== status) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.prompt?.toLowerCase().includes(q)
      );
    });
  }, [projects, search, status]);

  const handleDelete = async (id: string) => {
    const p = projects.find((x) => x.id === id);
    if (!p) return;
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    const prev = projects;
    setProjects((s) => s.filter((x) => x.id !== id));
    try {
      await projectsApi.delete(id);
      toast.success('Project deleted');
    } catch (e: unknown) {
      setProjects(prev);
      toast.danger('Delete failed', e instanceof Error ? e.message : 'Network error');
    }
  };

  const open = (id: string) => navigate(`/project/${id}/storyboard`);

  return (
    <div className="min-h-screen px-6 pb-24 pt-24">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-start justify-between gap-4">
          <SectionTitle
            eyebrow="Director Studio"
            size="lg"
            subtitle="Every story you've sketched, generated, or shipped — in one place."
            actions={
              <button
                onClick={() => navigate('/')}
                className="flex items-center gap-1.5 rounded-md border border-[var(--vs-accent)]/30 bg-[var(--vs-accent)]/10 px-3 py-2 text-xs text-[var(--vs-accent)] transition-colors hover:bg-[var(--vs-accent)]/15"
              >
                <Plus className="h-3.5 w-3.5" />
                New project
              </button>
            }
          >
            Projects
          </SectionTitle>
        </div>

        {/* Toolbar */}
        <div className="mb-4 flex flex-wrap items-center gap-2 rounded-[var(--vs-radius-md)] border border-[var(--vs-border)] bg-white/[0.02] p-2">
          {/* Search */}
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or prompt…"
              className="w-full rounded-md border border-transparent bg-black/20 py-2 pl-9 pr-3 text-sm text-white/85 placeholder:text-white/30 focus:border-[var(--vs-accent)]/40 focus:outline-none"
            />
          </div>

          {/* Status chips */}
          <div className="flex items-center gap-1 overflow-x-auto">
            {STATUS_FILTERS.map((s) => (
              <button
                key={s.id}
                onClick={() => setStatus(s.id)}
                className={cn(
                  'whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs transition-colors',
                  status === s.id
                    ? 'border-[var(--vs-accent)] bg-[var(--vs-accent)]/15 text-white'
                    : 'border-[var(--vs-border)] bg-white/[0.02] text-white/55 hover:text-white/85',
                )}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* View toggle */}
          <div className="ml-auto flex items-center gap-0.5 rounded-md border border-[var(--vs-border)] bg-black/20 p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded transition-colors',
                viewMode === 'grid' ? 'bg-white/[0.08] text-white' : 'text-white/45 hover:text-white',
              )}
              aria-pressed={viewMode === 'grid'}
              aria-label="Grid view"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded transition-colors',
                viewMode === 'list' ? 'bg-white/[0.08] text-white' : 'text-white/45 hover:text-white',
              )}
              aria-pressed={viewMode === 'list'}
              aria-label="List view"
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Loading skeletons */}
        {isLoading && projects.length === 0 && (
          <div
            className={cn(
              viewMode === 'grid'
                ? 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                : 'space-y-2',
            )}
          >
            {Array.from({ length: viewMode === 'grid' ? 8 : 5 }).map((_, i) => (
              <Skeleton
                key={i}
                className={viewMode === 'grid' ? 'h-64' : 'h-16'}
              />
            ))}
          </div>
        )}

        {/* Empty */}
        {!isLoading && filtered.length === 0 && (
          <EmptyState
            icon={FolderOpen}
            eyebrow="Projects"
            title={
              search || status !== 'all' ? 'Nothing matches your filters' : 'No projects yet'
            }
            description={
              search || status !== 'all'
                ? 'Try a different search term or clear filters.'
                : 'Start a new vibe-first project and the storyboard will materialize itself.'
            }
            primaryAction={
              search || status !== 'all'
                ? {
                    label: 'Clear filters',
                    onClick: () => {
                      setSearch('');
                      setStatus('all');
                    },
                  }
                : { label: 'Start a project', onClick: () => navigate('/') }
            }
          />
        )}

        {/* Grid */}
        {!isLoading && filtered.length > 0 && viewMode === 'grid' && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((p) => (
              <ProjectCard key={p.id} project={p} onOpen={open} onDelete={handleDelete} />
            ))}
          </div>
        )}

        {/* List */}
        {!isLoading && filtered.length > 0 && viewMode === 'list' && (
          <div className="space-y-2">
            {filtered.map((p) => (
              <div
                key={p.id}
                onClick={() => open(p.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    open(p.id);
                  }
                }}
                role="button"
                tabIndex={0}
                className="group flex cursor-pointer items-center gap-3 rounded-md border border-[var(--vs-border)] bg-white/[0.02] p-3 transition-colors hover:border-[var(--vs-border-strong)] hover:bg-white/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vs-accent)]/60"
              >
                <div className="h-12 w-20 flex-shrink-0 overflow-hidden rounded-md bg-black/40">
                  {p.thumbnail_url ? (
                    <img src={p.thumbnail_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-white/30">
                      <FolderOpen className="h-4 w-4" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-white/90">{p.name}</div>
                  <div className="mt-0.5 flex items-center gap-3 text-[11px] text-white/40">
                    {p.aspect_ratio && <span>{p.aspect_ratio}</span>}
                    {typeof p.target_duration === 'number' && <span>{p.target_duration}s</span>}
                    {typeof p.shot_count === 'number' && p.shot_count > 0 && (
                      <span>{p.shot_count} shots</span>
                    )}
                    {p.created_at && (
                      <span>
                        {new Date(p.created_at).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    )}
                  </div>
                </div>
                <Pill tone="neutral" withDot className="capitalize">
                  {p.status ?? 'draft'}
                </Pill>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
