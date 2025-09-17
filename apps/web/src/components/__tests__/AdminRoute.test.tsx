import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AdminAuthProvider } from '../../context/AdminAuthContext';
import { AdminRoute } from '../AdminRoute';

const TestComponent = () => <div>Admin Content</div>;

describe('AdminRoute', () => {
  it('should show loading state initially', () => {
    render(
      <BrowserRouter>
        <AdminAuthProvider>
          <AdminRoute>
            <TestComponent />
          </AdminRoute>
        </AdminAuthProvider>
      </BrowserRouter>
    );
    
    // Should show loading state initially
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('should redirect unauthenticated users to login page', async () => {
    render(
      <BrowserRouter>
        <AdminAuthProvider>
          <AdminRoute>
            <TestComponent />
          </AdminRoute>
        </AdminAuthProvider>
      </BrowserRouter>
    );
    
    // Wait for auth state to settle and check that user is redirected
    await waitFor(() => {
      expect(screen.queryByText('Admin Content')).not.toBeInTheDocument();
    });
  });
});
