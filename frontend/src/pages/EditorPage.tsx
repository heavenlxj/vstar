import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  Film, Play, Pause, SkipBack, SkipForward, Download, 
  Music, Type, Volume2, Layers, Loader2, Check,
} from 'lucide-react';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { timelineApi, audioApi } from '@/services/api';

interface TimelineTrack {
  id: string;
  label: string;
  icon: React.ElementType;
  color: string;
  clips: any[];
}

export default function EditorPage() {
  const { id: projectId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { shots, loadShots } = useStoryboardStore();
  const [timeline, setTimeline] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isGenMusic, setIsGenMusic] = useState(false);
  const [isGenSubs, setIsGenSubs] = useState(false);

  useEffect(() => {
    if (projectId) {
      loadData();
    }
  }, [projectId]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      if (projectId) {
        await loadShots(projectId);
        const tl = await timelineApi.get(projectId);
        setTimeline(tl);
      }
    } catch (e) {
      console.error('Failed to load timeline:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async () => {
    if (!projectId) return;
    setIsExporting(true);
    try {
      await timelineApi.export(projectId);
    } catch (e) {
      console.error('Export failed:', e);
    } finally {
      setIsExporting(false);
    }
  };

  const handleGenerateMusic = async () => {
    if (!projectId) return;
    setIsGenMusic(true);
    try {
      await audioApi.generateMusic({ project_id: projectId, style: 'cinematic_epic', duration: totalDuration || 30 });
      await loadData();
    } catch (e) {
      console.error('Music generation failed:', e);
    } finally {
      setIsGenMusic(false);
    }
  };

  const handleGenerateSubtitles = async () => {
    if (!projectId) return;
    setIsGenSubs(true);
    try {
      await audioApi.generateSubtitles(projectId);
      await loadData();
    } catch (e) {
      console.error('Subtitle generation failed:', e);
    } finally {
      setIsGenSubs(false);
    }
  };

  const totalDuration = shots.reduce((sum, s) => sum + (s.duration || 5), 0);

  const tracks: TimelineTrack[] = [
    { id: 'video', label: 'Video', icon: Film, color: 'bg-blue-500', clips: shots.filter(s => s.video_url || s.image_url) },
    { id: 'music', label: 'Music', icon: Music, color: 'bg-purple-500', clips: timeline?.music_track || [] },
    { id: 'voice', label: 'Voice', icon: Volume2, color: 'bg-green-500', clips: timeline?.voice_track || [] },
    { id: 'subtitle', label: 'Subtitles', icon: Type, color: 'bg-orange-500', clips: timeline?.subtitle_track || [] },
    { id: 'sfx', label: 'SFX', icon: Volume2, color: 'bg-pink-500', clips: timeline?.sfx_track || [] },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 px-6 pb-6 flex flex-col">
      <div className="max-w-full mx-auto w-full flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Film className="w-6 h-6 text-cyan-400" />
            <h1 className="text-2xl font-bold">Timeline Editor</h1>
            <span className="text-sm text-white/40">{totalDuration.toFixed(1)}s total</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleGenerateMusic}
              disabled={isGenMusic || !projectId}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-300 hover:bg-purple-500/20 disabled:opacity-30 transition-all text-xs"
            >
              {isGenMusic ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Music className="w-3.5 h-3.5" />}
              Add Music
            </button>
            <button
              onClick={handleGenerateSubtitles}
              disabled={isGenSubs || shots.length === 0}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-300 hover:bg-orange-500/20 disabled:opacity-30 transition-all text-xs"
            >
              {isGenSubs ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Type className="w-3.5 h-3.5" />}
              Auto Subs
            </button>
            <div className="w-px h-6 bg-white/10 mx-1" />
            <button
              onClick={handleExport}
              disabled={isExporting || shots.length === 0}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/30 disabled:opacity-30 transition-all text-sm"
            >
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Export Video
            </button>
          </div>
        </div>

        {/* Preview Area */}
        <div className="rounded-xl border border-white/10 bg-black/30 mb-4 overflow-hidden">
          <div className="aspect-video max-h-[300px] flex items-center justify-center bg-black/50 relative">
            {shots.length > 0 && (shots[0].video_url || shots[0].image_url) ? (
              <img
                src={shots[0].image_url || shots[0].video_url}
                alt="Preview"
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              <div className="text-center">
                <Film className="w-16 h-16 text-white/10 mx-auto mb-3" />
                <p className="text-white/30 text-sm">Generate shots to preview timeline</p>
              </div>
            )}
          </div>
        </div>

        {/* Transport Controls */}
        <div className="flex items-center justify-center gap-4 mb-4">
          <button className="p-2 rounded-lg hover:bg-white/10 text-white/50 hover:text-white/80 transition-all">
            <SkipBack className="w-5 h-5" />
          </button>
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all"
          >
            {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
          </button>
          <button className="p-2 rounded-lg hover:bg-white/10 text-white/50 hover:text-white/80 transition-all">
            <SkipForward className="w-5 h-5" />
          </button>
          <span className="text-sm text-white/40 font-mono ml-4">
            {currentTime.toFixed(1)}s / {totalDuration.toFixed(1)}s
          </span>
        </div>

        {/* Timeline Tracks */}
        <div className="flex-1 rounded-xl border border-white/10 bg-white/[0.02] overflow-hidden">
          {/* Time ruler */}
          <div className="h-8 border-b border-white/5 flex items-center px-28">
            <div className="flex-1 relative h-full">
              {Array.from({ length: Math.ceil(totalDuration / 5) + 1 }).map((_, i) => (
                <div
                  key={i}
                  className="absolute top-0 bottom-0 flex flex-col items-center justify-end pb-1"
                  style={{ left: `${(i * 5 / totalDuration) * 100}%` }}
                >
                  <div className="w-px h-3 bg-white/20" />
                  <span className="text-[10px] text-white/30">{i * 5}s</span>
                </div>
              ))}
            </div>
          </div>

          {/* Track rows */}
          {tracks.map((track) => (
            <div key={track.id} className="flex items-center h-14 border-b border-white/5 last:border-b-0">
              {/* Track label */}
              <div className="w-28 flex-shrink-0 flex items-center gap-2 px-4">
                <track.icon className="w-4 h-4 text-white/40" />
                <span className="text-xs text-white/50">{track.label}</span>
              </div>
              {/* Track content */}
              <div className="flex-1 h-full relative px-2 py-2">
                {track.id === 'video' && shots.length > 0 && (
                  <div className="flex gap-1 h-full">
                    {shots.map((shot, i) => {
                      const widthPercent = ((shot.duration || 5) / totalDuration) * 100;
                      return (
                        <motion.div
                          key={shot.id}
                          initial={{ opacity: 0, scaleX: 0 }}
                          animate={{ opacity: 1, scaleX: 1 }}
                          transition={{ delay: i * 0.05 }}
                          style={{ width: `${widthPercent}%` }}
                          className={`h-full rounded-md ${
                            shot.video_url || shot.image_url
                              ? 'bg-blue-500/30 border border-blue-500/40'
                              : 'bg-white/5 border border-white/10'
                          } flex items-center justify-center overflow-hidden`}
                        >
                          <span className="text-[10px] text-white/50 truncate px-1">
                            #{shot.shot_number}
                          </span>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
                {track.id !== 'video' && track.clips.length > 0 && (
                  <div className="flex gap-1 h-full">
                    {track.clips.map((clip: any, ci: number) => (
                      <motion.div
                        key={ci}
                        initial={{ opacity: 0, scaleX: 0 }}
                        animate={{ opacity: 1, scaleX: 1 }}
                        className={`h-full rounded-md ${track.color}/30 border border-white/10 flex items-center justify-center flex-1 overflow-hidden`}
                      >
                        <span className="text-[10px] text-white/40 truncate px-1">
                          {clip.text || clip.style || clip.voice || track.label}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                )}
                {track.id !== 'video' && track.clips.length === 0 && (
                  <div className="h-full flex items-center justify-center">
                    <span className="text-[10px] text-white/20">
                      {track.id === 'music' ? 'Click "Add Music" to generate' :
                       track.id === 'subtitle' ? 'Click "Auto Subs" to generate' :
                       `Drop ${track.label.toLowerCase()} here`}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
