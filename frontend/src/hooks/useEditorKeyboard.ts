import { useEffect } from 'react';
import { useTimelineStore } from '@/stores/timelineStore';
import { toast } from '@/design/atoms';

/** Returns true if the active element should swallow editor shortcuts. */
function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  // Radix-style listboxes sometimes also want their own keys
  if (target.getAttribute('role') === 'textbox') return true;
  return false;
}

interface EditorKeyboardOptions {
  /** Called when Cmd/Ctrl+S is pressed. The hook does its own toast on success. */
  onSave?: () => void | Promise<void>;
  /** Called when Cmd/Ctrl+E is pressed. */
  onExport?: () => void | Promise<void>;
  /** Disable everything when true (e.g. while a heavy modal is open). */
  disabled?: boolean;
}

/**
 * Editor-wide keyboard shortcuts. Mirrors the muscle memory of CapCut /
 * DaVinci so power users don't have to relearn anything:
 *
 *   Space          play / pause
 *   K              pause
 *   J              jump -1s
 *   L              jump +1s
 *   ←  / →         step ±0.1s
 *   Shift+← / →    step ±1s
 *   Home / End     jump to start / end
 *   Delete / Backspace   remove selected clip
 *   Escape         clear selection
 *   + / =          zoom in
 *   - / _          zoom out
 *   F              fit to view (zoom)
 *   S              toggle snap
 *   Cmd/Ctrl+S     save
 *   Cmd/Ctrl+E     export
 *
 * All shortcuts are inhibited while focus is inside an editable target so we
 * never steal typed characters.
 */
export function useEditorKeyboard({ onSave, onExport, disabled = false }: EditorKeyboardOptions = {}) {
  useEffect(() => {
    if (disabled) return;
    const handler = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return;

      const store = useTimelineStore.getState();
      const meta = e.metaKey || e.ctrlKey;

      // ─── Meta combos first ───────────────────────────────────────────
      if (meta && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (onSave) void onSave();
        return;
      }
      if (meta && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        if (onExport) void onExport();
        return;
      }
      if (meta) return; // every other meta combo is left alone

      switch (e.key) {
        case ' ':
        case 'Spacebar':
          e.preventDefault();
          store.togglePlay();
          break;
        case 'k':
        case 'K':
          e.preventDefault();
          store.pause();
          break;
        case 'j':
        case 'J':
          e.preventDefault();
          store.stepBy(-1);
          break;
        case 'l':
        case 'L':
          e.preventDefault();
          store.stepBy(1);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          store.stepBy(e.shiftKey ? -1 : -0.1);
          break;
        case 'ArrowRight':
          e.preventDefault();
          store.stepBy(e.shiftKey ? 1 : 0.1);
          break;
        case 'Home':
          e.preventDefault();
          store.setPlayhead(0);
          break;
        case 'End':
          e.preventDefault();
          store.setPlayhead(store.totalDuration);
          break;
        case 'Delete':
        case 'Backspace':
          if (store.selectedClipId) {
            e.preventDefault();
            const id = store.selectedClipId;
            store.removeClip(id);
            toast.info('Clip removed', 'Press Cmd+Z is not yet supported.');
          }
          break;
        case 'Escape':
          if (store.selectedClipId) {
            e.preventDefault();
            store.selectClip(null);
          }
          break;
        case '+':
        case '=':
          e.preventDefault();
          store.zoomIn();
          break;
        case '-':
        case '_':
          e.preventDefault();
          store.zoomOut();
          break;
        case 'f':
        case 'F':
          // No useful viewport width info here — fall back to a sane default.
          // The TransportBar's fit button is wired correctly; this is a power-user nice-to-have.
          e.preventDefault();
          store.zoomToFit(window.innerWidth - 600);
          break;
        case 's':
        case 'S':
          e.preventDefault();
          store.setSnapEnabled(!store.snapEnabled);
          toast.info(`Snap ${store.snapEnabled ? 'off' : 'on'}`);
          break;
        case ',':
        case '<':
          // Comma == previous frame. The `<` form is the shifted glyph; we
          // handle both so muscle-memory works without strict shift discipline.
          e.preventDefault();
          store.stepByFrames(-1);
          break;
        case '.':
        case '>':
          e.preventDefault();
          store.stepByFrames(1);
          break;
        case 'm':
        case 'M': {
          e.preventDefault();
          // Toggle master mute by flipping volume 0 ↔ last non-zero value.
          // We don't keep "last volume" state — going from 0 returns to 1.0.
          const nextVolume = store.master_volume === 0 ? 1 : 0;
          store.setMasterVolume(nextVolume);
          toast.info(nextVolume === 0 ? 'Master muted' : 'Master unmuted');
          break;
        }
        default:
          break;
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onSave, onExport, disabled]);
}
