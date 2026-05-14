import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Camera,
  Layers,
  Lightbulb,
  Palette,
  Sliders,
  Target,
  Wand2,
} from 'lucide-react';
import {
  CAMERA_MOVESETS,
  COLOR_PALETTES,
  LIGHTING_OPTIONS,
  LENS_TYPES,
} from '@/data/cinematic';
import { useStoryboardStore } from '@/stores/storyboardStore';
import type { StoryboardShotPatch } from '@/stores/storyboardStore';
import { Pill, toast } from '@/design/atoms';
import { cn } from '@/lib/utils';

/**
 * Three possible targets for a cinematic patch.
 *
 * - `selected`  → all shots currently multi-selected.
 * - `single`    → the focused shot only (selectedShotIds[0]).
 * - `project`   → every shot in the storyboard.
 *
 * `selected` collapses to `single` automatically when only one shot is selected.
 */
export type ApplyScope = 'selected' | 'single' | 'project';

type CinematicTab = 'palette' | 'lighting' | 'camera' | 'lens';

const TABS: { id: CinematicTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'palette', label: 'Color', icon: Palette },
  { id: 'lighting', label: 'Light', icon: Lightbulb },
  { id: 'camera', label: 'Camera', icon: Camera },
  { id: 'lens', label: 'Lens', icon: Layers },
];

