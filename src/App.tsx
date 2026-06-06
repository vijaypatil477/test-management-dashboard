import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CreateEditTestPage from './pages/CreateEditTestPage';
import AddQuestionsPage from './pages/AddQuestionsPage';
import PreviewPublishPage from './pages/PreviewPublishPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="tests/create" element={<CreateEditTestPage />} />
        <Route path="tests/:id/edit" element={<CreateEditTestPage />} />
        <Route path="tests/:id/questions" element={<AddQuestionsPage />} />
        <Route path="tests/:id/preview" element={<PreviewPublishPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
