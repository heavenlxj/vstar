import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronRight,
  ChevronLeft,
  Play,
  X,
  PanelLeftClose,
  PanelRightClose,
  Users,
  Wand2,
} from 'lucide-react';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { useCharacterStore } from '@/stores/characterStore';
import { useCinematicStore } from '@/stores/cinematicStore';
import { useShotPolling } from '@/hooks/useShotPolling';
import { promptApi } from '@/services/api';
import {
  AIDirectorPanel,
  ShotGrid,
  CinematicPanel,
  TimelinePreview,
} from '@/components/storyboard';
import { CastDrawer } from '@/components/cast';
import { cn } from '@/lib/utils';
import { toast } from '@/design/atoms';

/**
 * Storyboard Studio — three-column AI Director cockpit.
 *
 *   ┌────────────┬───────────────────────────────────────────┬───────────┐
 *   │ AIDirector │ ShotGrid (responsive 1-4 cols)            │ Cinematic │
 *   │ (260-300)  │                                           │ (300-340) │
 *   ├────────────┴───────────────────────────────────────────┴───────────┤
 *   │ TimelinePreview                                                    │
 *   └────────────────────────────────────────────────────────────────────┘
 *
 * Each rail can be individually collapsed; the layout stretches the grid
 * accordingly. State for selection / batch generation lives in the store, so
 * page-level state stays purely UI (rail visibility + the prompt-preview dialog).
 */
