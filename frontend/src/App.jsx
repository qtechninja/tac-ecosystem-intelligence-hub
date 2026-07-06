import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import { ToastProvider } from './components/ui/Toast';
import DashboardPage from './pages/DashboardPage';
import ActivationPage from './pages/ActivationPage';
import SeedingPage from './pages/SeedingPage';
import PortfolioPage from './pages/PortfolioPage';
import InsightsPage from './pages/InsightsPage';
import ChatPage from './pages/ChatPage';

export default function App() {
  return (
    <ToastProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/activation" element={<ActivationPage />} />
          <Route path="/seeding" element={<SeedingPage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/chat" element={<ChatPage />} />
        </Routes>
      </Layout>
    </ToastProvider>
  );
}
