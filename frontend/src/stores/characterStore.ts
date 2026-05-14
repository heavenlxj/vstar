import { create } from 'zustand';
import { charactersApi } from '@/services/api';

/**
 * Character — the canonical cast member as the kinkora `/director/characters`
 * endpoints return them. Mirrors `CharacterResponse` in `app/api/director/schemas.py`.
 *
 * We keep field names snake-case to stay aligned with the API; that way the
 * store can be a thin pass-through with no impedance mismatch.
 */
export interface Character {
  id: string;
  user_id?: string;
  project_id?: string | null;
  name: string;
  code?: string | null;
  description?: string | null;
  face_locked?: boolean;
  face_reference_url?: string | null;
  thumbnail_url?: string | null;
  appearance?: Record<string, unknown> | null;
  poses?: Record<string, unknown>[];
  outfits?: Record<string, unknown>[];
  emotions?: Record<string, unknown>[];
  voice_config?: Record<string, unknown> | null;
  created_at?: string | null;
}

export interface CharacterDraft {
  name: string;
  description?: string;
  face_reference_url?: string;
}

interface CharacterState {
  // ─── Data ─────────────────────────────────────────────────────────────
  characters: Character[];
  /** Currently active project scope — `null` = global library. */
  activeProjectId: string | null;
  selectedCharacterId: string | null;
  /** Character ids being mutated (face-lock/delete/create) so cards can show a busy state. */
  pendingIds: string[];
  isLoading: boolean;
  error: string | null;

  // ─── Lookups (computed on demand) ────────────────────────────────────
  getById: (id: string) => Character | undefined;
  getMany: (ids: string[]) => Character[];

  // ─── Lifecycle ───────────────────────────────────────────────────────
  load: (projectId?: string) => Promise<void>;
  selectCharacter: (id: string | null) => void;
  clearError: () => void;

  // ─── CRUD ────────────────────────────────────────────────────────────
  create: (draft: CharacterDraft & { project_id?: string }) => Promise<Character | null>;
  update: (id: string, patch: Partial<Character>) => Promise<void>;
  remove: (id: string) => Promise<void>;
  faceLock: (id: string) => Promise<void>;
}

const setPending = (
  state: CharacterState,
  id: string,
  on: boolean,
): Partial<CharacterState> => ({
  pendingIds: on
    ? Array.from(new Set([...state.pendingIds, id]))
    : state.pendingIds.filter((x) => x !== id),
});

export const useCharacterStore = create<CharacterState>((set, get) => ({
  characters: [],
  activeProjectId: null,
  selectedCharacterId: null,
  pendingIds: [],
  isLoading: false,
  error: null,

  getById: (id) => get().characters.find((c) => c.id === id),
  getMany: (ids) => {
    const map = new Map(get().characters.map((c) => [c.id, c]));
    return ids.map((id) => map.get(id)).filter((c): c is Character => Boolean(c));
  },

  load: async (projectId) => {
    set({ isLoading: true, error: null, activeProjectId: projectId ?? null });
    try {
      const list = await charactersApi.list(projectId);
      set({ characters: list ?? [], isLoading: false });
    } catch (e: unknown) {
      set({
        isLoading: false,
        error: e instanceof Error ? e.message : 'Failed to load characters',
      });
    }
  },

  selectCharacter: (selectedCharacterId) => set({ selectedCharacterId }),
  clearError: () => set({ error: null }),

  create: async (draft) => {
    try {
      const created = await charactersApi.create(draft);
      set((s) => ({ characters: [...s.characters, created] }));
      return created;
    } catch (e: unknown) {
      set({ error: e instanceof Error ? e.message : 'Failed to create character' });
      return null;
    }
  },

  update: async (id, patch) => {
    // Optimistic local merge so the UI feels instant. Errors revert via reload.
    const prev = get().characters.find((c) => c.id === id);
    set((s) => ({
      ...setPending(s, id, true),
      characters: s.characters.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
    try {
      const updated = await charactersApi.update(id, patch);
      set((s) => ({
        ...setPending(s, id, false),
        characters: s.characters.map((c) => (c.id === id ? { ...c, ...updated } : c)),
      }));
    } catch (e: unknown) {
      set((s) => ({
        ...setPending(s, id, false),
        // Revert if the server rejected.
        characters: prev
          ? s.characters.map((c) => (c.id === id ? prev : c))
          : s.characters,
        error: e instanceof Error ? e.message : 'Failed to update character',
      }));
    }
  },

  remove: async (id) => {
    const prev = get().characters;
    set((s) => ({
      ...setPending(s, id, true),
      characters: s.characters.filter((c) => c.id !== id),
      selectedCharacterId: s.selectedCharacterId === id ? null : s.selectedCharacterId,
    }));
    try {
      await charactersApi.delete(id);
      set((s) => ({ ...setPending(s, id, false) }));
    } catch (e: unknown) {
      set((s) => ({
        ...setPending(s, id, false),
        characters: prev,
        error: e instanceof Error ? e.message : 'Failed to delete character',
      }));
    }
  },

  faceLock: async (id) => {
    set((s) => setPending(s, id, true));
    try {
      const updated = await charactersApi.faceLock(id);
      set((s) => ({
        ...setPending(s, id, false),
        characters: s.characters.map((c) => (c.id === id ? { ...c, ...updated, face_locked: true } : c)),
      }));
    } catch (e: unknown) {
      set((s) => ({
        ...setPending(s, id, false),
        error: e instanceof Error ? e.message : 'Failed to lock face',
      }));
    }
  },
}));
