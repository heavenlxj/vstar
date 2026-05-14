import { useMemo, useState } from 'react';
import {
  Film, Image as ImageIcon, Loader2, Mic, Music, Plus, Search, Subtitles, Users,
  Volume2,
} from 'lucide-react';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { useCharacterStore } from '@/stores/characterStore';
import { useTimelineStore, type ClipKind } from '@/stores/timelineStore';
import { audioApi } from '@/services/api';
import { Avatar, IconButton, Pill, toast } from '@/design/atoms';
import { cn } from '@/lib/utils';

interface MediaPanelProps {
  projectId: string | undefined;
}

type MediaTab = 'shots' | 'cast' | 'audio';

const TABS: { id: MediaTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'shots', label: 'Shots', icon: Film },
  { id: 'cast', label: 'Cast', icon: Users },
  { id: 'audio', label: 'Audio', icon: Music },
];

/**
 * Left rail of the editor. Three tabs that surface project assets the user can
 * drop on the timeline:
 *
 *   - Shots — every storyboard shot with a thumbnail, draggable to "video".
 *   - Cast — characters that appear in shots (so the user can bookmark them).
 *   - Audio — quick-generate music / voice / subtitle helpers, plus existing
 *     audio clips already on the timeline.
 *
 * Drag-and-drop is wired via the HTML5 DnD API: drop targets in the timeline
 * tracks accept the JSON payload we set on dragstart.
 */
