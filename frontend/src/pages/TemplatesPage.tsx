import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  LayoutTemplate, Play, Clock, Ratio, Loader2,
  Smartphone, Film, Youtube, Globe, Crown,
} from 'lucide-react';
import { useTemplateStore } from '@/stores/templateStore';

const PLATFORMS = [
  { id: null, label: 'All', icon: Globe },
  { id: 'tiktok', label: 'TikTok', icon: Smartphone },
  { id: 'reels', label: 'Reels', icon: Smartphone },
  { id: 'youtube_shorts', label: 'YT Shorts', icon: Youtube },
  { id: 'youtube', label: 'YouTube', icon: Film },
];

const CATEGORIES = [
  { id: null, label: 'All' },
  { id: 'viral_shorts', label: 'Viral Shorts' },
  { id: 'story', label: 'Story' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'tutorial', label: 'Tutorial' },
  { id: 'music_video', label: 'Music Video' },
];

export default function TemplatesPage() {
  const navigate = useNavigate();
  const {
    templates, isLoading, error,
    loadTemplates, applyTemplate,
    filterPlatform, filterCategory,
    setFilterPlatform, setFilterCategory,
  } = useTemplateStore();
  const [applyingId, setApplyingId] = useState<string | null>(null);

  useEffect(() => {
    loadTemplates();
  }, [filterPlatform, filterCategory]);

  const handleApply = async (templateId: string) => {
    setApplyingId(templateId);
    try {
      const project = await applyTemplate(templateId);
      navigate(`/project/${project.id}/storyboard`);
    } catch {
      // Error handled by store
    } finally {
      setApplyingId(null);
    }
  };

  return (
    <div className="min-h-screen pt-20 px-6 pb-24">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
          <LayoutTemplate className="w-6 h-6 text-orange-400" />
          <h1 className="text-2xl font-bold">Templates</h1>
        </div>
        <p className="text-white/40 text-sm mb-8">
          Start with a proven format. Choose a template, customize your content, generate.
        </p>

        {/* Platform Filter */}
        <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-2">
          {PLATFORMS.map(({ id, label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => setFilterPlatform(id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm whitespace-nowrap transition-all border ${
                filterPlatform === id
                  ? 'bg-orange-500/10 border-orange-500/30 text-orange-300'
                  : 'bg-white/[0.02] border-white/10 text-white/50 hover:bg-white/5 hover:text-white/70'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Category Filter */}
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
          {CATEGORIES.map(({ id, label }) => (
            <button
              key={label}
              onClick={() => setFilterCategory(id)}
              className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-all ${
                filterCategory === id
                  ? 'bg-white/10 text-white/80'
                  : 'text-white/40 hover:text-white/60 hover:bg-white/5'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-orange-400 animate-spin" />
          </div>
        )}

        {/* Template Grid */}
        {!isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((tmpl, i) => (
              <motion.div
                key={tmpl.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="group relative rounded-xl border border-white/10 bg-white/[0.02] overflow-hidden hover:border-white/20 hover:bg-white/[0.04] transition-all"
              >
                {/* Thumbnail */}
                <div className="h-40 bg-gradient-to-br from-white/5 to-white/[0.02] flex items-center justify-center relative">
                  {tmpl.thumbnail_url ? (
                    <img src={tmpl.thumbnail_url} alt={tmpl.name} className="w-full h-full object-cover" />
                  ) : (
                    <LayoutTemplate className="w-12 h-12 text-white/10" />
                  )}
                  {/* Premium Badge */}
                  {tmpl.is_premium && (
                    <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 rounded-md bg-amber-500/20 border border-amber-500/30">
                      <Crown className="w-3 h-3 text-amber-400" />
                      <span className="text-xs text-amber-300 font-medium">Pro</span>
                    </div>
                  )}
                  {/* Platform Badge */}
                  {tmpl.platform && (
                    <div className="absolute top-3 left-3 px-2 py-1 rounded-md bg-black/50 text-xs text-white/60">
                      {tmpl.platform.replace(/_/g, ' ')}
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5">
                  <h3 className="font-semibold text-white/90 mb-1">{tmpl.name}</h3>
                  <p className="text-xs text-white/40 line-clamp-2 mb-4">{tmpl.description}</p>

                  {/* Meta */}
                  <div className="flex items-center gap-4 text-xs text-white/30 mb-4">
                    <span className="flex items-center gap-1">
                      <Ratio className="w-3 h-3" />
                      {tmpl.aspect_ratio}
                    </span>
                    {tmpl.target_duration && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {tmpl.target_duration}s
                      </span>
                    )}
                    {tmpl.shot_presets && (
                      <span>{tmpl.shot_presets.length} shots</span>
                    )}
                  </div>

                  {/* Apply Button */}
                  <button
                    onClick={() => handleApply(tmpl.id)}
                    disabled={applyingId === tmpl.id}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-orange-500/20 to-amber-500/20 border border-orange-500/30 text-orange-300 hover:from-orange-500/30 hover:to-amber-500/30 disabled:opacity-50 transition-all text-sm font-medium"
                  >
                    {applyingId === tmpl.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                    Use Template
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {!isLoading && templates.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-12 text-center">
            <p className="text-white/50">No templates found for this filter</p>
          </div>
        )}
      </div>
    </div>
  );
}
