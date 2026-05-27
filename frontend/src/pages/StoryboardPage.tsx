import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen, Play, Image, Video, Loader2, Check, X,
  GripVertical, Trash2, Wand2, Camera, Sun, Move,
  ChevronRight, Sparkles, ArrowRight,
} from 'lucide-react';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { useProjectStore } from '@/stores/projectStore';
import { useCinematicStore } from '@/stores/cinematicStore';
import { promptApi, vimaxApi } from '@/services/api';
import { useShotPolling } from '@/hooks/useShotPolling';

export default function StoryboardPage() {
  const { id: projectId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    shots, selectedShotId, isGenerating, isLoading, error,
    loadShots, generateStoryboard, generateShotMedia, batchGenerate,
    updateShot, deleteShot, selectShot, clearError,
  } = useStoryboardStore();
  const { prompt } = useProjectStore();
  const cinematic = useCinematicStore();
  const [previewPrompt, setPreviewPrompt] = useState<string | null>(null);

  // ViMax pipeline state
  const [pipelineId, setPipelineId] = useState<string | null>(null);
  const [pipelineStage, setPipelineStage] = useState<string | null>(null);
  const [pipelineProgress, setPipelineProgress] = useState<Record<string, any>>({});

  useShotPolling(projectId);

  useEffect(() => {
    if (projectId) loadShots(projectId);
  }, [projectId]);

  // Poll ViMax pipeline status
  useEffect(() => {
    if (!pipelineId) return;
    const interval = setInterval(async () => {
      try {
        const status = await vimaxApi.getStatus(pipelineId);
        setPipelineStage(status.current_stage);
        setPipelineProgress(status.stage_progress || {});
        if (status.status === 'completed' || status.status === 'failed') {
          clearInterval(interval);
          if (status.status === 'completed' && projectId) {
            loadShots(projectId);
          }
        }
      } catch { /* pipeline may not be ready yet */ }
    }, 2000);
    return () => clearInterval(interval);
  }, [pipelineId, projectId]);

  const handleGenerateAll = () => {
    const pendingShots = shots.filter((s) => s.generation_status === 'pending');
    if (pendingShots.length > 0) {
      batchGenerate(pendingShots.map((s) => s.id));
    }
  };

  const handlePreviewPrompt = async (shotId: string) => {
    const shot = shots.find((s) => s.id === shotId);
    if (!shot) return;
    try {
      const result = await promptApi.compile({
        description: shot.description,
        cinematic: {
          genre: cinematic.genre,
          color_palette: cinematic.style.colorPalette,
          lighting: shot.lighting || cinematic.style.lighting,
          camera_motion: shot.camera_motion || cinematic.style.cameraMoveset,
          camera_body: cinematic.camera.camera,
          lens: cinematic.camera.lens,
          focal_length: cinematic.camera.focalLength,
          aperture: cinematic.camera.aperture,
        },
      });
      setPreviewPrompt(result.compiled_prompt);
    } catch {
      setPreviewPrompt(null);
    }
  };

  const selectedShot = shots.find((s) => s.id === selectedShotId);

  // Count statuses
  const completedShots = shots.filter(s => s.generation_status === 'completed').length;
  const generatingShots = shots.filter(s => s.generation_status === 'generating').length;

  return (
    <div className="min-h-screen pt-24 px-6 pb-24">
      <div className="max-w-7xl mx-auto">
        {/* Flow Indicator */}
        <div className="flex items-center gap-2 mb-6">
          <div className="flow-pill">
            <span className="flow-pill-num">✓</span> Create
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-[var(--text-tertiary)]" />
          <div className="flow-pill" data-active="true">
            <span className="flow-pill-num">2</span> Storyboard
          </div>
          <ArrowRight className="w-3.5 h-3.5 text-[var(--text-tertiary)]" />
          <div className="flow-pill">
            <span className="flow-pill-num">3</span> Edit & Export
          </div>
        </div>

        {/* ViMax Pipeline Status */}
        {pipelineId && pipelineStage && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 px-5 py-3 rounded-xl bg-[var(--accent-muted)] border border-[var(--border-active)] flex items-center gap-4"
          >
            <Loader2 className="w-4 h-4 text-[var(--accent)] animate-spin shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium text-[var(--accent-hover)]">
                ViMax Pipeline: {pipelineStage.replace(/_/g, ' ')}
              </p>
              <div className="flex gap-4 mt-1 text-[11px] text-[var(--text-tertiary)]">
                {pipelineProgress.story && <span>✓ Story developed</span>}
                {pipelineProgress.characters > 0 && <span>✓ {pipelineProgress.characters} characters extracted</span>}
                {pipelineProgress.scenes > 0 && <span>✓ {pipelineProgress.scenes} scenes scripted</span>}
                {pipelineProgress.shots > 0 && <span>✓ {pipelineProgress.shots} shots designed</span>}
              </div>
            </div>
          </motion.div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-[var(--accent)]" />
            <h1 className="text-[26px] font-semibold tracking-[-0.5px]">Storyboard</h1>
            {shots.length > 0 && (
              <span className="px-2.5 py-1 rounded-full text-[12px] font-medium bg-[var(--accent-muted)] text-[var(--accent-hover)] border border-[var(--border-active)]">
                {shots.length} shots · {completedShots}/{shots.length} ready
              </span>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            {shots.length > 0 && (
              <>
                <button
                  onClick={handleGenerateAll}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-visible)] transition-all text-[13px] font-medium cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  Generate All
                </button>
                <button
                  onClick={() => projectId && navigate(`/project/${projectId}/editor`)}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-[13px] font-semibold transition-all shadow-[0_0_20px_rgba(99,102,241,0.25)] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                  To Editor
                </button>
              </>
            )}
          </div>
        </div>

        {/* Error Banner */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-4 px-4 py-3 rounded-xl bg-[var(--error-muted)] border border-red-500/20 text-red-300 flex items-center justify-between text-[13px]"
            >
              <span>{error}</span>
              <button onClick={clearError} className="cursor-pointer"><X className="w-4 h-4" /></button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading */}
        {(isLoading || isGenerating) && (
          <div className="flex items-center justify-center py-20 gap-3">
            <Loader2 className="w-5 h-5 text-[var(--accent)] animate-spin" />
            <span className="text-[var(--text-tertiary)] text-[14px]">{isGenerating ? 'AI is designing your storyboard...' : 'Loading shots...'}</span>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !isGenerating && shots.length === 0 && (
          <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--color-surface)] p-16 text-center">
            <div className="w-16 h-16 rounded-full bg-[var(--accent-muted)] border border-[var(--border-active)] flex items-center justify-center mx-auto mb-5">
              <Sparkles className="w-7 h-7 text-[var(--accent)] opacity-50" />
            </div>
            <h3 className="text-[17px] font-semibold text-[var(--text-primary)] mb-2">No storyboard yet</h3>
            <p className="text-[var(--text-tertiary)] text-[14px] mb-6">Go to the Create page and describe your vision to auto-generate a storyboard</p>
            <button
              onClick={() => navigate('/')}
              className="px-5 py-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-[14px] font-semibold transition-all cursor-pointer"
            >
              Create New Story
            </button>
          </div>
        )}

        {/* Shot Grid — cinematic cards */}
        {shots.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 auto-rows-min">
              {shots.map((shot, i) => (
                <motion.div
                  key={shot.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  onClick={() => selectShot(shot.id)}
                  data-selected={selectedShotId === shot.id}
                  className="shot-card group"
                >
                  {/* Thumbnail */}
                  <div className="shot-thumb">
                    {shot.image_url || shot.video_url ? (
                      <img src={shot.image_url || shot.video_url} alt="" className="w-full h-full object-cover" />
                    ) : shot.generation_status === 'generating' ? (
                      <Loader2 className="w-6 h-6 text-[var(--accent)] status-pulsing" />
                    ) : shot.generation_status === 'completed' ? (
                      <Check className="w-6 h-6 text-[var(--success)]" />
                    ) : (
                      <div className="w-14 h-14 rounded-full border border-dashed border-[var(--border-visible)] flex items-center justify-center opacity-20">
                        <Camera className="w-6 h-6" />
                      </div>
                    )}
                    {/* Shot number overlay */}
                    <div className="absolute top-3 left-3 px-2 py-1 rounded-md bg-black/60 backdrop-blur-md border border-white/[0.08] text-[11px] font-semibold tracking-[0.3px] text-[var(--text-primary)]">
                      Shot {shot.shot_number.toString().padStart(2, '0')}
                    </div>
                    {/* Status dot */}
                    <div
                      className={`absolute top-3 right-3 w-2 h-2 rounded-full ${
                        shot.generation_status === 'completed' ? 'bg-[var(--success)]' :
                        shot.generation_status === 'generating' ? 'bg-[var(--accent)] status-pulsing' :
                        'bg-[var(--text-tertiary)]'
                      }`}
                    />
                  </div>

                  {/* Body */}
                  <div className="p-4">
                    <p className="text-[13px] text-[var(--text-secondary)] leading-relaxed line-clamp-2 mb-3">
                      {shot.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {shot.camera_motion && (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.02] border border-[var(--border-default)] text-[11px] text-[var(--text-tertiary)] font-medium">
                          <Move className="w-2.5 h-2.5 opacity-30" />
                          {shot.camera_motion.replace(/_/g, ' ')}
                        </span>
                      )}
                      {shot.lighting && (
                        <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/[0.02] border border-[var(--border-default)] text-[11px] text-[var(--text-tertiary)] font-medium">
                          <Sun className="w-2.5 h-2.5 opacity-30" />
                          {shot.lighting.replace(/_/g, ' ')}
                        </span>
                      )}
                      <span className="px-2 py-0.5 rounded-full bg-white/[0.02] border border-[var(--border-default)] text-[11px] text-[var(--text-tertiary)] font-medium">
                        {shot.duration}s
                      </span>
                    </div>
                  </div>

                  {/* Hover actions */}
                  <div className="absolute bottom-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => { e.stopPropagation(); generateShotMedia(shot.id, 'video'); }}
                      className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-[var(--accent)] cursor-pointer"
                    >
                      <Video className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); generateShotMedia(shot.id, 'image'); }}
                      className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-purple-400 cursor-pointer"
                    >
                      <Image className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); deleteShot(shot.id); }}
                      className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Detail Panel */}
            <div className="space-y-4">
              {selectedShot ? (
                <ShotDetailPanel
                  shot={selectedShot}
                  onUpdate={(data) => updateShot(selectedShot.id, data)}
                  onPreviewPrompt={() => handlePreviewPrompt(selectedShot.id)}
                  previewPrompt={previewPrompt}
                />
              ) : (
                <div className="rounded-xl border border-[var(--border-default)] bg-[var(--color-surface)] p-8 text-center">
                  <p className="text-[var(--text-tertiary)] text-[13px]">Select a shot to view details</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const config: Record<string, { color: string; bg: string; label: string }> = {
    pending: { color: 'text-[var(--text-tertiary)]', bg: 'bg-white/[0.03]', label: 'Pending' },
    generating: { color: 'text-[var(--accent-hover)]', bg: 'bg-[var(--accent-muted)]', label: 'Generating...' },
    completed: { color: 'text-[var(--success)]', bg: 'bg-[var(--success-muted)]', label: 'Ready' },
    failed: { color: 'text-red-300', bg: 'bg-[var(--error-muted)]', label: 'Failed' },
  };
  const c = config[status] || config.pending;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium ${c.color} ${c.bg}`}>
      {c.label}
    </span>
  );
}

function ShotDetailPanel({
  shot,
  onUpdate,
  onPreviewPrompt,
  previewPrompt,
}: {
  shot: any;
  onUpdate: (data: any) => void;
  onPreviewPrompt: () => void;
  previewPrompt: string | null;
}) {
  const [description, setDescription] = useState(shot.description);
  const [duration, setDuration] = useState(String(shot.duration));

  useEffect(() => {
    setDescription(shot.description);
    setDuration(String(shot.duration));
  }, [shot.id]);

  return (
    <div className="rounded-xl border border-[var(--border-default)] bg-[var(--color-surface)] p-5 space-y-4 sticky top-28">
      <h3 className="text-[12px] font-semibold text-[var(--text-tertiary)] uppercase tracking-[0.5px]">
        Shot #{shot.shot_number.toString().padStart(2, '0')}
      </h3>

      {/* Preview */}
      {(shot.image_url || shot.video_url) && (
        <div className="rounded-lg overflow-hidden border border-[var(--border-default)]">
          {shot.video_url ? (
            <video src={shot.video_url} controls className="w-full" />
          ) : (
            <img src={shot.image_url} alt="" className="w-full" />
          )}
        </div>
      )}

      {/* Description */}
      <div>
        <label className="text-[11px] text-[var(--text-tertiary)] mb-1 block uppercase tracking-[0.3px]">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onBlur={() => description !== shot.description && onUpdate({ description })}
          rows={3}
          className="w-full bg-[var(--color-base)] border border-[var(--border-default)] rounded-lg px-3 py-2 text-[13px] text-[var(--text-primary)] resize-none focus:outline-none focus:border-[var(--border-active)] placeholder:text-[var(--text-disabled)]"
        />
      </div>

      {/* Duration */}
      <div>
        <label className="text-[11px] text-[var(--text-tertiary)] mb-1 block uppercase tracking-[0.3px]">Duration</label>
        <input
          type="number"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          onBlur={() => parseFloat(duration) !== shot.duration && onUpdate({ duration: parseFloat(duration) })}
          min={1} max={30} step={0.5}
          className="w-full bg-[var(--color-base)] border border-[var(--border-default)] rounded-lg px-3 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-active)]"
        />
      </div>

      {/* Meta */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-[11px] text-[var(--text-tertiary)] mb-1 block uppercase tracking-[0.3px]">Camera</label>
          <div className="text-[13px] text-[var(--text-secondary)] bg-[var(--color-base)] border border-[var(--border-default)] rounded-lg px-3 py-2">
            {(shot.camera_motion || 'inherit').replace(/_/g, ' ')}
          </div>
        </div>
        <div>
          <label className="text-[11px] text-[var(--text-tertiary)] mb-1 block uppercase tracking-[0.3px]">Lighting</label>
          <div className="text-[13px] text-[var(--text-secondary)] bg-[var(--color-base)] border border-[var(--border-default)] rounded-lg px-3 py-2">
            {(shot.lighting || 'inherit').replace(/_/g, ' ')}
          </div>
        </div>
      </div>

      {/* Preview Prompt */}
      <button
        onClick={onPreviewPrompt}
        className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-white/[0.03] border border-[var(--border-default)] text-[13px] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-white/[0.06] transition-all cursor-pointer"
      >
        <Wand2 className="w-3.5 h-3.5" />
        Preview Compiled Prompt
      </button>

      {previewPrompt && (
        <div className="bg-[var(--color-base)] border border-[var(--border-default)] rounded-lg p-3">
          <p className="text-[10px] text-[var(--text-tertiary)] uppercase tracking-[0.3px] mb-1">Compiled prompt</p>
          <p className="text-[12px] text-[var(--text-secondary)] leading-relaxed">{previewPrompt}</p>
        </div>
      )}

      {/* Status */}
      <div className="pt-3 border-t border-[var(--border-subtle)]">
        <div className="flex items-center justify-between">
          <span className="text-[11px] text-[var(--text-tertiary)] uppercase tracking-[0.3px]">Status</span>
          <StatusBadge status={shot.generation_status} />
        </div>
      </div>
    </div>
  );
}
