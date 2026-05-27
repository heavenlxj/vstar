import { BrowserRouter, Routes, Route } from 'react-router';
import { AuthProvider } from '@/contexts/AuthContext';
import { AuthModal } from '@/components/AuthModal';
import { Navigation } from '@/components/Navigation';
import LandingPage from '@/pages/LandingPage';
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
      <div className="relative min-h-screen overflow-hidden cinematic-ambient">
        <Navigation />
        <AuthModal />

        <main className="relative z-10">
          <Routes>
            <Route path="/" element={<LandingPage />} />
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
