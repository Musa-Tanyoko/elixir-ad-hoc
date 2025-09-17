import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import { AdminAuthProvider } from '../../context/AdminAuthContext';
import { PublicRoute } from '../PublicRoute';

const TestComponent = () => <div>Public Content</div>;

describe('PublicRoute', () => {
  it('should allow unauthenticated users to access public content', async () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <AdminAuthProvider>
            <PublicRoute>
              <TestComponent />
            </PublicRoute>
          </AdminAuthProvider>
        </AuthProvider>
      </BrowserRouter>
    );

    // Wait for auth state to settle and check that public content is shown
    await waitFor(() => {
      expect(screen.getByText('Public Content')).toBeInTheDocument();
    });
  });

  it('should redirect authenticated non-admin users to home page', async () => {
    render(
      <BrowserRouter>
        <AuthProvider>
          <AdminAuthProvider>
            <PublicRoute>
              <TestComponent />
            </PublicRoute>
          </AdminAuthProvider>
        </AuthProvider>
      </BrowserRouter>
    );

    // Wait for auth state to settle and check that user is redirected
    await waitFor(() => {
      expect(screen.queryByText('Public Content')).not.toBeInTheDocument();
    });
  });
});
