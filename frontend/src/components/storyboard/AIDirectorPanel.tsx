import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bot,
  Send,
  Sparkles,
  Wand2,
  Lightbulb,
  Loader2,
  CornerDownLeft,
} from 'lucide-react';
import { aiDirectorApi } from '@/services/api';
import { useStoryboardStore } from '@/stores/storyboardStore';
import { IconButton, Pill, toast } from '@/design/atoms';
import { cn } from '@/lib/utils';

interface DirectorTurn {
  id: string;
  role: 'user' | 'director';
  text: string;
  improvements?: string[];
  alternativeShots?: string[];
  contextShotId?: string;
}

const QUICK_PROMPTS: { id: string; label: string; prompt: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'continuity', label: 'Check continuity', prompt: 'Review the storyboard for continuity issues — character placement, lighting, and pacing.', icon: Sparkles },
  { id: 'tighten', label: 'Tighten the edit', prompt: 'Suggest which shots could be shortened or merged to keep momentum.', icon: Wand2 },
  { id: 'hook', label: 'Strengthen the hook', prompt: 'Help me make the opening shot more arresting in the first 2 seconds.', icon: Lightbulb },
];

export interface AIDirectorPanelProps {
  projectId: string | undefined;
}

/**
 * Left rail of the Storyboard Studio. Hosts a lightweight conversation with the
 * AI Director (`/director/ai-suggest`) and a quick-prompt shelf. The currently
 * selected shot — if any — is passed as `shot_id` so suggestions can be
 * scoped, mirroring how Higgsfield / Runway scope their "ask" panel.
 */
