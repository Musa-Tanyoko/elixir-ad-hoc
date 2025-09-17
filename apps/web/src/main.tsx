import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { trpc, trpcClient } from './lib/trpc';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { ProjectProvider } from './context/ProjectContext';
import './index.css';
import './styles/scrollbar.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>
        {/* @ts-ignore */}
        <trpc.Provider client={trpcClient} queryClient={new QueryClient()}>
            <QueryClientProvider client={new QueryClient()}>
                <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                    <AuthProvider>
                        <AdminAuthProvider>
                            <ProjectProvider>
                                <App />
                            </ProjectProvider>
                        </AdminAuthProvider>
                    </AuthProvider>
                </BrowserRouter>
            </QueryClientProvider>
        {/* @ts-ignore */}
        </trpc.Provider>
    </React.StrictMode>
);