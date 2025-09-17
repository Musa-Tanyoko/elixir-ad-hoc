import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AdminAuthProvider } from '../../context/AdminAuthContext';
import { AdminPublicRoute } from '../AdminPublicRoute';

const TestComponent = () => <div>Admin Public Content</div>;

describe('AdminPublicRoute', () => {
  it('should allow unauthenticated users to access admin public content', async () => {
    render(
      <BrowserRouter>
        <AdminAuthProvider>
          <AdminPublicRoute>
            <TestComponent />
          </AdminPublicRoute>
        </AdminAuthProvider>
      </BrowserRouter>
    );

    // Wait for auth state to settle and check that public content is shown
    await waitFor(() => {
      expect(screen.getByText('Admin Public Content')).toBeInTheDocument();
    });
  });

  it('should redirect authenticated admin users to admin dashboard', async () => {
    render(
      <BrowserRouter>
        <AdminAuthProvider>
          <AdminPublicRoute>
            <TestComponent />
          </AdminPublicRoute>
        </AdminAuthProvider>
      </BrowserRouter>
    );

    // Wait for auth state to settle and check that user is redirected
    await waitFor(() => {
      expect(screen.queryByText('Admin Public Content')).not.toBeInTheDocument();
    });
  });
});
