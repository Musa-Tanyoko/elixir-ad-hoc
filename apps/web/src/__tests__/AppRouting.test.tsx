import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { AdminAuthProvider } from '../context/AdminAuthContext';
import App from '../App';

// Mock the admin components to avoid complex dependencies
vi.mock('../pages/admin/AdminLanding', () => ({
  default: () => <div>Admin Landing</div>
}));

vi.mock('../pages/admin/ProjectsPanel', () => ({
  default: () => <div>Projects Panel</div>
}));

vi.mock('../pages/admin/ProjectDetailPage', () => ({
  default: () => <div>Project Detail Page</div>
}));

vi.mock('../pages/admin/DesignerBox', () => ({
  default: () => <div>Designer Box</div>
}));

vi.mock('../pages/admin/FeedbackHub', () => ({
  default: () => <div>Feedback Hub</div>
}));

vi.mock('../pages/admin/ContactCenter', () => ({
  default: () => <div>Contact Center</div>
}));

vi.mock('../pages/admin/AnalyticsPanel', () => ({
  default: () => <div>Analytics Panel</div>
}));

vi.mock('../pages/admin/TeamPanel', () => ({
  default: () => <div>Team Panel</div>
}));

vi.mock('../components/admin/AdminLayout', () => ({
  AdminLayout: ({ children }: { children: React.ReactNode }) => <div>Admin Layout: {children}</div>
}));

const renderApp = (initialPath = '/') => {
  window.history.pushState({}, '', initialPath);
  return render(
    <BrowserRouter>
      <AuthProvider>
        <AdminAuthProvider>
          <App />
        </AdminAuthProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

describe('App Routing Integration', () => {
  it('should show landing page for unauthenticated users at root', async () => {
    renderApp('/');
    
    await waitFor(() => {
      expect(screen.getByText('HYTEL ELIXIR')).toBeInTheDocument();
    });
  });

  it('should show login page for unauthenticated users at /login', async () => {
    renderApp('/login');
    
    await waitFor(() => {
      expect(screen.getByText('Sign in')).toBeInTheDocument();
    });
  });

  it('should show signup page for unauthenticated users at /signup', async () => {
    renderApp('/signup');
    
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Create Account' })).toBeInTheDocument();
    });
  });

  it('should redirect unauthenticated users from protected routes to landing page', async () => {
    renderApp('/wizard/1');
    
    await waitFor(() => {
      expect(screen.getByText('HYTEL ELIXIR')).toBeInTheDocument();
    });
  });

  it('should redirect unauthenticated users from /home to landing page', async () => {
    renderApp('/home');
    
    await waitFor(() => {
      expect(screen.getByText('HYTEL ELIXIR')).toBeInTheDocument();
    });
  });
});