export default function StoryboardPage() {
  const { id: projectId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    shots,
    isGenerating,
    error,
    loadShots,
    batchGenerate,
    clearError,
  } = useStoryboardStore();
  const cinematic = useCinematicStore();
  const loadCharacters = useCharacterStore((s) => s.load);

  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [castOpen, setCastOpen] = useState(false);
  const [previewState, setPreviewState] = useState<
    { shotId: string; prompt: string | null; loading: boolean } | null
  >(null);

  useShotPolling(projectId);

  /** Storyboard 必须挂在具体项目下；裸 `/storyboard` 没有 projectId，无法拉片或调用生成 API。 */
  useEffect(() => {
    if (!projectId) {
      toast.info('请先选择项目', '从「项目」打开一条片子，或回到首页点击「生成故事板」以创建项目。');
      navigate('/projects', { replace: true });
    }
  }, [projectId, navigate]);

  useEffect(() => {
    if (!projectId) return;
    void loadShots(projectId);
    void loadCharacters(projectId);
  }, [projectId, loadShots, loadCharacters]);

  // ─── Bulk actions wired to the toolbar ──────────────────────────────
  const pendingShots = shots.filter((s) => s.generation_status === 'pending');

  const handleGenerateAll = () => {
    if (pendingShots.length === 0) {
      toast.info('Nothing to queue', 'Every shot is either ready or already in flight.');
      return;
    }
    void batchGenerate(pendingShots.map((s) => s.id));
    toast.info(`Queued ${pendingShots.length} shots`, 'You can keep editing while they render.');
  };

  // ─── Compiled-prompt preview ─────────────────────────────────────────
  const handlePreview = async (shotId: string) => {
    const shot = shots.find((s) => s.id === shotId);
    if (!shot) return;
    setPreviewState({ shotId, prompt: null, loading: true });
    try {
      const res = await promptApi.compile({
        description: shot.description,
        cinematic: {
          genre: cinematic.genre,
          color_palette: shot.color_palette || cinematic.style.colorPalette,
          lighting: shot.lighting || cinematic.style.lighting,
          camera_motion: shot.camera_motion || cinematic.style.cameraMoveset,
          camera_body: shot.camera_body || cinematic.camera.camera,
          lens: shot.lens || cinematic.camera.lens,
          focal_length: shot.focal_length ?? cinematic.camera.focalLength,
          aperture: shot.aperture ?? cinematic.camera.aperture,
        },
      });
      setPreviewState({ shotId, prompt: res.compiled_prompt, loading: false });
    } catch {
      setPreviewState({ shotId, prompt: null, loading: false });
      toast.danger('Preview failed', 'Could not compile the prompt for that shot.');
    }
  };

  if (!projectId) {
    return (
      <div className="fixed inset-0 top-[72px] flex flex-col items-center justify-center gap-2 bg-[var(--vs-bg)] text-sm text-white/45">
        正在跳转到项目列表…
      </div>
    );
  }

  return (
    <div className="fixed inset-0 top-[72px] flex flex-col bg-[var(--vs-bg)]">
      {/* ── Top toolbar ─────────────────────────────────────────────── */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--vs-border)] bg-[var(--vs-surface)]/60 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-white/55 hover:bg-white/[0.06] hover:text-white"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Create
          </button>
          <span className="text-white/20">/</span>
          <h1 className="text-sm font-semibold text-white/90">Storyboard Studio</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setLeftOpen((v) => !v)}
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-md transition-colors',
              leftOpen
                ? 'bg-white/[0.06] text-white'
                : 'text-white/40 hover:bg-white/[0.06] hover:text-white',
            )}
            aria-pressed={leftOpen}
            aria-label="Toggle director panel"
            title="Toggle director panel"
          >
            <PanelLeftClose className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setRightOpen((v) => !v)}
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-md transition-colors',
              rightOpen
                ? 'bg-white/[0.06] text-white'
                : 'text-white/40 hover:bg-white/[0.06] hover:text-white',
            )}
            aria-pressed={rightOpen}
            aria-label="Toggle cinematic panel"
            title="Toggle cinematic panel"
          >
            <PanelRightClose className="h-3.5 w-3.5" />
          </button>

          <div className="mx-2 h-5 w-px bg-white/10" aria-hidden />

          <button
            onClick={() => setCastOpen(true)}
            className={cn(
              'flex items-center gap-1.5 rounded-md border border-[var(--vs-accent-violet)]/30 bg-[var(--vs-accent-violet)]/8',
              'px-3 py-1.5 text-xs text-[var(--vs-accent-violet)] transition-colors hover:bg-[var(--vs-accent-violet)]/15',
            )}
            aria-haspopup="dialog"
            aria-expanded={castOpen}
          >
            <Users className="h-3.5 w-3.5" />
            Cast
          </button>

          <button
            onClick={handleGenerateAll}
            disabled={isGenerating || pendingShots.length === 0}
            className={cn(
              'flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs transition-all',
              pendingShots.length > 0
                ? 'border-[var(--vs-success)]/30 bg-[var(--vs-success)]/10 text-[var(--vs-success)] hover:bg-[var(--vs-success)]/15'
                : 'cursor-not-allowed border-white/10 bg-white/[0.02] text-white/30',
            )}
          >
            <Play className="h-3.5 w-3.5" />
            Generate all
            {pendingShots.length > 0 && (
              <span className="ml-1 rounded bg-black/30 px-1.5 py-0.5 text-[10px]">
                {pendingShots.length}
              </span>
            )}
          </button>

          <button
            onClick={() => projectId && navigate(`/project/${projectId}/editor`)}
            disabled={!projectId || shots.length === 0}
            className={cn(
              'flex items-center gap-1.5 rounded-md border border-[var(--vs-accent-cyan)]/30 bg-[var(--vs-accent-cyan)]/10 px-3 py-1.5 text-xs text-[var(--vs-accent-cyan)] transition-colors hover:bg-[var(--vs-accent-cyan)]/15',
              (!projectId || shots.length === 0) && 'cursor-not-allowed opacity-40',
            )}
          >
            To editor
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* ── Error banner ────────────────────────────────────────────── */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center justify-between gap-3 border-b border-[var(--vs-danger)]/30 bg-[var(--vs-danger)]/10 px-4 py-2 text-xs text-[var(--vs-danger)]"
          >
            <span>{error}</span>
            <button
              onClick={clearError}
              className="rounded p-1 hover:bg-white/[0.06]"
              aria-label="Dismiss error"
            >
              <X className="h-3 w-3" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Cockpit columns ─────────────────────────────────────────── */}
      <div className="flex min-h-0 flex-1 gap-3 p-3">
        <AnimatePresence initial={false}>
          {leftOpen && (
            <motion.div
              key="left"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex-shrink-0 overflow-hidden"
            >
              <div className="h-full w-[280px]">
                <AIDirectorPanel projectId={projectId} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <main
          className={cn(
            'flex-1 overflow-hidden rounded-[var(--vs-radius-md)]',
            'border border-[var(--vs-border)] bg-white/[0.015]',
          )}
        >
          <ShotGrid
            onPreview={handlePreview}
            onCreateNew={() => navigate('/')}
            onAssignCast={() => setCastOpen(true)}
          />
        </main>

        <AnimatePresence initial={false}>
          {rightOpen && (
            <motion.div
              key="right"
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex-shrink-0 overflow-hidden"
            >
              <div className="h-full w-[320px]">
                <CinematicPanel />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Bottom timeline ─────────────────────────────────────────── */}
      <TimelinePreview />

      {/* ── Cast drawer ────────────────────────────────────────────── */}
      <CastDrawer open={castOpen} onClose={() => setCastOpen(false)} projectId={projectId} />

      {/* ── Compiled-prompt preview dialog ─────────────────────────── */}
      <AnimatePresence>
        {previewState && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-6"
            onClick={() => setPreviewState(null)}
          >
            <motion.div
              initial={{ scale: 0.96, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-2xl border border-[var(--vs-border)] bg-[var(--vs-surface)] shadow-[var(--vs-shadow-s4)]"
            >
              <header className="flex items-center justify-between border-b border-[var(--vs-border)] px-5 py-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-white/90">
                  <Wand2 className="h-4 w-4 text-[var(--vs-accent-violet)]" />
                  Compiled prompt · Shot #{shots.find((s) => s.id === previewState.shotId)?.shot_number}
                </div>
                <button
                  onClick={() => setPreviewState(null)}
                  className="rounded-md p-1.5 text-white/50 hover:bg-white/[0.06] hover:text-white"
                  aria-label="Close prompt preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </header>
              <div className="max-h-[60vh] overflow-y-auto px-5 py-4">
                {previewState.loading ? (
                  <div className="flex items-center justify-center gap-2 py-10 text-sm text-white/45">
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[var(--vs-accent)] border-t-transparent" />
                    Compiling…
                  </div>
                ) : previewState.prompt ? (
                  <pre className="whitespace-pre-wrap rounded-lg bg-black/40 p-4 text-xs leading-relaxed text-white/75 ring-1 ring-inset ring-white/10">
                    {previewState.prompt}
                  </pre>
                ) : (
                  <p className="py-6 text-center text-sm text-white/40">
                    No prompt available.
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