export function AIDirectorPanel({ projectId }: AIDirectorPanelProps) {
  const { selectedShotIds, shots } = useStoryboardStore();
  const [turns, setTurns] = useState<DirectorTurn[]>([]);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the latest turn whenever it changes.
  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [turns.length, pending]);

  const focusedShotId = selectedShotIds[0];
  const focusedShot = shots.find((s) => s.id === focusedShotId);

  const askDirector = async (text: string) => {
    if (!projectId || !text.trim() || pending) return;

    const userTurn: DirectorTurn = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: text.trim(),
      contextShotId: focusedShotId,
    };
    setTurns((prev) => [...prev, userTurn]);
    setDraft('');
    setPending(true);

    try {
      const res = await aiDirectorApi.suggest({
        project_id: projectId,
        context: text.trim(),
        shot_id: focusedShotId,
      });
      setTurns((prev) => [
        ...prev,
        {
          id: `d-${Date.now()}`,
          role: 'director',
          text: res.suggestion,
          improvements: res.improvements,
          alternativeShots: res.alternative_shots,
        },
      ]);
    } catch (e: any) {
      toast.danger('Director is offline', e?.message || 'Failed to reach AI suggest endpoint.');
      setTurns((prev) => [
        ...prev,
        {
          id: `d-err-${Date.now()}`,
          role: 'director',
          text: 'I lost the link to the studio. Try again in a moment.',
        },
      ]);
    } finally {
      setPending(false);
    }
  };

  return (
    <section
      className={cn(
        'flex h-full flex-col overflow-hidden rounded-[var(--vs-radius-md)]',
        'border border-[var(--vs-border)] bg-white/[0.02]',
      )}
    >
      {/* Header */}
      <header className="flex items-center justify-between border-b border-[var(--vs-border)] px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--vs-fg-muted)]">
          <span
            className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-[color:rgb(91_141_239_/_0.18)] text-[var(--vs-accent)]"
            aria-hidden
          >
            <Bot className="h-3 w-3" />
          </span>
          AI Director
        </div>
        {turns.length > 0 && (
          <button
            onClick={() => setTurns([])}
            className="text-[10px] uppercase tracking-wide text-white/40 hover:text-white/70"
          >
            Clear
          </button>
        )}
      </header>

      {/* Scope banner */}
      <div className="border-b border-[var(--vs-border)] px-4 py-3">
        {focusedShot ? (
          <div className="flex items-center gap-2">
            <Pill tone="accent" withDot>
              Scoped · Shot #{focusedShot.shot_number}
            </Pill>
            <span className="truncate text-xs text-white/45">
              {focusedShot.description.slice(0, 60)}
              {focusedShot.description.length > 60 && '…'}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Pill tone="neutral" withDot>
              Whole storyboard
            </Pill>
            <span className="text-xs text-white/40">Select a shot to focus suggestions.</span>
          </div>
        )}
      </div>

      {/* Quick prompts */}
      <div className="border-b border-[var(--vs-border)] px-4 py-3">
        <p className="mb-2 text-[11px] uppercase tracking-wide text-white/40">Quick prompts</p>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((q) => {
            const Icon = q.icon;
            return (
              <button
                key={q.id}
                disabled={pending || !projectId}
                onClick={() => askDirector(q.prompt)}
                className={cn(
                  'flex items-center gap-1.5 rounded-full border border-[var(--vs-border)] bg-white/[0.03]',
                  'px-2.5 py-1 text-xs text-white/75 transition-colors',
                  'hover:border-[var(--vs-accent)]/40 hover:bg-[var(--vs-accent)]/10 hover:text-white',
                  'disabled:opacity-40 disabled:hover:bg-white/[0.03]',
                )}
              >
                <Icon className="h-3 w-3" />
                {q.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Conversation */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
        aria-live="polite"
      >
        {turns.length === 0 && !pending && (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center text-white/40">
            <Sparkles className="h-5 w-5 text-[var(--vs-accent-violet)]" />
            <p className="text-xs leading-relaxed">
              Ask the director for shot critiques, alt takes, pacing notes —
              or use the quick prompts above.
            </p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {turns.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={cn(
                'rounded-xl px-3 py-2 text-sm leading-relaxed',
                t.role === 'user'
                  ? 'ml-6 bg-[var(--vs-accent)]/10 text-white/90 ring-1 ring-inset ring-[var(--vs-accent)]/25'
                  : 'mr-6 bg-white/[0.04] text-white/80 ring-1 ring-inset ring-white/10',
              )}
            >
              <div className="mb-1 flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-white/45">
                {t.role === 'user' ? 'You' : 'Director'}
                {t.contextShotId && t.role === 'user' && (
                  <span className="text-white/30">· #{shots.find((s) => s.id === t.contextShotId)?.shot_number}</span>
                )}
              </div>
              <p className="whitespace-pre-wrap">{t.text}</p>

              {t.improvements && t.improvements.length > 0 && (
                <ul className="mt-2 space-y-1 border-t border-white/5 pt-2 text-xs text-white/70">
                  {t.improvements.map((it, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="mt-1 h-1 w-1 flex-shrink-0 rounded-full bg-[var(--vs-accent-violet)]" />
                      <span>{it}</span>
                    </li>
                  ))}
                </ul>
              )}

              {t.alternativeShots && t.alternativeShots.length > 0 && (
                <div className="mt-2 space-y-1 border-t border-white/5 pt-2">
                  <p className="text-[10px] uppercase tracking-wide text-white/40">Alt takes</p>
                  {t.alternativeShots.map((alt, i) => (
                    <p key={i} className="text-xs text-white/65">
                      → {alt}
                    </p>
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {pending && (
          <div className="mr-6 flex items-center gap-2 rounded-xl bg-white/[0.04] px-3 py-2 text-xs text-white/55 ring-1 ring-inset ring-white/10">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Director is composing…
          </div>
        )}
      </div>

      {/* Composer */}
      <form
        className="border-t border-[var(--vs-border)] bg-[var(--vs-surface)]/60 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void askDirector(draft);
        }}
      >
        <div className="relative">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void askDirector(draft);
              }
            }}
            placeholder={focusedShot ? `Ask about shot #${focusedShot.shot_number}…` : 'Ask the director…'}
            rows={2}
            disabled={!projectId || pending}
            className={cn(
              'block w-full resize-none rounded-lg border border-[var(--vs-border)] bg-black/30',
              'px-3 py-2 pr-10 text-sm text-white/85 placeholder:text-white/30',
              'focus:border-[var(--vs-accent)]/60 focus:outline-none focus:ring-1 focus:ring-[var(--vs-accent)]/30',
              'disabled:opacity-50',
            )}
          />
          <div className="absolute bottom-2 right-2 flex items-center gap-1">
            <span className="hidden items-center gap-1 text-[10px] text-white/30 sm:flex">
              <CornerDownLeft className="h-2.5 w-2.5" />
              Send
            </span>
            <IconButton
              icon={<Send />}
              label="Send to director"
              size="sm"
              variant="solid"
              type="submit"
              disabled={!draft.trim() || pending || !projectId}
              loading={pending}
            />
          </div>
        </div>
      </form>
    </section>
  );
}
