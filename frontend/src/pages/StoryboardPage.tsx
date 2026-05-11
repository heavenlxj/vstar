import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen, Play, Image, Video, Loader2, Check, X, 
  GripVertical, Trash2, Plus, Wand2, Camera, Sun, Move,
  ChevronRight, Sparkles,
} from 'lucide-react';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { useProjectStore } from '@/stores/projectStore';
import { useCinematicStore } from '@/stores/cinematicStore';
import { promptApi, aiDirectorApi } from '@/services/api';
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

  // Poll for async generation status
  useShotPolling(projectId);

  useEffect(() => {
    if (projectId) {
      loadShots(projectId);
    }
  }, [projectId]);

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

  return (
    <div className="min-h-screen pt-20 px-6 pb-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-blue-400" />
            <h1 className="text-2xl font-bold">Storyboard Studio</h1>
            {shots.length > 0 && (
              <span className="text-sm text-white/40 ml-2">{shots.length} shots</span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {shots.length > 0 && (
              <>
                <button
                  onClick={handleGenerateAll}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 text-green-300 hover:bg-green-500/30 transition-all text-sm"
                >
                  <Play className="w-4 h-4" />
                  Generate All
                </button>
                <button
                  onClick={() => projectId && navigate(`/project/${projectId}/editor`)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/30 transition-all text-sm"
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
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-4 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 flex items-center justify-between"
            >
              <span>{error}</span>
              <button onClick={clearError}><X className="w-4 h-4" /></button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading / Empty */}
        {(isLoading || isGenerating) && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
            <span className="ml-3 text-white/50">{isGenerating ? 'Generating storyboard...' : 'Loading shots...'}</span>
          </div>
        )}

        {!isLoading && !isGenerating && shots.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-12 text-center">
            <Sparkles className="w-12 h-12 text-purple-400 mx-auto mb-4" />
            <p className="text-white/60 text-lg mb-2">No storyboard yet</p>
            <p className="text-white/30 text-sm mb-6">Go to the Create page and describe your vision to generate a storyboard</p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium"
            >
              Create New Story
            </button>
          </div>
        )}

        {/* Shot Grid */}
        {shots.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Shot List */}
            <div className="lg:col-span-2 space-y-4">
              {shots.map((shot, i) => (
                <motion.div
                  key={shot.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => selectShot(shot.id)}
                  className={`group relative rounded-xl border transition-all cursor-pointer ${
                    selectedShotId === shot.id
                      ? 'border-blue-500/50 bg-blue-500/5'
                      : 'border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex gap-4 p-4">
                    {/* Shot Number + Grip */}
                    <div className="flex flex-col items-center gap-2 pt-1">
                      <GripVertical className="w-4 h-4 text-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-sm font-bold text-white/60">
                        {shot.shot_number}
                      </div>
                    </div>

                    {/* Thumbnail / Status */}
                    <div className="w-32 h-20 rounded-lg overflow-hidden bg-white/5 border border-white/10 flex-shrink-0 flex items-center justify-center">
                      {shot.image_url || shot.video_url ? (
                        <img
                          src={shot.image_url || shot.video_url}
                          alt={`Shot ${shot.shot_number}`}
                          className="w-full h-full object-cover"
                        />
                      ) : shot.generation_status === 'generating' ? (
                        <Loader2 className="w-6 h-6 text-blue-400 animate-spin" />
                      ) : shot.generation_status === 'completed' ? (
                        <Check className="w-6 h-6 text-green-400" />
                      ) : (
                        <Camera className="w-6 h-6 text-white/20" />
                      )}
                    </div>

                    {/* Shot Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-white/80 line-clamp-2 mb-2">{shot.description}</p>
                      <div className="flex items-center gap-3 text-xs text-white/40">
                        <span>{shot.duration}s</span>
                        {shot.camera_motion && (
                          <span className="flex items-center gap-1">
                            <Move className="w-3 h-3" />
                            {shot.camera_motion.replace(/_/g, ' ')}
                          </span>
                        )}
                        {shot.lighting && (
                          <span className="flex items-center gap-1">
                            <Sun className="w-3 h-3" />
                            {shot.lighting.replace(/_/g, ' ')}
                          </span>
                        )}
                      </div>
                      {/* Status Badge */}
                      <div className="mt-2">
                        <StatusBadge status={shot.generation_status} />
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => { e.stopPropagation(); generateShotMedia(shot.id, 'video'); }}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-blue-400"
                        title="Generate video"
                      >
                        <Video className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); generateShotMedia(shot.id, 'image'); }}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-purple-400"
                        title="Generate image"
                      >
                        <Image className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteShot(shot.id); }}
                        className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-red-400"
                        title="Delete shot"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-8 text-center">
                  <p className="text-white/30 text-sm">Select a shot to view details</p>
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
  const config: Record<string, { color: string; label: string }> = {
    pending: { color: 'text-white/40 bg-white/5', label: 'Pending' },
    generating: { color: 'text-blue-300 bg-blue-500/10', label: 'Generating...' },
    completed: { color: 'text-green-300 bg-green-500/10', label: 'Ready' },
    failed: { color: 'text-red-300 bg-red-500/10', label: 'Failed' },
  };
  const c = config[status] || config.pending;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs ${c.color}`}>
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
    <div className="rounded-xl border border-white/10 bg-white/[0.02] p-5 space-y-4">
      <h3 className="text-sm font-semibold text-white/70 uppercase tracking-wider">
        Shot #{shot.shot_number}
      </h3>

      {/* Preview */}
      {(shot.image_url || shot.video_url) && (
        <div className="rounded-lg overflow-hidden border border-white/10">
          {shot.video_url ? (
            <video src={shot.video_url} controls className="w-full" />
          ) : (
            <img src={shot.image_url} alt="" className="w-full" />
          )}
        </div>
      )}

      {/* Description */}
      <div>
        <label className="text-xs text-white/40 mb-1 block">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onBlur={() => description !== shot.description && onUpdate({ description })}
          rows={3}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white/80 resize-none focus:outline-none focus:border-blue-500/50"
        />
      </div>

      {/* Duration */}
      <div>
        <label className="text-xs text-white/40 mb-1 block">Duration (seconds)</label>
        <input
          type="number"
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          onBlur={() => parseFloat(duration) !== shot.duration && onUpdate({ duration: parseFloat(duration) })}
          min={1}
          max={30}
          step={0.5}
          className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white/80 focus:outline-none focus:border-blue-500/50"
        />
      </div>

      {/* Camera & Lighting */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-white/40 mb-1 block">Camera</label>
          <div className="text-sm text-white/60 bg-white/5 border border-white/10 rounded-lg px-3 py-2">
            {(shot.camera_motion || 'inherit').replace(/_/g, ' ')}
          </div>
        </div>
        <div>
          <label className="text-xs text-white/40 mb-1 block">Lighting</label>
          <div className="text-sm text-white/60 bg-white/5 border border-white/10 rounded-lg px-3 py-2">
            {(shot.lighting || 'inherit').replace(/_/g, ' ')}
          </div>
        </div>
      </div>

      {/* Preview Prompt */}
      <button
        onClick={onPreviewPrompt}
        className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-white/50 hover:text-white/80 hover:bg-white/10 transition-all"
      >
        <Wand2 className="w-3.5 h-3.5" />
        Preview Compiled Prompt
      </button>

      {previewPrompt && (
        <div className="bg-black/30 border border-white/10 rounded-lg p-3">
          <p className="text-xs text-white/30 mb-1">Compiled prompt:</p>
          <p className="text-xs text-white/60 leading-relaxed">{previewPrompt}</p>
        </div>
      )}

      {/* Generation Status */}
      <div className="pt-2 border-t border-white/5">
        <div className="flex items-center justify-between">
          <span className="text-xs text-white/30">Status</span>
          <StatusBadge status={shot.generation_status} />
        </div>
        {shot.generation_model && (
          <div className="flex items-center justify-between mt-1">
            <span className="text-xs text-white/30">Model</span>
            <span className="text-xs text-white/50">{shot.generation_model}</span>
          </div>
        )}
      </div>
    </div>
  );
}
