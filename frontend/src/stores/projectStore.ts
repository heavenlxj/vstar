import { create } from 'zustand';
import type { Shot, Character, TimelineClip } from '@/types/cinematic';

interface ProjectState {
  // Project info
  projectId: string | null;
  projectName: string;
  prompt: string;

  // Shots
  shots: Shot[];
  selectedShotId: string | null;

  // Characters
  characters: Character[];
  selectedCharacterId: string | null;

  // Timeline
  clips: TimelineClip[];
  selectedClipId: string | null;
  currentTime: number;
  isPlaying: boolean;

  // Actions — Project
  setPrompt: (prompt: string) => void;
  setProjectName: (name: string) => void;

  // Actions — Shots
  setShots: (shots: Shot[]) => void;
  addShot: (shot: Shot) => void;
  updateShot: (id: string, updates: Partial<Shot>) => void;
  removeShot: (id: string) => void;
  duplicateShot: (id: string) => void;
  selectShot: (id: string | null) => void;

  // Actions — Characters
  setCharacters: (characters: Character[]) => void;
  addCharacter: (character: Character) => void;
  updateCharacter: (id: string, updates: Partial<Character>) => void;
  removeCharacter: (id: string) => void;
  selectCharacter: (id: string | null) => void;

  // Actions — Timeline
  setClips: (clips: TimelineClip[]) => void;
  addClip: (clip: TimelineClip) => void;
  removeClip: (id: string) => void;
  selectClip: (id: string | null) => void;
  setCurrentTime: (time: number) => void;
  setIsPlaying: (playing: boolean) => void;
}

export const useProjectStore = create<ProjectState>((set, get) => ({
  projectId: null,
  projectName: 'Untitled Project',
  prompt: '',

  shots: [],
  selectedShotId: null,

  characters: [],
  selectedCharacterId: null,

  clips: [],
  selectedClipId: null,
  currentTime: 0,
  isPlaying: false,

  setPrompt: (prompt) => set({ prompt }),
  setProjectName: (projectName) => set({ projectName }),

  setShots: (shots) => set({ shots }),
  addShot: (shot) => set((s) => ({ shots: [...s.shots, shot] })),
  updateShot: (id, updates) =>
    set((s) => ({
      shots: s.shots.map((shot) => (shot.id === id ? { ...shot, ...updates } : shot)),
    })),
  removeShot: (id) =>
    set((s) => ({
      shots: s.shots.filter((shot) => shot.id !== id),
      selectedShotId: s.selectedShotId === id ? null : s.selectedShotId,
    })),
  duplicateShot: (id) => {
    const state = get();
    const shot = state.shots.find((s) => s.id === id);
    if (!shot) return;
    const newShot: Shot = {
      ...shot,
      id: Date.now().toString(),
      number: state.shots.length + 1,
      status: 'draft',
    };
    set({ shots: [...state.shots, newShot] });
  },
  selectShot: (selectedShotId) => set({ selectedShotId }),

  setCharacters: (characters) => set({ characters }),
  addCharacter: (character) => set((s) => ({ characters: [...s.characters, character] })),
  updateCharacter: (id, updates) =>
    set((s) => ({
      characters: s.characters.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    })),
  removeCharacter: (id) =>
    set((s) => ({
      characters: s.characters.filter((c) => c.id !== id),
      selectedCharacterId: s.selectedCharacterId === id ? null : s.selectedCharacterId,
    })),
  selectCharacter: (selectedCharacterId) => set({ selectedCharacterId }),

  setClips: (clips) => set({ clips }),
  addClip: (clip) => set((s) => ({ clips: [...s.clips, clip] })),
  removeClip: (id) =>
    set((s) => ({
      clips: s.clips.filter((c) => c.id !== id),
      selectedClipId: s.selectedClipId === id ? null : s.selectedClipId,
    })),
  selectClip: (selectedClipId) => set({ selectedClipId }),
  setCurrentTime: (currentTime) => set({ currentTime }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
}));
