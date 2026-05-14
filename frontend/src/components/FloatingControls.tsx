import { useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Sliders, Camera, ChevronDown, ChevronUp, Mic, Trees, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import * as Popover from '@radix-ui/react-popover';
import { GenreSelector } from './controls/GenreSelector';
import { AspectRatioSelector } from './controls/AspectRatioSelector';
import { DurationSelector } from './controls/DurationSelector';
import { AdvancedStylePanel } from './AdvancedStylePanel';
import { CameraSettingsPanel } from './CameraSettingsPanel';
import { useVibeStore } from '@/stores/vibeStore';

function HintPopover({
  label,
  icon: Icon,
  colorClass,
  value,
  onChange,
}: {
  label: string;
  icon: LucideIcon;
  colorClass: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition-colors text-xs border border-white/5"
        >
          <Icon className={`w-3.5 h-3.5 ${colorClass}`} />
          <span className="text-white/75">{label}</span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="z-50 w-72 rounded-xl border border-white/10 p-3 shadow-xl"
          style={{ background: 'rgba(12, 12, 18, 0.96)', backdropFilter: 'blur(20px)' }}
          sideOffset={8}
        >
          <p className="text-[10px] text-white/45 mb-2">Optional — folded into storyboard style guidance.</p>
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={4}
            className="w-full text-xs bg-black/40 border border-white/10 rounded-lg px-2 py-2 text-white/85 placeholder:text-white/25 focus:outline-none focus:border-violet-500/40 resize-none"
            placeholder={`${label} notes…`}
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-2 w-full py-1.5 rounded-lg text-xs bg-violet-600/80 hover:bg-violet-600 text-white"
          >
            Done
          </button>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function FloatingControls() {
  const [showStylePanel, setShowStylePanel] = useState(false);
  const [showCameraPanel, setShowCameraPanel] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const audioHints = useVibeStore((s) => s.audioHints);
  const setAudioHint = useVibeStore((s) => s.setAudioHint);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.45 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-2"
      >
        <div
          className="flex items-center gap-1 px-3 py-2 rounded-2xl border border-white/10"
          style={{
            background: 'rgba(10, 10, 15, 0.88)',
            backdropFilter: 'blur(24px)',
            boxShadow: '0 8px 40px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.05)',
          }}
        >
          <GenreSelector />
          <div className="w-px h-6 bg-white/10" />
          <AspectRatioSelector />
          <div className="w-px h-6 bg-white/10" />
          <DurationSelector />
          <div className="w-px h-6 bg-white/10" />

          <button
            type="button"
            onClick={() => setShowStylePanel(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 transition-colors text-sm"
          >
            <Sliders className="w-4 h-4 text-orange-400" />
            <span className="text-white/80">Style</span>
          </button>

          <button
            type="button"
            onClick={() => setShowCameraPanel(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 transition-colors text-sm"
          >
            <Camera className="w-4 h-4 text-cyan-400" />
            <span className="text-white/80">Camera</span>
          </button>

          <div className="w-px h-6 bg-white/10" />

          <button
            type="button"
            onClick={() => setAdvancedOpen((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-white/10 transition-colors text-sm text-violet-200/90"
          >
            Advanced
            {advancedOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        <AnimatePresence>
          {advancedOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: 6, height: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden"
            >
              <div
                className="flex items-center gap-2 px-3 py-2 rounded-xl border border-violet-500/20"
                style={{
                  background: 'rgba(14, 10, 22, 0.92)',
                  backdropFilter: 'blur(20px)',
                  boxShadow: '0 6px 28px rgba(0, 0, 0, 0.45)',
                }}
              >
                <span className="text-[10px] uppercase tracking-wider text-white/35 pr-1">Audio · world</span>
                <HintPopover
                  label="Voice"
                  icon={Mic}
                  colorClass="text-emerald-400"
                  value={audioHints.voice}
                  onChange={(v) => setAudioHint('voice', v)}
                />
                <HintPopover
                  label="Environment"
                  icon={Trees}
                  colorClass="text-teal-400"
                  value={audioHints.environment}
                  onChange={(v) => setAudioHint('environment', v)}
                />
                <HintPopover
                  label="Music"
                  icon={Music}
                  colorClass="text-amber-400"
                  value={audioHints.music}
                  onChange={(v) => setAudioHint('music', v)}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <AdvancedStylePanel open={showStylePanel} onClose={() => setShowStylePanel(false)} />
      <CameraSettingsPanel open={showCameraPanel} onClose={() => setShowCameraPanel(false)} />
    </>
  );
}
