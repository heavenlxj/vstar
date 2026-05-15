import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft, Download, Loader2, Save, Sparkles, X,
} from 'lucide-react';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { useCharacterStore } from '@/stores/characterStore';
import { useTimelineStore, type Track } from '@/stores/timelineStore';
import { timelineApi } from '@/services/api';
import {
  MediaPanel,
  PreviewPlayer,
  PropertiesPanel,
  TimelineRuler,
  TimelineTrack,
  TransportBar,
} from '@/components/editor';
import type { TimelineDropPayload } from '@/components/editor/TimelineTrack';
import { useEditorKeyboard } from '@/hooks/useEditorKeyboard';
import { useAutosave } from '@/hooks/useAutosave';
import { useAudioEngine } from '@/hooks/useAudioEngine';
import { Pill, toast } from '@/design/atoms';
import { cn } from '@/lib/utils';

const TRACK_HEADER_PX = 140;
const TRACK_ROW_PX = 60;

/**
 * Timeline Editor — four-region cockpit:
 *
 *   ┌──────────┬───────────────────────────────────────────┬──────────┐
 *   │ Media    │ Preview                                    │ Props    │
 *   │ (left)   │                                            │ (right)  │
 *   │          ├───────────────────────────────────────────┤          │
 *   │          │ Transport                                  │          │
 *   │          ├───────────────────────────────────────────┤          │
 *   │          │ Timeline ruler + tracks (scrollable)       │          │
 *   └──────────┴───────────────────────────────────────────┴──────────┘
 */