export function MediaPanel({ projectId }: MediaPanelProps) {
  const [tab, setTab] = useState<MediaTab>('shots');
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState<null | 'music' | 'voice' | 'subs'>(null);

  const { shots } = useStoryboardStore();
  const { characters } = useCharacterStore();
  const { clips, totalDuration, addClip } = useTimelineStore();

  const filteredShots = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...shots].sort((a, b) => a.sort_order - b.sort_order);
    if (!q) return sorted;
    return sorted.filter((s) =>
      s.description?.toLowerCase().includes(q) || String(s.shot_number).includes(q),
    );
  }, [shots, query]);

  const audioClips = clips.filter((c) =>
    c.kind === 'music' || c.kind === 'voice' || c.kind === 'sfx' || c.kind === 'subtitle',
  );

  const handleAddShotClip = (shotId: string) => {
    const shot = shots.find((s) => s.id === shotId);
    if (!shot) return;
    addClip({
      track_id: 'video',
      shot_id: shot.id,
      source_url: shot.video_url || shot.image_url || null,
      thumbnail_url: shot.image_url || null,
      label: `Shot #${shot.shot_number}`,
      start: totalDuration,
      duration: Math.max(0.5, shot.duration || 5),
      kind: shot.video_url ? 'video' : 'image',
    });
    toast.success('Added to timeline', `Shot #${shot.shot_number} appended at the end.`);
  };

  const handleGenerateMusic = async () => {
    if (!projectId) return;
    setBusy('music');
    try {
      const res = await audioApi.generateMusic({
        project_id: projectId,
        style: 'cinematic_epic',
        duration: Math.max(15, totalDuration || 30),
      });
      if (res.url) {
        addClip({
          track_id: 'music',
          source_url: res.url,
          label: `Music · ${res.style ?? 'cinematic'}`,
          start: 0,
          duration: Math.max(15, totalDuration || 30),
          kind: 'music',
        });
        toast.success('Music generated', 'Added to the music track.');
      } else {
        toast.warning('No music returned', res.error ?? 'The audio service returned nothing.');
      }
    } catch (e: unknown) {
      toast.danger('Music failed', e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setBusy(null);
    }
  };

  const handleGenerateSubtitles = async () => {
    if (!projectId) return;
    setBusy('subs');
    try {
      const list = await audioApi.generateSubtitles(projectId);
      if (Array.isArray(list) && list.length > 0) {
        list.forEach((s: Record<string, unknown>, i: number) => {
          const start = typeof s.start_time === 'number' ? s.start_time : i * 3;
          const end = typeof s.end_time === 'number' ? s.end_time : start + 3;
          addClip({
            track_id: 'subtitle',
            label: typeof s.text === 'string' ? s.text.slice(0, 24) : `Subtitle ${i + 1}`,
            start,
            duration: Math.max(0.5, end - start),
            kind: 'subtitle',
            meta: s,
          });
        });
        toast.success('Subtitles drafted', `${list.length} cue${list.length > 1 ? 's' : ''} added.`);
      } else {
        toast.info('No subtitles', 'Try again after generating voice or audio for the project.');
      }
    } catch (e: unknown) {
      toast.danger('Subtitles failed', e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setBusy(null);
    }
  };

  return (
    <aside
      className={cn(
        'flex h-full flex-col overflow-hidden rounded-[var(--vs-radius-md)]',
        'border border-[var(--vs-border)] bg-white/[0.02]',
      )}
    >
      {/* Header */}
      <header className="flex shrink-0 items-center justify-between border-b border-[var(--vs-border)] px-3 py-2">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--vs-fg-muted)]">
          <Film className="h-3.5 w-3.5 text-[var(--vs-accent)]" />
          Media
        </div>
        <Pill tone="neutral">{shots.length} shots</Pill>
      </header>

      {/* Tabs */}
      <div className="flex shrink-0 gap-0 border-b border-[var(--vs-border)] px-2 pt-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'relative flex flex-1 items-center justify-center gap-1.5 rounded-t-md px-2 py-1.5 text-xs transition-colors',
                active ? 'bg-white/[0.04] text-white' : 'text-white/55 hover:text-white/85',
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
              {active && (
                <span className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-[var(--vs-accent)]" />
              )}
            </button>
          );
        })}
      </div>

      {/* Search (shots tab only) */}
      {tab === 'shots' && (
        <div className="shrink-0 border-b border-[var(--vs-border)] px-3 py-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3 w-3 -translate-y-1/2 text-white/35" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search shots…"
              className="w-full rounded-md border border-[var(--vs-border)] bg-black/20 py-1.5 pl-7 pr-2 text-xs text-white/80 placeholder:text-white/30 focus:border-white/25 focus:outline-none"
            />
          </div>
        </div>
      )}

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-3">
        {tab === 'shots' && (
          <div className="space-y-2">
            {filteredShots.length === 0 && (
              <p className="px-2 py-6 text-center text-xs text-white/40">
                No shots yet — return to Storyboard to compose.
              </p>
            )}
            {filteredShots.map((shot) => (
              <div
                key={shot.id}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData(
                    'application/vstar+clip',
                    JSON.stringify({ kind: 'shot', shot_id: shot.id }),
                  );
                }}
                onDoubleClick={() => handleAddShotClip(shot.id)}
                className="group flex cursor-grab items-center gap-2 rounded-md border border-[var(--vs-border)] bg-white/[0.02] p-2 transition-colors hover:border-[var(--vs-accent)]/40 hover:bg-white/[0.04] active:cursor-grabbing"
              >
                <div className="h-10 w-16 flex-shrink-0 overflow-hidden rounded-md bg-black/40">
                  {shot.image_url ? (
                    <img src={shot.image_url} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-white/25">
                      <ImageIcon className="h-3.5 w-3.5" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[10px] text-white/55">
                    <span className="font-semibold text-white/80">#{shot.shot_number}</span>
                    <span>{shot.duration}s</span>
                  </div>
                  <p className="line-clamp-2 text-[11px] text-white/65">{shot.description}</p>
                </div>
                <IconButton
                  icon={<Plus />}
                  label="Append to timeline"
                  size="sm"
                  variant="ghost"
                  onClick={() => handleAddShotClip(shot.id)}
                />
              </div>
            ))}
          </div>
        )}

        {tab === 'cast' && (
          <div className="space-y-1.5">
            {characters.length === 0 && (
              <p className="px-2 py-6 text-center text-xs text-white/40">
                No cast yet — use the Cast page to add characters.
              </p>
            )}
            {characters.map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-2 rounded-md border border-[var(--vs-border)] bg-white/[0.02] p-2"
              >
                <Avatar src={c.thumbnail_url} name={c.name} size="sm" faceLocked={c.face_locked} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-xs font-medium text-white/85">{c.name}</div>
                  {c.code && (
                    <div className="font-mono text-[10px] text-white/45">
                      {c.code.startsWith('@') ? c.code : `@${c.code}`}
                    </div>
                  )}
                </div>
                <Pill tone="cyan">
                  {shots.filter((s) => s.character_ids?.includes(c.id)).length}
                </Pill>
              </div>
            ))}
          </div>
        )}

        {tab === 'audio' && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <AudioGenButton
                icon={Music}
                label="Generate music"
                desc="Cinematic score, fits the project length"
                onClick={handleGenerateMusic}
                busy={busy === 'music'}
                disabled={!projectId}
              />
              <AudioGenButton
                icon={Mic}
                label="Generate voice"
                desc="Coming soon · TTS for narration"
                onClick={() => toast.info('Voice TTS coming soon')}
                disabled
              />
              <AudioGenButton
                icon={Subtitles}
                label="Auto subtitles"
                desc="Draft cues from your shots"
                onClick={handleGenerateSubtitles}
                busy={busy === 'subs'}
                disabled={!projectId}
              />
            </div>

            <div>
              <p className="mb-1.5 px-1 text-[10px] uppercase tracking-wide text-white/40">
                On timeline
              </p>
              {audioClips.length === 0 && (
                <p className="px-2 py-4 text-center text-xs text-white/35">
                  Nothing yet. Generate music or subtitles above.
                </p>
              )}
              {audioClips.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center gap-2 rounded-md border border-[var(--vs-border)] bg-white/[0.02] px-2 py-1.5 text-xs"
                >
                  <KindIcon kind={c.kind} />
                  <span className="truncate text-white/85">{c.label ?? c.kind}</span>
                  <span className="ml-auto text-[10px] text-white/45">{c.duration.toFixed(1)}s</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

function AudioGenButton({
  icon: Icon,
  label,
  desc,
  onClick,
  busy,
  disabled,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  desc: string;
  onClick: () => void;
  busy?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || busy}
      className={cn(
        'flex w-full items-center gap-3 rounded-md border border-[var(--vs-border)] bg-white/[0.02] p-2 text-left transition-colors',
        'hover:border-[var(--vs-accent-violet)]/40 hover:bg-white/[0.04]',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-[var(--vs-border)]',
      )}
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[color:rgb(158_107_240_/_0.15)] text-[var(--vs-accent-violet)]">
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Icon className="h-3.5 w-3.5" />}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-xs font-medium text-white/85">{label}</div>
        <div className="line-clamp-1 text-[10px] text-white/45">{desc}</div>
      </div>
    </button>
  );
}

function KindIcon({ kind }: { kind: ClipKind }) {
  const map: Record<ClipKind, React.ComponentType<{ className?: string }>> = {
    video: Film,
    image: ImageIcon,
    music: Music,
    voice: Mic,
    subtitle: Subtitles,
    sfx: Volume2,
  };
  const Icon = map[kind];
  return <Icon className="h-3.5 w-3.5 text-white/55" />;
}
