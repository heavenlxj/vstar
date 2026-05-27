import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { motion } from 'motion/react';
import { Users, Plus, Lock, Unlock, Trash2, Loader2, User } from 'lucide-react';
import { charactersApi } from '@/services/api';

export default function CharactersPage() {
  const { id: projectId } = useParams<{ id: string }>();
  const [characters, setCharacters] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  useEffect(() => { loadCharacters(); }, [projectId]);

  const loadCharacters = async () => {
    setIsLoading(true);
    try { const data = await charactersApi.list(projectId); setCharacters(data || []); }
    catch (e) { console.error(e); }
    finally { setIsLoading(false); }
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    try {
      const char = await charactersApi.create({ name: newName.trim(), project_id: projectId, description: newDesc.trim() || undefined });
      setCharacters(prev => [...prev, char]); setNewName(''); setNewDesc(''); setShowCreate(false);
    } catch (e) { console.error(e); }
  };

  const handleFaceLock = async (id: string) => {
    try { const u = await charactersApi.faceLock(id); setCharacters(prev => prev.map(c => c.id === id ? { ...c, ...u } : c)); }
    catch (e) { console.error(e); }
  };

  const handleDelete = async (id: string) => {
    try { await charactersApi.delete(id); setCharacters(prev => prev.filter(c => c.id !== id)); }
    catch (e) { console.error(e); }
  };

  return (
    <div className="min-h-screen pt-24 px-6 pb-24">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-[var(--accent)]" />
            <h1 className="text-[26px] font-semibold tracking-[-0.5px]">Character Lab</h1>
            <span className="px-2.5 py-1 rounded-full text-[12px] font-medium bg-[var(--accent-muted)] text-[var(--accent-hover)] border border-[var(--border-active)]">
              {characters.length} characters
            </span>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border-default)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-visible)] transition-all text-[13px] font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" /> New Character
          </button>
        </div>

        {/* Create Form */}
        {showCreate && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-5 rounded-xl border border-[var(--border-active)] bg-[var(--accent-muted)]">
            <h3 className="text-[13px] font-semibold text-[var(--text-primary)] mb-3">Create Character</h3>
            <div className="space-y-3">
              <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Character name"
                className="w-full bg-[var(--color-base)] border border-[var(--border-default)] rounded-lg px-4 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-active)] placeholder:text-[var(--text-disabled)]" />
              <textarea value={newDesc} onChange={e => setNewDesc(e.target.value)} placeholder="Description (appearance, personality...)" rows={3}
                className="w-full bg-[var(--color-base)] border border-[var(--border-default)] rounded-lg px-4 py-2 text-[13px] text-[var(--text-primary)] resize-none focus:outline-none focus:border-[var(--border-active)] placeholder:text-[var(--text-disabled)]" />
              <div className="flex items-center gap-3">
                <button onClick={handleCreate} disabled={!newName.trim()}
                  className="px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-[13px] font-semibold disabled:opacity-30 transition-all cursor-pointer">Create</button>
                <button onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-lg text-[var(--text-tertiary)] text-[13px] hover:text-[var(--text-primary)] cursor-pointer">Cancel</button>
              </div>
            </div>
          </motion.div>
        )}

        {isLoading && <div className="flex items-center justify-center py-20"><Loader2 className="w-5 h-5 text-[var(--accent)] animate-spin" /></div>}

        {!isLoading && characters.length === 0 && !showCreate && (
          <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--color-surface)] p-16 text-center">
            <div className="w-16 h-16 rounded-full bg-white/[0.03] border border-[var(--border-default)] flex items-center justify-center mx-auto mb-5">
              <Users className="w-7 h-7 text-[var(--text-tertiary)]" />
            </div>
            <h3 className="text-[17px] font-semibold text-[var(--text-primary)] mb-2">No characters yet</h3>
            <p className="text-[var(--text-tertiary)] text-[14px]">Create characters to maintain visual consistency across shots</p>
          </div>
        )}

        {/* Character Grid — 3-column with portrait display */}
        {!isLoading && characters.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {characters.map((char, i) => (
              <motion.div key={char.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="group rounded-xl border border-[var(--border-default)] bg-[var(--color-surface)] p-5 hover:border-[var(--border-visible)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevated)]">
                {/* Portrait display — front/side/back */}
                <div className="flex gap-2 mb-4">
                  {['portrait_front_url', 'portrait_side_url', 'portrait_back_url'].map((key, pi) => (
                    <div key={pi} className="flex-1 aspect-[3/4] rounded-lg bg-[var(--color-base)] border border-[var(--border-default)] overflow-hidden flex items-center justify-center">
                      {char[key] ? (
                        <img src={char[key]} alt="" className="w-full h-full object-cover" />
                      ) : char.thumbnail_url && pi === 0 ? (
                        <img src={char.thumbnail_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-5 h-5 text-[var(--text-tertiary)] opacity-20" />
                      )}
                    </div>
                  ))}
                </div>

                {/* Info */}
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-semibold text-[var(--text-primary)] text-[14px] truncate">{char.name}</h3>
                  {char.code && <span className="text-[11px] text-[var(--text-tertiary)]">{char.code}</span>}
                  <button onClick={() => !char.face_locked && handleFaceLock(char.id)}
                    className={`ml-auto p-1 rounded ${char.face_locked ? 'text-[var(--success)]' : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'} cursor-pointer`}
                    title={char.face_locked ? 'Face locked' : 'Lock face'}>
                    {char.face_locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  </button>
                </div>
                {char.description && <p className="text-[12px] text-[var(--text-tertiary)] line-clamp-2 leading-relaxed">{char.description}</p>}

                {/* Delete */}
                <div className="flex justify-end mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleDelete(char.id)}
                    className="p-1 rounded text-[var(--text-tertiary)] hover:text-red-400 hover:bg-red-500/10 cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5" />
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
