import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { motion } from 'motion/react';
import {
  Users, Plus, Lock, Unlock, Trash2, Loader2, User,
} from 'lucide-react';
import { charactersApi } from '@/services/api';

export default function CharactersPage() {
  const { id: projectId } = useParams<{ id: string }>();
  const [characters, setCharacters] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  useEffect(() => {
    loadCharacters();
  }, [projectId]);

  const loadCharacters = async () => {
    setIsLoading(true);
    try {
      const data = await charactersApi.list(projectId);
      setCharacters(data || []);
    } catch (e) {
      console.error('Failed to load characters:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    try {
      const char = await charactersApi.create({
        name: newName.trim(),
        project_id: projectId,
        description: newDesc.trim() || undefined,
      });
      setCharacters((prev) => [...prev, char]);
      setNewName('');
      setNewDesc('');
      setShowCreate(false);
    } catch (e) {
      console.error('Failed to create character:', e);
    }
  };

  const handleFaceLock = async (id: string) => {
    try {
      const updated = await charactersApi.faceLock(id);
      setCharacters((prev) => prev.map((c) => (c.id === id ? { ...c, ...updated } : c)));
    } catch (e) {
      console.error('Failed to lock face:', e);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await charactersApi.delete(id);
      setCharacters((prev) => prev.filter((c) => c.id !== id));
    } catch (e) {
      console.error('Failed to delete character:', e);
    }
  };

  return (
    <div className="min-h-screen pt-20 px-6 pb-24">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-purple-400" />
            <h1 className="text-2xl font-bold">Character Lab</h1>
            <span className="text-sm text-white/40">{characters.length} characters</span>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 text-purple-300 hover:bg-purple-500/30 transition-all text-sm"
          >
            <Plus className="w-4 h-4" />
            New Character
          </button>
        </div>

        {/* Create Form */}
        {showCreate && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-5 rounded-xl border border-purple-500/20 bg-purple-500/5"
          >
            <h3 className="text-sm font-semibold text-white/70 mb-3">Create Character</h3>
            <div className="space-y-3">
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Character name"
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white/80 focus:outline-none focus:border-purple-500/50"
              />
              <textarea
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Description (appearance, personality, backstory...)"
                rows={3}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-sm text-white/80 resize-none focus:outline-none focus:border-purple-500/50"
              />
              <div className="flex items-center gap-3">
                <button
                  onClick={handleCreate}
                  disabled={!newName.trim()}
                  className="px-4 py-2 rounded-lg bg-purple-500/20 border border-purple-500/30 text-purple-300 text-sm disabled:opacity-30"
                >
                  Create
                </button>
                <button
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 rounded-lg text-white/40 text-sm hover:text-white/60"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-purple-400 animate-spin" />
          </div>
        )}

        {/* Empty */}
        {!isLoading && characters.length === 0 && !showCreate && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-12 text-center">
            <Users className="w-12 h-12 text-white/10 mx-auto mb-4" />
            <p className="text-white/50 text-lg mb-2">No characters yet</p>
            <p className="text-white/30 text-sm">Create characters to maintain visual consistency across shots</p>
          </div>
        )}

        {/* Character Grid */}
        {!isLoading && characters.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {characters.map((char, i) => (
              <motion.div
                key={char.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="group rounded-xl border border-white/10 bg-white/[0.02] p-5 hover:border-white/20 transition-all"
              >
                {/* Avatar */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
                    {char.thumbnail_url ? (
                      <img src={char.thumbnail_url} alt="" className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <User className="w-5 h-5 text-purple-400/50" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-white/80 truncate">{char.name}</h3>
                    {char.code && <span className="text-xs text-white/30">{char.code}</span>}
                  </div>
                  {/* Face Lock */}
                  <button
                    onClick={() => !char.face_locked && handleFaceLock(char.id)}
                    className={`p-1.5 rounded-lg ${char.face_locked ? 'text-green-400' : 'text-white/30 hover:text-white/50'}`}
                    title={char.face_locked ? 'Face locked' : 'Lock face'}
                  >
                    {char.face_locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                  </button>
                </div>

                {/* Description */}
                {char.description && (
                  <p className="text-xs text-white/40 line-clamp-2 mb-3">{char.description}</p>
                )}

                {/* Actions */}
                <div className="flex items-center justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleDelete(char.id)}
                    className="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
