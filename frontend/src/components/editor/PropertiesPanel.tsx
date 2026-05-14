import { useEffect, useState } from 'react';
import { Sliders, Trash2, Wand2 } from 'lucide-react';
import {
  useTimelineStore,
  type ClipTransition,
  type TransitionKind,
} from '@/stores/timelineStore';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { IconButton, Pill, toast } from '@/design/atoms';
import { cn } from '@/lib/utils';

/**
 * Right rail of the editor. Inspects the currently selected clip:
 *
 *   - Video/image clip → shows linked shot, source URL, in/out trim, and a
 *     link to "open in storyboard" so the user can jump back to creative edits.
 *   - Audio / subtitle clip → label, timing, raw text (for subtitles).
 *   - No selection → an empty hint.
 *
 * Edits commit on blur (or Enter), to avoid spamming `updateClip` on every
 * keystroke; the store still marks the timeline dirty so the autosave layer
 * (top-level "Save" button) knows there are pending changes.
 */
export function PropertiesPanel() {
  const { clips, tracks, selectedClipId, updateClip, removeClip } = useTimelineStore();
  const { shots } = useStoryboardStore();

  const clip = clips.find((c) => c.id === selectedClipId) ?? null;
  const track = clip ? tracks.find((t) => t.id === clip.track_id) : null;
  const linkedShot = clip?.shot_id ? shots.find((s) => s.id === clip.shot_id) : null;

  // Local drafts for the inputs — flushed back on blur so the timeline isn't
  // re-rendered on every keystroke.
  const [label, setLabel] = useState('');
  const [start, setStart] = useState('');
  const [duration, setDuration] = useState('');
  const [text, setText] = useState('');

  useEffect(() => {
    if (!clip) return;
    setLabel(clip.label ?? '');
    setStart(String(clip.start.toFixed(2)));
    setDuration(String(clip.duration.toFixed(2)));
    setText(typeof clip.meta?.text === 'string' ? (clip.meta.text as string) : '');
  }, [clip?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const commitLabel = () => {
    if (!clip || label === clip.label) return;
    updateClip(clip.id, { label });
  };
  const commitStart = () => {
    if (!clip) return;
    const v = parseFloat(start);
    if (Number.isFinite(v) && v >= 0 && v !== clip.start) {
      updateClip(clip.id, { start: v });
    } else {
      setStart(String(clip.start.toFixed(2)));
    }
  };
  const commitDuration = () => {
    if (!clip) return;
    const v = parseFloat(duration);
    if (Number.isFinite(v) && v > 0 && v !== clip.duration) {
      updateClip(clip.id, { duration: v });
    } else {
      setDuration(String(clip.duration.toFixed(2)));
    }
  };
  const commitText = () => {
    if (!clip) return;
    if (text !== (clip.meta?.text ?? '')) {
      updateClip(clip.id, { meta: { ...(clip.meta ?? {}), text } });
    }
  };

  return (
    <aside
      className={cn(
        'flex h-full flex-col overflow-hidden rounded-[var(--vs-radius-md)]',
        'border border-[var(--vs-border)] bg-white/[0.02]',
      )}
    >
      <header className="flex shrink-0 items-center justify-between border-b border-[var(--vs-border)] px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--vs-fg-muted)]">
          <Sliders className="h-3.5 w-3.5 text-[var(--vs-accent-violet)]" />
          Properties
        </div>
        {track && (
          <Pill
            tone="neutral"
            className="font-medium"
            style={{ color: `rgb(${track.color})` }}
          >
            {track.label}
          </Pill>
        )}
      </header>

      {!clip && (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-10 text-center text-xs text-white/40">
          <Wand2 className="h-5 w-5 text-white/30" />
          Select a clip in the timeline to edit its properties.
        </div>
      )}

      {clip && (
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <Field label="Label">
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              onBlur={commitLabel}
              onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget as HTMLInputElement).blur()}
              className="w-full rounded-md border border-[var(--vs-border)] bg-black/30 px-2.5 py-1.5 text-sm text-white/85 placeholder:text-white/30 focus:border-[var(--vs-accent)]/50 focus:outline-none"
            />
          </Field>

          <div className="grid grid-cols-2 gap-2">
            <Field label="Start (s)">
              <input
                type="number"
                step={0.1}
                min={0}
                value={start}
                onChange={(e) => setStart(e.target.value)}
                onBlur={commitStart}
                className="w-full rounded-md border border-[var(--vs-border)] bg-black/30 px-2.5 py-1.5 font-mono text-sm text-white/85 focus:border-[var(--vs-accent)]/50 focus:outline-none"
              />
            </Field>
            <Field label="Duration (s)">
              <input
                type="number"
                step={0.1}
                min={0.1}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                onBlur={commitDuration}
                className="w-full rounded-md border border-[var(--vs-border)] bg-black/30 px-2.5 py-1.5 font-mono text-sm text-white/85 focus:border-[var(--vs-accent)]/50 focus:outline-none"
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] text-white/45">
            <Stat label="End">{(clip.start + clip.duration).toFixed(2)}s</Stat>
            <Stat label="Track">{track?.label}</Stat>
          </div>

          {/* Subtitle text editor */}
          {clip.kind === 'subtitle' && (
            <Field label="Caption text">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                onBlur={commitText}
                rows={3}
                placeholder="What does the camera hear?"
                className="w-full resize-none rounded-md border border-[var(--vs-border)] bg-black/30 px-2.5 py-2 text-sm text-white/85 placeholder:text-white/30 focus:border-[var(--vs-accent-cyan)]/50 focus:outline-none"
              />
            </Field>
          )}

          {/* Linked shot card (jump back to storyboard) */}
          {linkedShot && (
            <div className="rounded-md border border-[var(--vs-border)] bg-white/[0.02] p-3">
              <p className="mb-1.5 text-[10px] uppercase tracking-wide text-white/40">
                Linked shot
              </p>
              <div className="flex items-center gap-2">
                <div className="h-9 w-14 flex-shrink-0 overflow-hidden rounded bg-black/40">
                  {linkedShot.image_url ? (
                    <img src={linkedShot.image_url} alt="" className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-white/85">
                    Shot #{linkedShot.shot_number}
                  </div>
                  <div className="line-clamp-1 text-[10px] text-white/45">
                    {linkedShot.description}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Source URL */}
          {clip.source_url && (
            <Field label="Source">
              <a
                href={clip.source_url}
                target="_blank"
                rel="noreferrer"
                className="block truncate rounded-md border border-[var(--vs-border)] bg-black/30 px-2.5 py-1.5 text-xs text-[var(--vs-accent-cyan)] hover:underline"
              >
                {clip.source_url}
              </a>
            </Field>
          )}

          {/* Per-clip gain — only meaningful for audio. Drives the clipGain
              node in useAudioEngine on top of the track + master gains. */}
          {(clip.kind === 'music' || clip.kind === 'voice' || clip.kind === 'sfx') && (
            <Field label={`Clip volume · ${Math.round((clip.volume ?? 1) * 100)}%`}>
              <input
                type="range"
                min={0}
                max={2}
                step={0.01}
                value={clip.volume ?? 1}
                onChange={(e) => updateClip(clip.id, { volume: parseFloat(e.target.value) })}
                className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[var(--vs-accent-cyan)]"
              />
            </Field>
          )}

          {/* Transitions — only on visual clips. Each side has a kind + a
              duration that's clamped to half the clip when applied. */}
          {(clip.kind === 'video' || clip.kind === 'image') && (
            <div className="space-y-2 rounded-md border border-[var(--vs-border)] bg-white/[0.02] p-3">
              <p className="text-[10px] uppercase tracking-wide text-white/40">Transitions</p>
              <TransitionEditor
                label="In"
                value={clip.transition_in}
                onChange={(v) => updateClip(clip.id, { transition_in: v })}
              />
              <TransitionEditor
                label="Out"
                value={clip.transition_out}
                onChange={(v) => updateClip(clip.id, { transition_out: v })}
              />
              <p className="pt-1 text-[10px] text-white/30">
                Duration is clamped to half the clip length when rendered.
              </p>
            </div>
          )}

          {/* Footer actions */}
          <div className="flex items-center justify-between border-t border-[var(--vs-border)] pt-3">
            <span className="text-[10px] text-white/35">
              Tip: drag in the timeline to move; resize from the edges.
            </span>
            <IconButton
              icon={<Trash2 />}
              label="Remove clip"
              size="sm"
              variant="danger"
              onClick={() => {
                removeClip(clip.id);
                toast.info('Clip removed');
              }}
            />
          </div>
        </div>
      )}
    </aside>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[10px] uppercase tracking-wide text-white/40">{label}</span>
      {children}
    </label>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-[var(--vs-border)] bg-white/[0.02] px-2.5 py-1.5">
      <div className="text-[10px] uppercase tracking-wide text-white/35">{label}</div>
      <div className="font-mono text-xs text-white/80">{children}</div>
    </div>
  );
}

const TRANSITION_OPTIONS: { value: TransitionKind; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'crossfade', label: 'Crossfade' },
  { value: 'fade_to_black', label: 'Fade to black' },
  { value: 'dip_to_white', label: 'Dip to white' },
];

/**
 * Compact two-column editor for a single transition (in or out).
 * Picking "None" zeroes the duration so the preview math short-circuits.
 */
function TransitionEditor({
  label,
  value,
  onChange,
}: {
  label: string;
  value: ClipTransition | undefined;
  onChange: (next: ClipTransition | undefined) => void;
}) {
  const kind: TransitionKind = value?.kind ?? 'none';
  const duration = value?.duration ?? 0.5;

  return (
    <div className="grid grid-cols-[40px_1fr_72px] items-center gap-2">
      <span className="text-[10px] uppercase tracking-wide text-white/45">{label}</span>
      <select
        value={kind}
        onChange={(e) => {
          const next = e.target.value as TransitionKind;
          if (next === 'none') onChange(undefined);
          else onChange({ kind: next, duration });
        }}
        className="rounded-md border border-[var(--vs-border)] bg-black/30 px-2 py-1 text-xs text-white/85 focus:border-[var(--vs-accent)]/50 focus:outline-none"
      >
        {TRANSITION_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <input
        type="number"
        step={0.1}
        min={0.1}
        max={5}
        disabled={kind === 'none'}
        value={duration}
        onChange={(e) => {
          const v = parseFloat(e.target.value);
          if (!Number.isFinite(v)) return;
          onChange({ kind, duration: Math.max(0.1, Math.min(5, v)) });
        }}
        className={cn(
          'rounded-md border border-[var(--vs-border)] bg-black/30 px-2 py-1 font-mono text-xs text-white/85',
          'focus:border-[var(--vs-accent)]/50 focus:outline-none',
          'disabled:cursor-not-allowed disabled:opacity-40',
        )}
        aria-label={`${label} transition duration in seconds`}
      />
    </div>
  );
}