export default function EditorPage() {
  const { id: projectId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { shots, loadShots } = useStoryboardStore();
  const loadCharacters = useCharacterStore((s) => s.load);
  const {
    tracks,
    clips,
    totalDuration,
    pixelsPerSecond,
    playhead,
    selectedClipId,
    isLoading,
    isSaving,
    isDirty,
    error,
    load: loadTimeline,
    save: saveTimeline,
    rebuildVideoTrackFromShots,
    selectClip,
    setPlayhead,
    updateClip,
    addClip,
    setTrackFlag,
    setTrackVolume,
    clearError,
  } = useTimelineStore();

  const [isExporting, setIsExporting] = useState(false);
  const timelineWrapRef = useRef<HTMLDivElement>(null);
  const viewportWidthRef = useRef(1200);

  // ─── Load project assets on mount ─────────────────────────────────────
  useEffect(() => {
    if (!projectId) return;
    void loadShots(projectId);
    void loadCharacters(projectId);
    void loadTimeline(projectId);
  }, [projectId, loadShots, loadCharacters, loadTimeline]);

  // If the timeline came back empty, seed the video track from the storyboard
  // shots. This makes "Storyboard → Editor" a single click for new projects.
  useEffect(() => {
    if (clips.length === 0 && shots.length > 0) {
      rebuildVideoTrackFromShots(shots);
    }
  }, [clips.length, shots, rebuildVideoTrackFromShots]);

  // Keep the viewport width ref fresh so "Fit" math is accurate.
  useEffect(() => {
    const el = timelineWrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      viewportWidthRef.current = el.clientWidth - TRACK_HEADER_PX;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const sortedTracks = useMemo(
    () => [...tracks].sort((a, b) => a.order - b.order),
    [tracks],
  );

  const clipsByTrack = useMemo(() => {
    const m = new Map<string, typeof clips>();
    clips.forEach((c) => {
      const list = m.get(c.track_id) ?? [];
      list.push(c);
      m.set(c.track_id, list);
    });
    return m;
  }, [clips]);

  // Width of the timeline content area in pixels. Add a 10% headroom so the
  // user can drag a clip past the end if they want.
  const laneWidth = Math.max(
    viewportWidthRef.current,
    (totalDuration || 30) * pixelsPerSecond * 1.1,
  );

  // ─── Save / Export ────────────────────────────────────────────────────
  const handleSave = async () => {
    if (!projectId) return;
    await saveTimeline(projectId);
    if (!useTimelineStore.getState().error) {
      toast.success('Timeline saved');
    }
  };

  const handleExport = async () => {
    if (!projectId) return;
    setIsExporting(true);
    try {
      const result = (await timelineApi.export(projectId)) as {
        task_id?: string;
        clip_count?: number;
      };
      toast.success(
        'Export queued',
        result?.task_id
          ? `任务 ID：${result.task_id}（${result.clip_count ?? '?'} 段素材）`
          : '渲染已在后台排队。',
      );
    } catch (e: unknown) {
      toast.danger('Export failed', e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setIsExporting(false);
    }
  };

  // ─── Keyboard + autosave + audio wiring ──────────────────────────────
  useEditorKeyboard({ onSave: handleSave, onExport: handleExport });
  useAutosave({ projectId, debounceMs: 2000 });
  useAudioEngine();

  // ─── Drop handler ─────────────────────────────────────────────────────
  const handleDropPayload = (
    payload: TimelineDropPayload,
    startSeconds: number,
    targetTrack: Track,
  ) => {
    if (payload.kind === 'shot') {
      const shot = shots.find((s) => s.id === payload.shot_id);
      if (!shot) return;
      addClip({
        track_id: targetTrack.id === 'overlay' ? 'overlay' : 'video',
        shot_id: shot.id,
        source_url: shot.video_url || shot.image_url || null,
        thumbnail_url: shot.image_url || null,
        label: `Shot #${shot.shot_number}`,
        start: startSeconds,
        duration: Math.max(0.5, shot.duration || 5),
        kind: shot.video_url ? 'video' : 'image',
      });
      toast.success('Shot dropped', `Placed at ${startSeconds.toFixed(2)}s.`);
    } else if (payload.kind === 'audio') {
      addClip({
        track_id: targetTrack.id,
        source_url: payload.url,
        label: payload.label ?? 'Audio',
        start: startSeconds,
        duration: payload.duration ?? 10,
        kind: targetTrack.kind === 'voice' ? 'voice' : targetTrack.kind === 'sfx' ? 'sfx' : 'music',
      });
    } else if (payload.kind === 'subtitle') {
      addClip({
        track_id: 'subtitle',
        label: payload.text ?? 'Subtitle',
        start: startSeconds,
        duration: payload.duration ?? 3,
        kind: 'subtitle',
        meta: { text: payload.text },
      });
    }
  };

  // ─── Render ───────────────────────────────────────────────────────────
  if (isLoading && clips.length === 0) {
    return (
      <div className="fixed inset-0 top-[72px] flex items-center justify-center bg-[var(--vs-bg)]">
        <div className="flex flex-col items-center gap-2 text-white/55">
          <Loader2 className="h-6 w-6 animate-spin text-[var(--vs-accent-cyan)]" />
          <span className="text-sm">Loading timeline…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 top-[72px] flex flex-col bg-[var(--vs-bg)]">
      {/* Toolbar */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--vs-border)] bg-[var(--vs-surface)]/60 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <button
            onClick={() => (projectId ? navigate(`/project/${projectId}/storyboard`) : navigate('/'))}
            className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-white/55 hover:bg-white/[0.06] hover:text-white"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Storyboard
          </button>
          <span className="text-white/20">/</span>
          <h1 className="text-sm font-semibold text-white/90">Timeline Editor</h1>
          {isDirty && (
            <Pill tone="warning" withDot>
              Unsaved
            </Pill>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleSave}
            disabled={!isDirty || isSaving || !projectId}
            className={cn(
              'flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs transition-colors',
              isDirty && projectId
                ? 'border-[var(--vs-success)]/30 bg-[var(--vs-success)]/10 text-[var(--vs-success)] hover:bg-[var(--vs-success)]/15'
                : 'cursor-not-allowed border-white/10 text-white/35',
            )}
          >
            {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            Save
          </button>
          <button
            onClick={handleExport}
            disabled={isExporting || clips.length === 0}
            className={cn(
              'flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs transition-colors',
              clips.length === 0 || isExporting
                ? 'cursor-not-allowed border-white/10 text-white/35'
                : 'border-[var(--vs-accent-cyan)]/30 bg-[var(--vs-accent-cyan)]/10 text-[var(--vs-accent-cyan)] hover:bg-[var(--vs-accent-cyan)]/15',
            )}
          >
            {isExporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            Export
          </button>
        </div>
      </div>

      {/* Error banner */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center justify-between gap-3 border-b border-[var(--vs-danger)]/30 bg-[var(--vs-danger)]/10 px-4 py-2 text-xs text-[var(--vs-danger)]"
          >
            <span>{error}</span>
            <button onClick={clearError} className="rounded p-1 hover:bg-white/[0.06]" aria-label="Dismiss">
              <X className="h-3 w-3" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Body: Media | (Preview + Transport + Timeline) | Properties */}
      <div className="flex min-h-0 flex-1 gap-3 p-3">
        {/* Left rail */}
        <div className="w-[260px] flex-shrink-0">
          <MediaPanel projectId={projectId} />
        </div>

        {/* Center stack */}
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {/* Preview */}
          <div
            className={cn(
              'flex h-[42%] min-h-[180px] flex-shrink-0 overflow-hidden rounded-[var(--vs-radius-md)]',
              'border border-[var(--vs-border)] bg-black',
            )}
          >
            <PreviewPlayer />
          </div>

          {/* Transport */}
          <TransportBar viewportWidthRef={viewportWidthRef} className="rounded-[var(--vs-radius-md)]" />

          {/* Timeline */}
          <div
            ref={timelineWrapRef}
            className={cn(
              'flex min-h-0 flex-1 flex-col overflow-hidden rounded-[var(--vs-radius-md)]',
              'border border-[var(--vs-border)] bg-white/[0.015]',
            )}
            onClick={(e) => {
              if (e.target === e.currentTarget) selectClip(null);
            }}
          >
            {/* Inner scroll container — both ruler and tracks scroll together */}
            <div className="flex-1 overflow-x-auto overflow-y-auto">
              <div
                className="relative flex flex-col"
                style={{ minWidth: TRACK_HEADER_PX + laneWidth }}
              >
                {/* Ruler row — has its own left "spacer" matching the track header. */}
                <div className="sticky top-0 z-20 flex bg-[var(--vs-surface)]/85 backdrop-blur-md">
                  <div
                    className="flex-shrink-0 border-b border-r border-[var(--vs-border)] bg-[var(--vs-surface)]/60"
                    style={{ width: TRACK_HEADER_PX }}
                  />
                  <div className="flex-1">
                    <TimelineRuler
                      duration={Math.max(totalDuration, 30)}
                      pixelsPerSecond={pixelsPerSecond}
                      playhead={playhead}
                      onSeek={setPlayhead}
                    />
                  </div>
                </div>

                {/* Tracks */}
                <div className="relative flex-1">
                  {sortedTracks.map((t) => (
                    <TimelineTrack
                      key={t.id}
                      track={t}
                      clips={clipsByTrack.get(t.id) ?? []}
                      pixelsPerSecond={pixelsPerSecond}
                      contentWidth={laneWidth}
                      selectedClipId={selectedClipId}
                      headerWidth={TRACK_HEADER_PX}
                      trackHeight={TRACK_ROW_PX}
                      onSelectClip={selectClip}
                      onMoveClip={(id, nextStart) => updateClip(id, { start: nextStart })}
                      onResizeClip={(id, nextStart, nextDuration) =>
                        updateClip(id, { start: nextStart, duration: nextDuration })
                      }
                      onToggleFlag={setTrackFlag}
                      onTrackVolume={setTrackVolume}
                      onDropPayload={handleDropPayload}
                    />
                  ))}

                  {/* Playhead line — spans every track row */}
                  <div
                    className="pointer-events-none absolute top-0 z-10 h-full w-px bg-[var(--vs-accent)]"
                    style={{
                      left: TRACK_HEADER_PX + playhead * pixelsPerSecond,
                      boxShadow: '0 0 8px rgba(91,141,239,0.55)',
                    }}
                  />
                </div>

                {/* Empty timeline hint */}
                {clips.length === 0 && (
                  <div
                    className="pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-white/40"
                    style={{ paddingLeft: TRACK_HEADER_PX }}
                  >
                    <div className="flex flex-col items-center gap-2">
                      <Sparkles className="h-5 w-5 text-[var(--vs-accent-violet)]" />
                      <span>
                        Drop shots from the Media panel to start building your timeline.
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right rail */}
        <div className="w-[300px] flex-shrink-0">
          <PropertiesPanel />
        </div>
      </div>
    </div>
  );
}
