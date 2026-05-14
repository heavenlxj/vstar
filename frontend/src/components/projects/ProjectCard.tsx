import { motion } from 'motion/react';
import { Calendar, Clock, Film, Layers, Trash2 } from 'lucide-react';
import { Pill, IconButton } from '@/design/atoms';
import { cn } from '@/lib/utils';

export interface ProjectSummary {
  id: string;
  name: string;
  status?: 'draft' | 'storyboarding' | 'generating' | 'ready' | 'exported' | string;
  aspect_ratio?: string;
  target_duration?: number;
  shot_count?: number;
  thumbnail_url?: string;
  prompt?: string;
  created_at?: string;
  updated_at?: string;
}

export interface ProjectCardProps {
  project: ProjectSummary;
  onOpen?: (id: string) => void;
  onDelete?: (id: string) => void;
}

const STATUS_TONE: Record<string, Parameters<typeof Pill>[0]['tone']> = {
  draft: 'neutral',
  storyboarding: 'accent',
  generating: 'violet',
  ready: 'success',
  exported: 'cyan',
};

/**
 * Project tile rendered in the Projects Hub. Combines a 16:9 thumbnail with a
 * compact metadata strip (aspect ratio, duration, shot count) and the
 * project's status as a chip. Click to open, hover to reveal delete.
 */
export function ProjectCard({ project, onOpen, onDelete }: ProjectCardProps) {
  const tone = STATUS_TONE[project.status ?? 'draft'] ?? 'neutral';
  const created = project.created_at ? new Date(project.created_at) : null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      onClick={() => onOpen?.(project.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen?.(project.id);
        }
      }}
      className={cn(
        'group relative flex cursor-pointer flex-col overflow-hidden rounded-[var(--vs-radius-md)]',
        'border border-[var(--vs-border)] bg-[var(--vs-surface)]/60 backdrop-blur-md',
        'transition-all hover:-translate-y-0.5 hover:border-[var(--vs-border-strong)] hover:shadow-[var(--vs-shadow-s2)]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--vs-accent)]/60',
      )}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden bg-black/40">
        {project.thumbnail_url ? (
          <img
            src={project.thumbnail_url}
            alt={project.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center"
            style={{
              background:
                'linear-gradient(135deg, rgba(91,141,239,0.18), rgba(158,107,240,0.18))',
            }}
          >
            <Film className="h-8 w-8 text-white/30" />
          </div>
        )}

        {/* Status badge */}
        <div className="absolute left-3 top-3">
          <Pill tone={tone} withDot className="capitalize">
            {project.status ?? 'draft'}
          </Pill>
        </div>

        {/* Hover delete */}
        {onDelete && (
          <div
            className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100"
            onClick={(e) => e.stopPropagation()}
          >
            <IconButton
              icon={<Trash2 />}
              label="Delete project"
              size="sm"
              variant="danger"
              onClick={() => onDelete(project.id)}
            />
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="truncate text-sm font-semibold text-white/90">{project.name}</h3>
        {project.prompt && (
          <p className="line-clamp-2 text-xs text-white/45">{project.prompt}</p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-white/45">
          {project.aspect_ratio && (
            <span className="font-mono">{project.aspect_ratio}</span>
          )}
          {typeof project.target_duration === 'number' && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {project.target_duration}s
            </span>
          )}
          {typeof project.shot_count === 'number' && project.shot_count > 0 && (
            <span className="inline-flex items-center gap-1">
              <Layers className="h-3 w-3" />
              {project.shot_count} shot{project.shot_count > 1 ? 's' : ''}
            </span>
          )}
          {created && (
            <span className="ml-auto inline-flex items-center gap-1 text-white/30">
              <Calendar className="h-3 w-3" />
              {created.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