export function CinematicPanel() {
  const { shots, selectedShotIds, applyCinematicToShots, pendingShotIds } =
    useStoryboardStore();
  const [tab, setTab] = useState<CinematicTab>('palette');
  const [scope, setScope] = useState<ApplyScope>('single');

  const focusedShot = useMemo(
    () => shots.find((s) => s.id === selectedShotIds[0]),
    [shots, selectedShotIds],
  );

  /** Resolve which shot ids will receive a patch given the current scope + selection. */
  const resolveTargets = (): string[] => {
    if (scope === 'project') return shots.map((s) => s.id);
    if (scope === 'selected' && selectedShotIds.length > 0) return [...selectedShotIds];
    return focusedShot ? [focusedShot.id] : [];
  };

  const targetCount = (() => {
    if (scope === 'project') return shots.length;
    if (scope === 'selected') return selectedShotIds.length;
    return focusedShot ? 1 : 0;
  })();

  const handleApply = async (patch: StoryboardShotPatch, label: string) => {
    const ids = resolveTargets();
    if (ids.length === 0) {
      toast.warning('Nothing to apply', 'Pick a shot first or switch scope to Project.');
      return;
    }
    await applyCinematicToShots(ids, patch);
    toast.success(
      `Applied ${label}`,
      `${ids.length} shot${ids.length > 1 ? 's' : ''} updated.`,
    );
  };

  const anyPending = pendingShotIds.length > 0;

  return (
    <aside
      className={cn(
        'flex h-full flex-col overflow-hidden rounded-[var(--vs-radius-md)]',
        'border border-[var(--vs-border)] bg-white/[0.02]',
      )}
    >
      {/* Header */}
      <header className="flex items-center justify-between border-b border-[var(--vs-border)] px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--vs-fg-muted)]">
          <span
            className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[color:rgb(158_107_240_/_0.18)] text-[var(--vs-accent-violet)]"
            aria-hidden
          >
            <Sliders className="h-3 w-3" />
          </span>
          Cinematic
        </div>
        {anyPending && (
          <Pill tone="accent" withDot>
            Syncing
          </Pill>
        )}
      </header>

      {/* Scope selector */}
      <div className="border-b border-[var(--vs-border)] px-4 py-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wide text-white/40">Apply to</span>
          <Pill tone="violet">
            {targetCount} {targetCount === 1 ? 'shot' : 'shots'}
          </Pill>
        </div>
        <ScopeSelector
          scope={scope}
          onChange={setScope}
          selectedCount={selectedShotIds.length}
          shotCount={shots.length}
        />
      </div>

      {/* Focused shot summary */}
      {focusedShot && (
        <div className="border-b border-[var(--vs-border)] px-4 py-3">
          <p className="mb-1.5 text-[11px] uppercase tracking-wide text-white/40">
            Focused · Shot #{focusedShot.shot_number}
          </p>
          <div className="space-y-1 text-xs text-white/65">
            <SummaryRow icon={Palette} label="Color" value={focusedShot.color_palette} />
            <SummaryRow icon={Lightbulb} label="Light" value={focusedShot.lighting} />
            <SummaryRow icon={Camera} label="Motion" value={focusedShot.camera_motion} />
            <SummaryRow icon={Layers} label="Lens" value={focusedShot.lens} />
          </div>
        </div>
      )}

      {/* Tab bar */}
      <div className="flex gap-1 border-b border-[var(--vs-border)] px-3 pt-3">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'relative flex flex-1 items-center justify-center gap-1.5 rounded-t-md px-2 py-2 text-xs transition-colors',
                active
                  ? 'text-[var(--vs-fg)]'
                  : 'text-white/55 hover:text-white/85',
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
              {active && (
                <motion.span
                  layoutId="cinematic-tab-indicator"
                  className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-[var(--vs-accent)]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab body */}
      <div className="flex-1 overflow-y-auto p-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {tab === 'palette' && (
              <ChoiceGrid
                items={COLOR_PALETTES.map((p) => ({
                  id: p.id,
                  label: p.name,
                  preview: <div className="h-full w-full rounded-md" style={{ background: p.preview }} />,
                }))}
                activeId={focusedShot?.color_palette}
                onPick={(id) =>
                  handleApply({ color_palette: id }, `${COLOR_PALETTES.find((p) => p.id === id)?.name ?? id}`)
                }
              />
            )}
            {tab === 'lighting' && (
              <ChoiceList
                items={LIGHTING_OPTIONS.map((l) => ({
                  id: l.id,
                  label: l.name,
                  description: l.desc,
                }))}
                activeId={focusedShot?.lighting}
                onPick={(id) =>
                  handleApply({ lighting: id }, `${LIGHTING_OPTIONS.find((l) => l.id === id)?.name ?? id}`)
                }
              />
            )}
            {tab === 'camera' && (
              <CameraTab
                activeId={focusedShot?.camera_motion}
                onPick={(id) =>
                  handleApply({ camera_motion: id }, `${CAMERA_MOVESETS.find((m) => m.id === id)?.name ?? id}`)
                }
              />
            )}
            {tab === 'lens' && (
              <ChoiceList
                items={LENS_TYPES.map((l) => ({
                  id: l.id,
                  label: l.name,
                  description: l.desc,
                }))}
                activeId={focusedShot?.lens}
                onPick={(id) =>
                  handleApply({ lens: id }, `${LENS_TYPES.find((l) => l.id === id)?.name ?? id}`)
                }
              />
            )}
          </motion.div>
        </AnimatePresence>

        {!focusedShot && shots.length === 0 && (
          <div className="mt-6 rounded-lg border border-dashed border-white/10 px-3 py-6 text-center text-xs text-white/45">
            <Wand2 className="mx-auto mb-2 h-4 w-4 text-white/30" />
            Generate a storyboard to start tweaking the cinematic mix.
          </div>
        )}
      </div>
    </aside>
  );
}

// ── helpers ─────────────────────────────────────────────────────────────

function ScopeSelector({
  scope,
  onChange,
  selectedCount,
  shotCount,
}: {
  scope: ApplyScope;
  onChange: (s: ApplyScope) => void;
  selectedCount: number;
  shotCount: number;
}) {
  const options: { id: ApplyScope; label: string; icon: React.ComponentType<{ className?: string }>; sublabel: string; disabled?: boolean }[] = [
    {
      id: 'single',
      label: 'Single',
      icon: Target,
      sublabel: 'Focused shot',
    },
    {
      id: 'selected',
      label: 'Selected',
      icon: Layers,
      sublabel: `${selectedCount} chosen`,
      disabled: selectedCount === 0,
    },
    {
      id: 'project',
      label: 'Project',
      icon: Wand2,
      sublabel: `${shotCount} shots`,
      disabled: shotCount === 0,
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-1.5">
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = scope === opt.id;
        return (
          <button
            key={opt.id}
            disabled={opt.disabled}
            onClick={() => onChange(opt.id)}
            className={cn(
              'flex flex-col items-center gap-1 rounded-md border px-2 py-2 text-[11px] transition-all',
              active
                ? 'border-[var(--vs-accent)] bg-[var(--vs-accent)]/10 text-white'
                : 'border-[var(--vs-border)] bg-white/[0.02] text-white/60 hover:border-white/20 hover:text-white/85',
              opt.disabled && 'cursor-not-allowed opacity-40 hover:border-[var(--vs-border)]',
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span className="font-medium">{opt.label}</span>
            <span className="text-[10px] text-white/40">{opt.sublabel}</span>
          </button>
        );
      })}
    </div>
  );
}

function SummaryRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | undefined;
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-3 w-3 text-white/35" />
      <span className="w-12 text-[10px] uppercase tracking-wide text-white/35">{label}</span>
      <span className="truncate text-xs text-white/70">
        {value ? value.replace(/_|-/g, ' ') : <span className="text-white/35">inherit</span>}
      </span>
    </div>
  );
}

function ChoiceGrid({
  items,
  activeId,
  onPick,
}: {
  items: { id: string; label: string; preview: React.ReactNode }[];
  activeId: string | undefined;
  onPick: (id: string) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {items.map((item) => {
        const active = activeId === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onPick(item.id)}
            className={cn(
              'group relative flex flex-col gap-1.5 overflow-hidden rounded-lg border p-1.5 text-left transition-all',
              active
                ? 'border-[var(--vs-accent)] ring-1 ring-[var(--vs-accent)]/40'
                : 'border-[var(--vs-border)] hover:border-white/25',
            )}
          >
            <div className="relative aspect-video w-full overflow-hidden rounded-md">
              {item.preview}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            </div>
            <div className="px-1 pb-0.5 text-xs text-white/80">{item.label}</div>
          </button>
        );
      })}
    </div>
  );
}

function ChoiceList({
  items,
  activeId,
  onPick,
}: {
  items: { id: string; label: string; description?: string }[];
  activeId: string | undefined;
  onPick: (id: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      {items.map((item) => {
        const active = activeId === item.id;
        return (
          <button
            key={item.id}
            onClick={() => onPick(item.id)}
            className={cn(
              'flex w-full items-start gap-2 rounded-md border px-2.5 py-2 text-left transition-colors',
              active
                ? 'border-[var(--vs-accent)] bg-[var(--vs-accent)]/8'
                : 'border-[var(--vs-border)] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]',
            )}
          >
            <span
              className={cn(
                'mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full',
                active ? 'bg-[var(--vs-accent)]' : 'bg-white/20',
              )}
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-white/85">{item.label}</div>
              {item.description && (
                <div className="mt-0.5 line-clamp-1 text-[11px] text-white/45">
                  {item.description}
                </div>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
}

function CameraTab({
  activeId,
  onPick,
}: {
  activeId: string | undefined;
  onPick: (id: string) => void;
}) {
  const basic = CAMERA_MOVESETS.filter((m) => m.category === 'basic');
  const advanced = CAMERA_MOVESETS.filter((m) => m.category === 'advanced');
  return (
    <div className="space-y-4">
      <div>
        <p className="mb-1.5 text-[10px] uppercase tracking-wide text-white/40">Basic</p>
        <div className="grid grid-cols-2 gap-1.5">
          {basic.map((m) => (
            <CameraChip key={m.id} item={m} active={activeId === m.id} onClick={() => onPick(m.id)} />
          ))}
        </div>
      </div>
      <div>
        <p className="mb-1.5 text-[10px] uppercase tracking-wide text-white/40">Advanced</p>
        <div className="grid grid-cols-2 gap-1.5">
          {advanced.map((m) => (
            <CameraChip key={m.id} item={m} active={activeId === m.id} onClick={() => onPick(m.id)} />
          ))}
        </div>
      </div>
    </div>
  );
}

function CameraChip({
  item,
  active,
  onClick,
}: {
  item: { id: string; name: string; desc: string };
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-col items-start gap-0.5 rounded-md border px-2 py-1.5 text-left transition-colors',
        active
          ? 'border-[var(--vs-accent)] bg-[var(--vs-accent)]/8'
          : 'border-[var(--vs-border)] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]',
      )}
    >
      <span className="text-[11px] font-medium text-white/85">{item.name}</span>
      <span className="line-clamp-1 text-[10px] text-white/45">{item.desc}</span>
    </button>
  );
}
