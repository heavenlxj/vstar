import { useCallback, useRef } from 'react';
import { AtSign } from 'lucide-react';

export type MentionKind = 'character' | 'scene' | 'style';

interface MentionInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
}

const MENTION_SNIPPETS: { kind: MentionKind; label: string; insert: string }[] = [
  { kind: 'character', label: '@character', insert: '@character ' },
  { kind: 'scene', label: '@scene', insert: '@scene ' },
  { kind: 'style', label: '@style', insert: '@style ' },
];

export function MentionInput({
  value,
  onChange,
  placeholder = 'Tell me your scene…',
  rows = 4,
  disabled,
}: MentionInputProps) {
  const ta = useRef<HTMLTextAreaElement>(null);

  const insert = useCallback(
    (text: string) => {
      const el = ta.current;
      if (!el) {
        onChange(value + text);
        return;
      }
      const start = el.selectionStart ?? value.length;
      const end = el.selectionEnd ?? value.length;
      const next = value.slice(0, start) + text + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        el.focus();
        const pos = start + text.length;
        el.setSelectionRange(pos, pos);
      });
    },
    [onChange, value],
  );

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-1.5">
        {MENTION_SNIPPETS.map((m) => (
          <button
            key={m.kind}
            type="button"
            disabled={disabled}
            onClick={() => insert(m.insert)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border border-violet-500/30 bg-violet-500/10 text-violet-200/90 hover:bg-violet-500/20 disabled:opacity-40"
          >
            <AtSign className="w-3 h-3 opacity-70" />
            {m.label}
          </button>
        ))}
      </div>
      <textarea
        ref={ta}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full bg-transparent text-white/90 placeholder:text-white/30 px-4 py-3 text-sm resize-none focus:outline-none rounded-xl border border-white/10 focus:border-violet-500/40"
      />
    </div>
  );
}
