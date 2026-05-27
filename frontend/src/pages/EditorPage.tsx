import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { Film, Play, Pause, SkipBack, SkipForward, Download, Music, Type, Volume2, Loader2, ArrowLeft } from 'lucide-react';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { timelineApi, audioApi } from '@/services/api';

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

  useEffect(() => { if (projectId) loadData(); }, [projectId]);

  const loadData = async () => {
    setIsLoading(true);
    try { if (projectId) { await loadShots(projectId); const tl = await timelineApi.get(projectId); setTimeline(tl); } }
    catch (e) { console.error(e); }
    finally { setIsLoading(false); }
  };

  const handleExport = async () => { if (!projectId) return; setIsExporting(true); try { await timelineApi.export(projectId); } catch (e) { console.error(e); } finally { setIsExporting(false); } };
  const handleGenerateMusic = async () => { if (!projectId) return; setIsGenMusic(true); try { await audioApi.generateMusic({ project_id: projectId, style: 'cinematic_epic', duration: totalDuration || 30 }); await loadData(); } catch (e) { console.error(e); } finally { setIsGenMusic(false); } };
  const handleGenerateSubtitles = async () => { if (!projectId) return; setIsGenSubs(true); try { await audioApi.generateSubtitles(projectId); await loadData(); } catch (e) { console.error(e); } finally { setIsGenSubs(false); } };

  const totalDuration = shots.reduce((sum, s) => sum + (s.duration || 5), 0);
  const tracks = [
    { id: 'video', label: 'Video', icon: Film, color: 'bg-[var(--accent)]', clips: shots.filter(s => s.video_url || s.image_url) },
    { id: 'music', label: 'Music', icon: Music, color: 'bg-purple-500', clips: timeline?.music_track || [] },
    { id: 'voice', label: 'Voice', icon: Volume2, color: 'bg-green-500', clips: timeline?.voice_track || [] },
    { id: 'subtitle', label: 'Subtitles', icon: Type, color: 'bg-orange-500', clips: timeline?.subtitle_track || [] },
    { id: 'sfx', label: 'SFX', icon: Volume2, color: 'bg-pink-500', clips: timeline?.sfx_track || [] },
  ];

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-5 h-5 text-[var(--accent)] animate-spin" /></div>;

  return (
    <div className="min-h-screen pt-24 px-6 pb-6 flex flex-col">
      <div className="max-w-full mx-auto w-full flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <button onClick={() => projectId && navigate(`/project/${projectId}/storyboard`)} className="p-2 rounded-lg hover:bg-white/[0.05] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer">
              <ArrowLeft className="w-4 h-4" />
            </button>
            <Film className="w-5 h-5 text-[var(--accent)]" />
            <h1 className="text-[26px] font-semibold tracking-[-0.5px]">Timeline Editor</h1>
            <span className="text-[13px] text-[var(--text-tertiary)]">{totalDuration.toFixed(1)}s total</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleGenerateMusic} disabled={isGenMusic}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30 transition-all text-[12px] font-medium cursor-pointer">
              {isGenMusic ? <Loader2 className="w-3 h-3 animate-spin" /> : <Music className="w-3 h-3" />} Add Music
            </button>
            <button onClick={handleGenerateSubtitles} disabled={isGenSubs}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.03] border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30 transition-all text-[12px] font-medium cursor-pointer">
              {isGenSubs ? <Loader2 className="w-3 h-3 animate-spin" /> : <Type className="w-3 h-3" />} Auto Subs
            </button>
            <div className="w-px h-5 bg-[var(--border-default)] mx-1" />
            <button onClick={handleExport} disabled={isExporting}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-[13px] font-semibold disabled:opacity-30 transition-all shadow-[0_0_20px_rgba(99,102,241,0.25)] cursor-pointer">
              {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Export Video
            </button>
          </div>
        </div>

        {/* Preview */}
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--color-surface)] mb-4 overflow-hidden">
          <div className="aspect-video max-h-[300px] flex items-center justify-center bg-[var(--color-void)] relative">
            {shots.length > 0 && (shots[0].video_url || shots[0].image_url) ? (
              <img src={shots[0].image_url || shots[0].video_url} alt="" className="max-h-full max-w-full object-contain" />
            ) : (
              <div className="text-center"><Film className="w-12 h-12 text-[var(--text-tertiary)] opacity-20 mx-auto mb-3" /><p className="text-[var(--text-tertiary)] text-[13px]">Generate shots to preview timeline</p></div>
            )}
          </div>
        </div>

        {/* Transport */}
        <div className="flex items-center justify-center gap-4 mb-4">
          <button className="p-2 rounded-lg hover:bg-white/[0.05] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"><SkipBack className="w-5 h-5" /></button>
          <button onClick={() => setIsPlaying(!isPlaying)} className="p-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.12] text-[var(--text-primary)] cursor-pointer">{isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}</button>
          <button className="p-2 rounded-lg hover:bg-white/[0.05] text-[var(--text-tertiary)] hover:text-[var(--text-primary)] cursor-pointer"><SkipForward className="w-5 h-5" /></button>
          <span className="text-[13px] text-[var(--text-tertiary)] font-[var(--font-mono)]">{currentTime.toFixed(1)}s / {totalDuration.toFixed(1)}s</span>
        </div>

        {/* Timeline Tracks */}
        <div className="flex-1 rounded-xl border border-[var(--border-default)] bg-[var(--color-surface)] overflow-hidden">
          <div className="h-7 border-b border-[var(--border-subtle)] flex items-center px-28">
            {Array.from({ length: Math.ceil(totalDuration / 5) + 1 }).map((_, i) => (
              <div key={i} className="absolute flex flex-col items-end pb-1" style={{ left: `${(i * 5 / totalDuration) * 100}%` }}>
                <div className="w-px h-2 bg-[var(--border-default)]" /><span className="text-[10px] text-[var(--text-tertiary)]">{i * 5}s</span>
              </div>
            ))}
          </div>
          {tracks.map(track => (
            <div key={track.id} className="flex items-center h-12 border-b border-[var(--border-subtle)] last:border-b-0">
              <div className="w-24 shrink-0 flex items-center gap-2 px-4">
                <track.icon className="w-3.5 h-3.5 text-[var(--text-tertiary)]" /><span className="text-[11px] text-[var(--text-tertiary)] uppercase tracking-[0.3px]">{track.label}</span>
              </div>
              <div className="flex-1 h-full relative px-2 py-1.5">
                {track.id === 'video' && shots.length > 0 && (
                  <div className="flex gap-1 h-full">
                    {shots.map((shot, i) => {
                      const wp = ((shot.duration || 5) / totalDuration) * 100;
                      return (
                        <motion.div key={shot.id} initial={{ opacity: 0, scaleX: 0 }} animate={{ opacity: 1, scaleX: 1 }} transition={{ delay: i * 0.03 }}
                          style={{ width: `${wp}%` }}
                          className={`h-full rounded-md flex items-center justify-center overflow-hidden ${shot.video_url ? 'bg-[var(--accent)]/20 border border-[var(--border-active)]' : 'bg-white/[0.03] border border-[var(--border-default)]'}`}>
                          <span className="text-[10px] text-[var(--text-tertiary)] truncate px-1">#{shot.shot_number}</span>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
                {track.id !== 'video' && track.clips.length === 0 && (
                  <div className="h-full flex items-center justify-center"><span className="text-[10px] text-[var(--text-tertiary)]">Empty track</span></div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
