import { useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  Workflow, Plus, Play, Trash2, ArrowRight, Image, Video,
  Wand2, Music, Type, Sparkles, Palette, Camera, Film,
  ChevronDown, GripVertical,
} from 'lucide-react';

// Available node types for the workflow builder
const NODE_TYPES = [
  { id: 'script', label: 'Write Script', icon: Type, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
  { id: 'storyboard', label: 'Generate Storyboard', icon: Sparkles, color: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
  { id: 'style', label: 'Set Style', icon: Palette, color: 'text-orange-400 bg-orange-500/10 border-orange-500/20' },
  { id: 'camera', label: 'Camera Setup', icon: Camera, color: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20' },
  { id: 'image_gen', label: 'Generate Images', icon: Image, color: 'text-green-400 bg-green-500/10 border-green-500/20' },
  { id: 'video_gen', label: 'Generate Videos', icon: Video, color: 'text-pink-400 bg-pink-500/10 border-pink-500/20' },
  { id: 'music', label: 'Add Music', icon: Music, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
  { id: 'edit', label: 'Timeline Edit', icon: Film, color: 'text-teal-400 bg-teal-500/10 border-teal-500/20' },
];

interface WorkflowNode {
  id: string;
  type: string;
  label: string;
  config: Record<string, any>;
}

// Preset workflow templates
const PRESET_WORKFLOWS = [
  {
    name: 'Quick Reel',
    description: 'Script → Storyboard → Video → Music → Export',
    nodes: ['script', 'storyboard', 'video_gen', 'music', 'edit'],
  },
  {
    name: 'Cinematic Short',
    description: 'Script → Style → Camera → Storyboard → Image → Video → Edit',
    nodes: ['script', 'style', 'camera', 'storyboard', 'image_gen', 'video_gen', 'edit'],
  },
  {
    name: 'Storyboard Only',
    description: 'Script → Style → Storyboard → Image Generation',
    nodes: ['script', 'style', 'storyboard', 'image_gen'],
  },
];

export default function WorkflowPage() {
  const navigate = useNavigate();
  const [nodes, setNodes] = useState<WorkflowNode[]>([]);
  const [showAddMenu, setShowAddMenu] = useState(false);

  const addNode = (typeId: string) => {
    const nodeType = NODE_TYPES.find((n) => n.id === typeId);
    if (!nodeType) return;
    const node: WorkflowNode = {
      id: `${typeId}_${Date.now()}`,
      type: typeId,
      label: nodeType.label,
      config: {},
    };
    setNodes((prev) => [...prev, node]);
    setShowAddMenu(false);
  };

  const removeNode = (id: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== id));
  };

  const loadPreset = (preset: typeof PRESET_WORKFLOWS[0]) => {
    const newNodes = preset.nodes.map((typeId, i) => {
      const nodeType = NODE_TYPES.find((n) => n.id === typeId)!;
      return {
        id: `${typeId}_${Date.now()}_${i}`,
        type: typeId,
        label: nodeType.label,
        config: {},
      };
    });
    setNodes(newNodes);
  };

  const handleRun = () => {
    // Navigate to create page with workflow context
    navigate('/');
  };

  return (
    <div className="min-h-screen pt-20 px-6 pb-24">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <Workflow className="w-6 h-6 text-indigo-400" />
            <h1 className="text-2xl font-bold">Workflow Builder</h1>
          </div>
          <div className="flex items-center gap-3">
            {nodes.length > 0 && (
              <button
                onClick={handleRun}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-500/30 transition-all text-sm"
              >
                <Play className="w-4 h-4" />
                Run Workflow
              </button>
            )}
          </div>
        </div>
        <p className="text-white/40 text-sm mb-8">
          Build a custom video creation pipeline. Add steps, configure, and execute.
        </p>

        {/* Preset Workflows */}
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">Presets</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {PRESET_WORKFLOWS.map((preset) => (
              <button
                key={preset.name}
                onClick={() => loadPreset(preset)}
                className="text-left p-4 rounded-xl border border-white/10 bg-white/[0.02] hover:border-indigo-500/30 hover:bg-indigo-500/5 transition-all"
              >
                <h3 className="font-medium text-white/80 text-sm mb-1">{preset.name}</h3>
                <p className="text-xs text-white/30">{preset.description}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Workflow Pipeline */}
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-white/50 uppercase tracking-wider mb-3">Pipeline</h2>

          {nodes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-white/[0.01] p-12 text-center">
              <Workflow className="w-12 h-12 text-white/10 mx-auto mb-4" />
              <p className="text-white/40 mb-2">No steps added yet</p>
              <p className="text-white/25 text-sm mb-4">Choose a preset above or add steps manually</p>
            </div>
          ) : (
            <div className="space-y-2">
              {nodes.map((node, i) => {
                const nodeType = NODE_TYPES.find((n) => n.id === node.type);
                if (!nodeType) return null;
                const Icon = nodeType.icon;
                return (
                  <div key={node.id}>
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className={`group flex items-center gap-4 p-4 rounded-xl border ${nodeType.color} transition-all`}
                    >
                      <GripVertical className="w-4 h-4 text-white/20 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab" />
                      <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1">
                        <span className="text-sm font-medium text-white/80">{node.label}</span>
                        <span className="text-xs text-white/30 ml-3">Step {i + 1}</span>
                      </div>
                      <button
                        onClick={() => removeNode(node.id)}
                        className="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                    {i < nodes.length - 1 && (
                      <div className="flex justify-center py-1">
                        <ArrowRight className="w-4 h-4 text-white/15 rotate-90" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Add Step */}
        <div className="relative">
          <button
            onClick={() => setShowAddMenu(!showAddMenu)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-white/20 text-white/40 hover:border-white/30 hover:text-white/60 hover:bg-white/5 transition-all w-full justify-center text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Step
            <ChevronDown className={`w-4 h-4 transition-transform ${showAddMenu ? 'rotate-180' : ''}`} />
          </button>

          {showAddMenu && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute z-10 left-0 right-0 mt-2 p-3 rounded-xl border border-white/10 bg-[#0f0f14] shadow-2xl grid grid-cols-2 md:grid-cols-4 gap-2"
            >
              {NODE_TYPES.map((nt) => {
                const Icon = nt.icon;
                return (
                  <button
                    key={nt.id}
                    onClick={() => addNode(nt.id)}
                    className="flex items-center gap-2 p-3 rounded-lg hover:bg-white/5 transition-all text-left"
                  >
                    <Icon className="w-4 h-4 text-white/50" />
                    <span className="text-xs text-white/60">{nt.label}</span>
                  </button>
                );
              })}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
