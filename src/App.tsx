import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { LandingPage } from './pages/LandingPage';
import { Dashboard } from './pages/Dashboard';
import { StartupDetail } from './pages/StartupDetail';
import { Comms } from './pages/Comms';
import { Settings } from './pages/Settings';
import { Auth } from './pages/Auth';
import { Legal } from './pages/Legal';
import { Admin } from './pages/Admin';
import { LoadingScreen } from './components/LoadingScreen';
import { NewStartupModal } from './components/NewStartupModal';

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const [isNewStartupOpen, setIsNewStartupOpen] = useState(false);

  // Landing page has its own specialized hero header
  const isLandingPage = location.pathname === '/';
  const isAuthPage = location.pathname === '/auth';
  const isAdminPage = location.pathname === '/admin';

  return (
    <div className="min-h-screen text-[#191919] dark:text-[#EDEDEC] transition-colors duration-200 flex flex-col">
      {!isLandingPage && !isAuthPage && !isAdminPage && (
        <Navbar onOpenNewStartup={() => setIsNewStartupOpen(true)} />
      )}

      <main className="flex-1">{children}</main>

      <NewStartupModal
        isOpen={isNewStartupOpen}
        onClose={() => setIsNewStartupOpen(false)}
      />
    </div>
  );
};

export const AppContent: React.FC = () => {
  const { authReady, isAuthenticated } = useApp();
  const location = useLocation();

  const publicRoutes = ['/', '/auth', '/terms', '/privacy', '/admin'];
  const isPublicRoute = publicRoutes.includes(location.pathname);

  if (!isPublicRoute && isAuthenticated && !authReady) return <LoadingScreen />;

  return (
    <AppLayout>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/terms" element={<Legal type="terms" />} />
        <Route path="/privacy" element={<Legal type="privacy" />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/startups/:id" element={<StartupDetail />} />
        <Route path="/comms" element={<Comms />} />
        {/* Backward compatibility for team route */}
        <Route path="/team" element={<Navigate to="/comms" replace />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppLayout>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </BrowserRouter>
  );
};

export default App;
