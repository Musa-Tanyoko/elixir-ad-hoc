import { Routes, Route } from 'react-router-dom';
import { AdminRoute } from './components/AdminRoute';
import { AdminPublicRoute } from './components/AdminPublicRoute';
import { AuthenticatedLayout } from './components/AuthenticatedLayout';
import { PublicRoute } from './components/PublicRoute';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminLayout } from './components/admin/AdminLayout';
import AdminLanding from './pages/admin/AdminLanding';
import ProjectDetailPage from './pages/admin/ProjectDetailPage';
import ProjectsPanel from './pages/admin/ProjectsPanel';
import DesignerBox from './pages/admin/DesignerBox';
import FeedbackHub from './pages/admin/FeedbackHub';
import ContactCenter from './pages/admin/ContactCenter';
import AnalyticsPanel from './pages/admin/AnalyticsPanel';
import TeamPanel from './pages/admin/TeamPanel';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';
import { ClientDashboard } from './pages/ClientDashboard';
import DevelopmentPage from './pages/DevelopmentPage';
import { DevelopmentIteration } from './pages/DevelopmentIteration';
import ProjectDetailView from './pages/ProjectDetailView';
import HomePage from './pages/HomePage';
import { WizardRouter } from './pages/wizard/index.tsx';

function App() {
    return (
        <Routes>
            {/* Public Routes - redirect authenticated users to home */}
            <Route path="/" element={
                <PublicRoute>
                    <LandingPage />
                </PublicRoute>
            } />

            {/* Auth Routes - redirect authenticated users to home */}
            <Route path="/login" element={
                <AdminPublicRoute>
                    <LoginPage />
                </AdminPublicRoute>
            } />
            <Route path="/signup" element={
                <PublicRoute>
                    <SignupPage />
                </PublicRoute>
            } />

            {/* Protected Client Routes - redirect unauthenticated users to landing page */}
            <Route element={<AuthenticatedLayout />}>
                <Route index path="/home" element={
                    <ProtectedRoute>
                        <HomePage />
                    </ProtectedRoute>
                } />
                <Route path="/dashboard" element={
                    <ProtectedRoute>
                        <ClientDashboard />
                    </ProtectedRoute>
                } />
                <Route path="/development" element={
                    <ProtectedRoute>
                        <DevelopmentPage />
                    </ProtectedRoute>
                } />
                <Route path="/development-iteration/:projectId" element={
                    <ProtectedRoute>
                        <DevelopmentIteration />
                    </ProtectedRoute>
                } />
                <Route path="/project/:id" element={
                    <ProtectedRoute>
                        <ProjectDetailView />
                    </ProtectedRoute>
                } />
                <Route path="/wizard/*" element={
                    <ProtectedRoute>
                        <WizardRouter />
                    </ProtectedRoute>
                } />
            </Route>

            {/* Admin Routes */}
            <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
                <Route index element={<AdminLanding />} />
                <Route path="projects" element={<ProjectsPanel />} />
                <Route path="projects/:projectId" element={<ProjectDetailPage />} />
                <Route path="design" element={<DesignerBox />} />
                <Route path="feedback" element={<FeedbackHub />} />
                <Route path="contact" element={<ContactCenter />} />
                <Route path="analytics" element={<AnalyticsPanel />} />
                <Route path="team" element={<TeamPanel />} />
            </Route>
        </Routes>
    );
}

export default App;