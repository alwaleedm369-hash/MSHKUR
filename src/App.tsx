import { Layout, Shell } from '@/shared/components/Layout';
import { I18nProvider } from '@/core/i18n';
import { AppStateProvider } from '@/core/store';
import Home from '@/pages/Home';
import ChatCenter from '@/pages/chat/ChatCenter';
import PhotoStudio from '@/apps/photo-studio/PhotoStudio';
import AgentNetwork from '@/pages/agents/AgentNetwork';
import TasksCenter from '@/pages/tasks/TasksCenter';
import AdStudio from '@/pages/ads/AdStudio';
import ShowroomSuite from '@/pages/showroom/ShowroomSuite';
import ConnectCenter from '@/pages/connect/ConnectCenter';
import MapsPage from '@/pages/maps/MapsPage';
import AdminConsole from '@/pages/admin/AdminConsole';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';

export default function App() {
  return (
    <I18nProvider>
      <AppStateProvider>
        <Layout>
          <HashRouter>
            <Shell>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/photos" element={<PhotoStudio />} />
                <Route path="/video" element={<Home />} />
                <Route path="/chat" element={<ChatCenter />} />
                <Route path="/agents" element={<AgentNetwork />} />
                <Route path="/tasks" element={<TasksCenter />} />
                <Route path="/ads" element={<AdStudio />} />
                <Route path="/showroom" element={<ShowroomSuite />} />
                <Route path="/connect" element={<ConnectCenter />} />
                <Route path="/maps" element={<MapsPage />} />
                <Route path="/admin" element={<AdminConsole />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Shell>
          </HashRouter>
        </Layout>
      </AppStateProvider>
    </I18nProvider>
  );
}