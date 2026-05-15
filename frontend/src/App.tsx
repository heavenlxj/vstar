import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { Navigation } from '@/components/Navigation';
import { ToastViewport } from '@/design/atoms';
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
      <div className="relative min-h-screen overflow-hidden">
        {/* Ambient cinematic glows — colors mirror palette.accent / accentViolet / accentCyan in design/tokens.ts */}
        <div className="fixed inset-0 z-0">
          <div className="absolute top-1/4 left-1/3 w-[800px] h-[800px] bg-[color:rgb(91_141_239_/_0.10)] rounded-full blur-[150px]" />
          <div className="absolute bottom-1/4 right-1/3 w-[600px] h-[600px] bg-[color:rgb(158_107_240_/_0.10)] rounded-full blur-[150px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-[color:rgb(77_200_224_/_0.06)] rounded-full blur-[120px]" />
        </div>

        {/* Navigation */}
        <Navigation />

        {/* Routes — `/workflow` stays mounted regardless of nav visibility so
            deep links keep working when feature flag is off. */}
        <main className="relative z-10">
          <Routes>
            <Route path="/" element={<CreatePage />} />
            <Route path="/create" element={<CreatePage />} />
            <Route path="/storyboard" element={<Navigate to="/projects" replace />} />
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

        {/* Global toast viewport — fixed bottom-right, portal-free. */}
        <ToastViewport />
      </div>
    </BrowserRouter>
  );
}
