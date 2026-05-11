import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { motion } from 'motion/react';
import {
  FolderOpen, Plus, Trash2, Clock, Film, Loader2,
} from 'lucide-react';
import { projectsApi } from '@/services/api';

export default function ProjectsPage() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setIsLoading(true);
    try {
      const data = await projectsApi.list();
      setProjects(data || []);
    } catch (e) {
      console.error('Failed to load projects:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await projectsApi.delete(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch (e) {
      console.error('Failed to delete project:', e);
    }
  };

  const statusColors: Record<string, string> = {
    draft: 'text-white/40 bg-white/5',
    storyboarding: 'text-blue-300 bg-blue-500/10',
    generating: 'text-purple-300 bg-purple-500/10',
    ready: 'text-green-300 bg-green-500/10',
    exported: 'text-cyan-300 bg-cyan-500/10',
  };

  return (
    <div className="min-h-screen pt-20 px-6 pb-24">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <FolderOpen className="w-6 h-6 text-green-400" />
            <h1 className="text-2xl font-bold">My Projects</h1>
          </div>
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-blue-500/30 text-blue-300 hover:bg-blue-500/30 transition-all text-sm"
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-green-400 animate-spin" />
          </div>
        )}

        {/* Empty */}
        {!isLoading && projects.length === 0 && (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-12 text-center">
            <FolderOpen className="w-12 h-12 text-white/10 mx-auto mb-4" />
            <p className="text-white/50 text-lg mb-2">No projects yet</p>
            <p className="text-white/30 text-sm mb-6">Create your first AI-directed video</p>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 text-white font-medium"
            >
              Create Project
            </button>
          </div>
        )}

        {/* Project List */}
        {!isLoading && projects.length > 0 && (
          <div className="space-y-3">
            {projects.map((project, i) => (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => navigate(`/project/${project.id}/storyboard`)}
                className="group flex items-center gap-4 p-4 rounded-xl border border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04] cursor-pointer transition-all"
              >
                {/* Thumbnail */}
                <div className="w-16 h-10 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
                  {project.thumbnail_url ? (
                    <img src={project.thumbnail_url} alt="" className="w-full h-full object-cover rounded-lg" />
                  ) : (
                    <Film className="w-5 h-5 text-white/15" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-white/80 truncate">{project.name}</h3>
                  <div className="flex items-center gap-3 mt-1 text-xs text-white/30">
                    <span>{project.aspect_ratio}</span>
                    <span>{project.target_duration}s</span>
                    {project.shot_count > 0 && <span>{project.shot_count} shots</span>}
                  </div>
                </div>

                {/* Status */}
                <span className={`px-2.5 py-1 rounded-md text-xs ${statusColors[project.status] || statusColors.draft}`}>
                  {project.status}
                </span>

                {/* Time */}
                <div className="flex items-center gap-1 text-xs text-white/20">
                  <Clock className="w-3 h-3" />
                  {project.created_at ? new Date(project.created_at).toLocaleDateString() : ''}
                </div>

                {/* Delete */}
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(project.id); }}
                  className="p-2 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
