import { BrowserRouter, Routes, Route } from 'react-router';
import { AuthProvider } from '@/contexts/AuthContext';
import { AuthModal } from '@/components/AuthModal';
import { Navigation } from '@/components/Navigation';
import CreatePage from '@/pages/CreatePage';
import StoryboardPage from '@/pages/StoryboardPage';
import CharactersPage from '@/pages/CharactersPage';
import EditorPage from '@/pages/EditorPage';
import TemplatesPage from '@/pages/TemplatesPage';
import ProjectsPage from '@/pages/ProjectsPage';
import WorkflowPage from '@/pages/WorkflowPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
      <div className="relative min-h-screen overflow-hidden">
        {/* Background Effects */}
        <div className="fixed inset-0 z-0">
          <div className="absolute top-1/4 left-1/3 w-[800px] h-[800px] bg-blue-600/8 rounded-full blur-[150px]" />
          <div className="absolute bottom-1/4 right-1/3 w-[600px] h-[600px] bg-purple-600/8 rounded-full blur-[150px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-cyan-600/5 rounded-full blur-[120px]" />
        </div>

        {/* Navigation */}
        <Navigation />
        <AuthModal />

        {/* Routes */}
        <main className="relative z-10">
          <Routes>
            <Route path="/" element={<CreatePage />} />
            <Route path="/create" element={<CreatePage />} />
            <Route path="/storyboard" element={<StoryboardPage />} />
            <Route path="/project/:id/storyboard" element={<StoryboardPage />} />
            <Route path="/characters" element={<CharactersPage />} />
            <Route path="/project/:id/characters" element={<CharactersPage />} />
            <Route path="/editor" element={<EditorPage />} />
            <Route path="/project/:id/editor" element={<EditorPage />} />
            <Route path="/templates" element={<TemplatesPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/workflow" element={<WorkflowPage />} />
          </Routes>
        </main>
      </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
