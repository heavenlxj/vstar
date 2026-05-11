import { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, User, Wand2, Save, Trash2, Image } from 'lucide-react';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

interface Character {
  id: string;
  name: string;
  code: string;
  description: string;
  thumbnail?: string;
  faceLocked: boolean;
  variations: string[];
}

export function CharacterLab() {
  const [characters, setCharacters] = useState<Character[]>([
    {
      id: '1',
      name: 'Mika',
      code: '#001',
      description: 'Cyberpunk female assassin with neon hair and tactical gear',
      faceLocked: true,
      variations: [],
    },
    {
      id: '2',
      name: 'Detective Kane',
      code: '#002',
      description: 'Noir detective in trench coat, cigarette smoke aesthetic',
      faceLocked: true,
      variations: [],
    },
  ]);

  const [selectedCharacter, setSelectedCharacter] = useState<string | null>(characters[0]?.id || null);
  const [prompt, setPrompt] = useState('');

  const handleCreateCharacter = () => {
    if (!prompt.trim()) return;

    const newCharacter: Character = {
      id: Date.now().toString(),
      name: 'New Character',
      code: `#${String(characters.length + 1).padStart(3, '0')}`,
      description: prompt,
      faceLocked: false,
      variations: [],
    };

    setCharacters([...characters, newCharacter]);
    setSelectedCharacter(newCharacter.id);
    setPrompt('');
  };

  const selectedChar = characters.find(c => c.id === selectedCharacter);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-8 py-6 border-b border-white/5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold mb-1">Character Lab</h2>
            <p className="text-sm text-white/50">
              Create consistent characters for your stories • Face Lock enabled
            </p>
          </div>

          <button className="px-6 py-2.5 rounded-lg bg-blue-500/20 border border-blue-500/40 hover:bg-blue-500/30 transition-all flex items-center gap-2 font-medium text-blue-300">
            <Save className="w-4 h-4" />
            Save All Characters
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Character Library */}
        <div className="w-80 border-r border-white/5 overflow-y-auto p-4">
          <div className="mb-4">
            <button
              onClick={() => setPrompt('')}
              className="w-full p-4 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 transition-all flex items-center justify-center gap-2 font-semibold"
            >
              <Plus className="w-5 h-5" />
              Create New Character
            </button>
          </div>

          <div className="space-y-2">
            {characters.map((char) => (
              <motion.button
                key={char.id}
                onClick={() => setSelectedCharacter(char.id)}
                className={`
                  w-full p-4 rounded-xl text-left transition-all
                  ${selectedCharacter === char.id
                    ? 'bg-blue-500/20 border-2 border-blue-500/50'
                    : 'bg-white/5 border-2 border-transparent hover:border-white/10'
                  }
                `}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-start gap-3">
                  {/* Thumbnail */}
                  <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-white/10 flex items-center justify-center flex-shrink-0">
                    <User className="w-8 h-8 text-white/40" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-white">{char.name}</span>
                      <span className="text-xs text-white/40">{char.code}</span>
                    </div>
                    <p className="text-xs text-white/60 line-clamp-2">{char.description}</p>
                    {char.faceLocked && (
                      <div className="mt-2">
                        <span className="text-xs px-2 py-1 rounded bg-green-500/20 text-green-300 border border-green-500/30">
                          Face Locked
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Character Editor */}
        <div className="flex-1 overflow-y-auto">
          {selectedChar ? (
            <div className="p-8 max-w-4xl mx-auto">
              {/* Character Preview */}
              <div className="mb-8">
                <div className="aspect-[4/5] max-w-md mx-auto rounded-2xl bg-gradient-to-br from-purple-900/20 to-blue-900/20 border border-white/10 overflow-hidden mb-4 relative group">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
                        <User className="w-12 h-12 text-white/40" />
                      </div>
                      <p className="text-sm text-white/40">Character preview</p>
                    </div>
                  </div>

                  {/* Character Code Badge */}
                  <div className="absolute top-4 left-4">
                    <div className="px-3 py-1.5 rounded-lg bg-black/50 backdrop-blur-sm border border-white/20">
                      <span className="text-sm font-semibold text-white">{selectedChar.code}</span>
                    </div>
                  </div>
                </div>

                <motion.button
                  className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 transition-all flex items-center justify-center gap-3 font-semibold"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <Wand2 className="w-5 h-5" />
                  Generate Character
                </motion.button>
              </div>

              {/* Character Details */}
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-4 mb-6">
                  <TabsTrigger value="basic">Basic Info</TabsTrigger>
                  <TabsTrigger value="appearance">Appearance</TabsTrigger>
                  <TabsTrigger value="poses">Poses</TabsTrigger>
                  <TabsTrigger value="outfits">Outfits</TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="space-y-4">
                  <div>
                    <label className="block text-sm text-white/70 mb-2">Character Name</label>
                    <Input
                      value={selectedChar.name}
                      onChange={(e) => {
                        setCharacters(characters.map(c =>
                          c.id === selectedChar.id ? { ...c, name: e.target.value } : c
                        ));
                      }}
                      className="bg-white/5 border-white/10"
                      placeholder="e.g., Mika"
                    />
                  </div>

                  <div>
                    <label className="block text-sm text-white/70 mb-2">Description</label>
                    <Textarea
                      value={selectedChar.description}
                      onChange={(e) => {
                        setCharacters(characters.map(c =>
                          c.id === selectedChar.id ? { ...c, description: e.target.value } : c
                        ));
                      }}
                      className="min-h-[120px] bg-white/5 border-white/10"
                      placeholder="Describe your character in detail..."
                    />
                  </div>

                  <div className="flex items-center gap-4 p-4 rounded-lg bg-white/5 border border-white/10">
                    <input
                      type="checkbox"
                      checked={selectedChar.faceLocked}
                      onChange={(e) => {
                        setCharacters(characters.map(c =>
                          c.id === selectedChar.id ? { ...c, faceLocked: e.target.checked } : c
                        ));
                      }}
                      className="w-5 h-5"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-white mb-1">Face Lock</div>
                      <div className="text-sm text-white/60">
                        Keep the same face across all generations
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="appearance" className="space-y-4">
                  <div className="text-center text-white/40 py-12">
                    Advanced appearance controls coming soon
                  </div>
                </TabsContent>

                <TabsContent value="poses" className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <label className="text-sm text-white/70">Pose Library</label>
                      <button className="text-sm text-blue-400 hover:text-blue-300">
                        Generate Pose Set
                      </button>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      {['Standing', 'Walking', 'Running', 'Sitting', 'Fighting', 'Talking', 'Thinking', 'Sleeping'].map((pose) => (
                        <button
                          key={pose}
                          className="aspect-square rounded-lg bg-white/5 border border-white/10 hover:border-blue-500/50 transition-all flex items-center justify-center"
                        >
                          <span className="text-xs text-white/60">{pose}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="outfits" className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <label className="text-sm text-white/70">Outfit Variants</label>
                      <button className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        Add Outfit
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {['Default', 'Casual', 'Formal'].map((outfit) => (
                        <button
                          key={outfit}
                          className="aspect-[3/4] rounded-lg bg-white/5 border border-white/10 hover:border-blue-500/50 transition-all flex items-center justify-center"
                        >
                          <span className="text-xs text-white/60">{outfit}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Delete Button */}
              <button
                onClick={() => {
                  setCharacters(characters.filter(c => c.id !== selectedChar.id));
                  setSelectedCharacter(characters[0]?.id || null);
                }}
                className="w-full mt-6 py-3 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 hover:border-red-500/50 transition-all flex items-center justify-center gap-2 text-red-300"
              >
                <Trash2 className="w-4 h-4" />
                Delete Character
              </button>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <User className="w-16 h-16 text-white/20 mx-auto mb-4" />
                <p className="text-white/40">Select or create a character to get started</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
