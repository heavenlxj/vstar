import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  Clock, Crown, Film, Globe, LayoutTemplate, Loader2, Play, Ratio,
  Smartphone, Sparkles, Youtube,
} from 'lucide-react';
import { useTemplateStore } from '@/stores/templateStore';
import {
  EmptyState,
  Pill,
  SectionTitle,
  Skeleton,
  toast,
} from '@/design/atoms';
import { cn } from '@/lib/utils';

const PLATFORMS: { id: string | null; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: null, label: 'All platforms', icon: Globe },
  { id: 'tiktok', label: 'TikTok', icon: Smartphone },
  { id: 'reels', label: 'Reels', icon: Smartphone },
  { id: 'youtube_shorts', label: 'YT Shorts', icon: Youtube },
  { id: 'youtube', label: 'YouTube', icon: Film },
];

const CATEGORIES: { id: string | null; label: string }[] = [
  { id: null, label: 'All formats' },
  { id: 'viral_shorts', label: 'Viral shorts' },
  { id: 'story', label: 'Story' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'tutorial', label: 'Tutorial' },
  { id: 'music_video', label: 'Music video' },
];

export default function TemplatesPage() {
  const navigate = useNavigate();
  const {
    templates,
    isLoading,
    loadTemplates,
    applyTemplate,
    filterPlatform,
    filterCategory,
    setFilterPlatform,
    setFilterCategory,
  } = useTemplateStore();
  const [applyingId, setApplyingId] = useState<string | null>(null);

  useEffect(() => {
    void loadTemplates();
  }, [filterPlatform, filterCategory, loadTemplates]);

  const grouped = useMemo(() => {
    const featured = templates.filter((t) => t.is_premium);
    const standard = templates.filter((t) => !t.is_premium);
    return { featured, standard };
  }, [templates]);

  const handleApply = async (templateId: string) => {
    setApplyingId(templateId);
    try {
      const project = await applyTemplate(templateId);
      toast.success('Template applied', 'Opening your new project…');
      navigate(`/project/${project.id}/storyboard`);
    } catch (e: unknown) {
      toast.danger(
        'Apply failed',
        e instanceof Error ? e.message : 'Could not start project from template.',
      );
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <div className="min-h-screen px-6 pb-24 pt-24">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <SectionTitle
          eyebrow="Director Studio"
          size="lg"
          subtitle="Start from a proven format — every preset is editable end-to-end."
          actions={
            <Pill tone="warning" icon={<Crown />}>
              Pro presets included
            </Pill>
          }
        >
          Templates
        </SectionTitle>

        {/* Filters */}
        <div className="mt-6 mb-4 flex flex-wrap items-center gap-2">
          <span className="text-[11px] uppercase tracking-wide text-white/40">Platform</span>
          {PLATFORMS.map(({ id, label, icon: Icon }) => {
            const active = filterPlatform === id;
            return (
              <button
                key={label}
                onClick={() => setFilterPlatform(id)}
                className={cn(
                  'flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors',
                  active
                    ? 'border-[var(--vs-accent)] bg-[var(--vs-accent)]/15 text-white'
                    : 'border-[var(--vs-border)] bg-white/[0.02] text-white/55 hover:text-white/85',
                )}
                aria-pressed={active}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            );
          })}
        </div>

        <div className="mb-8 flex flex-wrap items-center gap-2">
          <span className="text-[11px] uppercase tracking-wide text-white/40">Format</span>
          {CATEGORIES.map(({ id, label }) => {
            const active = filterCategory === id;
            return (
              <button
                key={label}
                onClick={() => setFilterCategory(id)}
                className={cn(
                  'rounded-full px-2.5 py-1 text-xs transition-colors',
                  active
                    ? 'bg-white/[0.10] text-white'
                    : 'text-white/45 hover:bg-white/[0.04] hover:text-white/80',
                )}
                aria-pressed={active}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Loading skeletons */}
        {isLoading && templates.length === 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-[var(--vs-radius-md)] border border-[var(--vs-border)] bg-white/[0.02]"
              >
                <Skeleton className="h-40 w-full rounded-none" />
                <div className="space-y-2 p-4">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="mt-3 h-9 w-full" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!isLoading && templates.length === 0 && (
          <EmptyState
            icon={LayoutTemplate}
            eyebrow="Templates"
            title="No templates match this filter"
            description="Try widening your platform or format selection."
            primaryAction={{
              label: 'Reset filters',
              onClick: () => {
                setFilterPlatform(null);
                setFilterCategory(null);
              },
            }}
          />
        )}

        {/* Featured row */}
        {!isLoading && grouped.featured.length > 0 && (
          <div className="mb-10">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--vs-warning)]" />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-white/70">
                Featured
              </h3>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {grouped.featured.map((tmpl, i) => (
                <TemplateTile
                  key={tmpl.id}
                  template={tmpl}
                  busy={applyingId === tmpl.id}
                  onApply={() => handleApply(tmpl.id)}
                  delay={i * 0.04}
                />
              ))}
            </div>
          </div>
        )}

        {/* Standard grid */}
        {!isLoading && grouped.standard.length > 0 && (
          <div>
            {grouped.featured.length > 0 && (
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white/70">
                More templates
              </h3>
            )}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {grouped.standard.map((tmpl, i) => (
                <TemplateTile
                  key={tmpl.id}
                  template={tmpl}
                  busy={applyingId === tmpl.id}
                  onApply={() => handleApply(tmpl.id)}
                  delay={i * 0.04}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Template tile ──────────────────────────────────────────────────────

interface TemplateTileProps {
  template: ReturnType<typeof useTemplateStore.getState>['templates'][number];
  busy: boolean;
  onApply: () => void;
  delay?: number;
}

function TemplateTile({ template, busy, onApply, delay = 0 }: TemplateTileProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay }}
      className={cn(
        'group flex flex-col overflow-hidden rounded-[var(--vs-radius-md)]',
        'border border-[var(--vs-border)] bg-[var(--vs-surface)]/60 backdrop-blur-md',
        'transition-all hover:-translate-y-0.5 hover:border-[var(--vs-border-strong)] hover:shadow-[var(--vs-shadow-s2)]',
      )}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-black/40">
        {template.thumbnail_url ? (
          <img
            src={template.thumbnail_url}
            alt={template.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center"
            style={{
              background:
                'linear-gradient(135deg, rgba(240,183,47,0.18), rgba(248,81,73,0.18))',
            }}
          >
            <LayoutTemplate className="h-9 w-9 text-white/30" />
          </div>
        )}

        {template.is_premium && (
          <div className="absolute right-3 top-3">
            <Pill tone="warning" icon={<Crown />}>
              Pro
            </Pill>
          </div>
        )}
        {template.platform && (
          <div className="absolute left-3 top-3">
            <Pill tone="neutral" className="capitalize">
              {template.platform.replace(/_/g, ' ')}
            </Pill>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-sm font-semibold text-white/90">{template.name}</h3>
        {template.description && (
          <p className="mt-1 line-clamp-2 text-xs text-white/45">{template.description}</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-white/45">
          {template.aspect_ratio && (
            <span className="inline-flex items-center gap-1">
              <Ratio className="h-3 w-3" />
              {template.aspect_ratio}
            </span>
          )}
          {template.target_duration && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {template.target_duration}s
            </span>
          )}
          {template.shot_presets && template.shot_presets.length > 0 && (
            <span>{template.shot_presets.length} shots</span>
          )}
        </div>

        <button
          onClick={onApply}
          disabled={busy}
          className={cn(
            'mt-4 flex items-center justify-center gap-1.5 rounded-md border px-4 py-2 text-sm font-medium transition-all',
            'border-[var(--vs-accent-violet)]/30 bg-gradient-to-r from-[var(--vs-accent)]/15 to-[var(--vs-accent-violet)]/15 text-white',
            'hover:from-[var(--vs-accent)]/25 hover:to-[var(--vs-accent-violet)]/25',
            'disabled:cursor-not-allowed disabled:opacity-50',
          )}
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
          {busy ? 'Applying…' : 'Use template'}
        </button>
      </div>
    </motion.div>
  );
}
