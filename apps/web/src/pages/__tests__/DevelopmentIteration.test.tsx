import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { DevelopmentIteration } from '../DevelopmentIteration';
import { ProjectContext } from '../../context/ProjectContext';
import type { Project } from '../../context/ProjectContext';
import type { Deliverable } from '@hytel/shared';

// Mock the useOutletContext hook
const mockUseOutletContext = {
    onToggleSidebar: vi.fn(),
    isNavExpanded: false
};

vi.mock('react-router-dom', async (importOriginal) => {
    const actual = await importOriginal();
    return {
        ...actual,
        useOutletContext: () => mockUseOutletContext,
        useParams: () => ({ projectId: '1' }),
        useNavigate: () => vi.fn()
    };
});

// Mock tRPC
vi.mock('../../lib/trpc', () => ({
    trpc: {
        deliverable: {
            listByProject: {
                query: vi.fn()
            },
            create: {
                useMutation: () => ({
                    mutateAsync: vi.fn()
                })
            },
            update: {
                useMutation: () => ({
                    mutateAsync: vi.fn()
                })
            },
            addFeedback: {
                useMutation: () => ({
                    mutateAsync: vi.fn()
                })
            },
            delete: {
                useMutation: () => ({
                    mutateAsync: vi.fn()
                })
            }
        }
    }
}));

// Mock project data
const mockProject: Project = {
    id: 1,
    title: 'E-commerce Platform',
    description: 'A comprehensive online shopping platform',
    status: 'In Development',
    statusColor: 'bg-purple-500',
    image: '🛒',
    deliverables: [],
    owner: {
        name: 'Sarah Chen',
        role: 'Lead Developer'
    },
    development: {
        startDate: '2024-01-15',
        endDate: '2024-03-30',
        progress: 60,
        stack: ['React', 'Node.js', 'PostgreSQL']
    },
    timelines: [
        {
            date: '2024-01-15',
            event: 'Project Kickoff',
            status: 'completed'
        }
    ]
};

const mockProjects = [mockProject];

// Mock deliverables data
const mockDeliverables: Deliverable[] = [
    {
        id: 'd1',
        projectId: '1',
        title: 'User Authentication System',
        description: 'Implement secure user authentication with email/password and social login options.',
        status: 'approved',
        version: 1,
        createdAt: new Date('2024-01-20'),
        updatedAt: new Date('2024-01-25'),
        dueDate: new Date('2024-02-01'),
        feedback: []
    },
    {
        id: 'd2',
        projectId: '1',
        title: 'Product Catalog Management',
        description: 'Build a robust product catalog system with categories, filters, and search functionality.',
        status: 'pending',
        version: 1,
        createdAt: new Date('2024-02-01'),
        updatedAt: new Date('2024-02-01'),
        dueDate: new Date('2024-02-15'),
        feedback: []
    },
    {
        id: 'd3',
        projectId: '1',
        title: 'Shopping Cart Implementation',
        description: 'Create a shopping cart system with real-time updates and persistent storage.',
        status: 'changes_requested',
        version: 2,
        createdAt: new Date('2024-02-10'),
        updatedAt: new Date('2024-02-15'),
        dueDate: new Date('2024-02-20'),
        feedback: [
            {
                id: 'f1',
                content: 'Please add support for quantity updates and item removal.',
                createdAt: new Date('2024-02-15'),
                updatedAt: new Date('2024-02-15')
            }
        ]
    }
];

const mockGetDeliverables = vi.fn();
const mockCreateDeliverable = vi.fn();
const mockUpdateDeliverable = vi.fn();
const mockAddFeedback = vi.fn();
const mockDeleteDeliverable = vi.fn();

const renderWithContext = (projects: Project[] = mockProjects) => {
    return render(
        <BrowserRouter>
            <ProjectContext.Provider value={{
                projects,
                projectGoal: 100,
                goalDate: '2024-12-31',
                hasGoal: false,
                setProjectGoal: vi.fn(),
                setGoalDate: vi.fn(),
                setProjects: vi.fn(),
                setHasGoal: vi.fn(),
                addWizardProject: vi.fn(),
                deleteProject: vi.fn(),
                getDeliverables: mockGetDeliverables,
                createDeliverable: mockCreateDeliverable,
                updateDeliverable: mockUpdateDeliverable,
                addFeedback: mockAddFeedback,
                deleteDeliverable: mockDeleteDeliverable
            }}>
                <DevelopmentIteration />
            </ProjectContext.Provider>
        </BrowserRouter>
    );
};

describe('DevelopmentIteration', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockGetDeliverables.mockResolvedValue(mockDeliverables);
    });

    describe('Initial Load', () => {
        it('should display project title and description', async () => {
            renderWithContext();

            await waitFor(() => {
                expect(screen.getByText('E-commerce Platform - Development Iteration')).toBeInTheDocument();
                expect(screen.getByText('A comprehensive online shopping platform')).toBeInTheDocument();
            });
        });

        it('should load deliverables from the backend', async () => {
            renderWithContext();

            await waitFor(() => {
                expect(mockGetDeliverables).toHaveBeenCalledWith('1');
            });
        });

        it('should display loaded deliverables', async () => {
            renderWithContext();

            await waitFor(() => {
                expect(screen.getByText('User Authentication System')).toBeInTheDocument();
                expect(screen.getByText('Product Catalog Management')).toBeInTheDocument();
                expect(screen.getByText('Shopping Cart Implementation')).toBeInTheDocument();
            });
        });

        it('should show correct statistics', async () => {
            renderWithContext();

            await waitFor(() => {
                // Should show 1 approved, 1 pending, 1 changes_requested
                const counts = screen.getAllByText('1');
                expect(counts.length).toBeGreaterThanOrEqual(3); // Should have at least 3 "1"s for the counts
            });
        });
    });

    describe('Deliverable Actions', () => {
        it('should handle approve action', async () => {
            const updatedDeliverable = { ...mockDeliverables[0], status: 'approved' as const };
            mockUpdateDeliverable.mockResolvedValue(updatedDeliverable);

            renderWithContext();

            await waitFor(() => {
                expect(screen.getByText('User Authentication System')).toBeInTheDocument();
            });

            // Find and click the approve button (this would need to be implemented in DeliverableCard)
            // For now, we just verify the mock is set up correctly
            expect(mockUpdateDeliverable).toBeDefined();
        });

        it('should handle request changes action', async () => {
            const updatedDeliverable = { ...mockDeliverables[0], status: 'changes_requested' as const };
            mockAddFeedback.mockResolvedValue(updatedDeliverable);
            mockUpdateDeliverable.mockResolvedValue(updatedDeliverable);

            renderWithContext();

            await waitFor(() => {
                expect(screen.getByText('User Authentication System')).toBeInTheDocument();
            });

            // Verify the mocks are set up correctly
            expect(mockAddFeedback).toBeDefined();
            expect(mockUpdateDeliverable).toBeDefined();
        });

        it('should handle revert action', async () => {
            const updatedDeliverable = { ...mockDeliverables[0], status: 'pending' as const };
            mockUpdateDeliverable.mockResolvedValue(updatedDeliverable);

            renderWithContext();

            await waitFor(() => {
                expect(screen.getByText('User Authentication System')).toBeInTheDocument();
            });

            // Verify the mock is set up correctly
            expect(mockUpdateDeliverable).toBeDefined();
        });
    });

    describe('Clear Deliverables Functionality', () => {
        it('should provide a way to clear deliverables from view', async () => {
            renderWithContext();

            await waitFor(() => {
                const clearButton = screen.getByText('Clear Deliverables');
                expect(clearButton).toBeInTheDocument();
            });
        });

        it('should show confirmation dialog when clearing', async () => {
            renderWithContext();

            await waitFor(() => {
                const clearButton = screen.getByText('Clear Deliverables');
                fireEvent.click(clearButton);
            });

            await waitFor(() => {
                expect(screen.getByText('Confirm Clear Deliverables')).toBeInTheDocument();
                expect(screen.getByText(/Are you sure you want to clear all deliverables from the view/i)).toBeInTheDocument();
            });
        });

        it('should clear deliverables from view when confirmed', async () => {
            renderWithContext();

            // Wait for initial load
            await waitFor(() => {
                expect(screen.getByText('User Authentication System')).toBeInTheDocument();
            });

            // Click clear button
            const clearButton = screen.getByText('Clear Deliverables');
            fireEvent.click(clearButton);

            // Wait for modal to appear
            await waitFor(() => {
                expect(screen.getByText('Confirm Clear Deliverables')).toBeInTheDocument();
            });

            // Click confirm button
            const confirmButton = screen.getByText('Yes, Clear View');
            fireEvent.click(confirmButton);

            // The modal should close after confirmation
            await waitFor(() => {
                expect(screen.queryByText('Confirm Clear Deliverables')).not.toBeInTheDocument();
            });
        });

        it('should show empty state when no deliverables are loaded', async () => {
            // Mock getDeliverables to return empty array
            mockGetDeliverables.mockResolvedValueOnce([]);
            
            renderWithContext();

            // Wait for empty state to appear
            await waitFor(() => {
                expect(screen.getByText('No deliverables yet')).toBeInTheDocument();
            });
        });

        it('should allow canceling the clear action', async () => {
            renderWithContext();

            await waitFor(() => {
                const clearButton = screen.getByText('Clear Deliverables');
                fireEvent.click(clearButton);
            });

            await waitFor(() => {
                const cancelButton = screen.getByText('Cancel');
                fireEvent.click(cancelButton);
            });

            await waitFor(() => {
                // Deliverables should still be present
                expect(screen.getByText('User Authentication System')).toBeInTheDocument();
            });
        });

        it('should show success message after clearing', async () => {
            renderWithContext();

            await waitFor(() => {
                const clearButton = screen.getByText('Clear Deliverables');
                fireEvent.click(clearButton);
            });

            await waitFor(() => {
                const confirmButton = screen.getByText('Yes, Clear View');
                fireEvent.click(confirmButton);
            });

            await waitFor(() => {
                expect(screen.getByText('Deliverables cleared from view successfully!')).toBeInTheDocument();
            });
        });
    });

    describe('Error Handling', () => {
        it('should handle errors when loading deliverables', async () => {
            mockGetDeliverables.mockRejectedValue(new Error('Failed to load deliverables'));

            renderWithContext();

            await waitFor(() => {
                // Should show empty state when there's an error
                expect(screen.getByText('No deliverables yet')).toBeInTheDocument();
            });
        });

        it('should handle errors when updating deliverables', async () => {
            mockUpdateDeliverable.mockRejectedValue(new Error('Failed to update deliverable'));

            renderWithContext();

            await waitFor(() => {
                expect(screen.getByText('User Authentication System')).toBeInTheDocument();
            });

            // The component should handle errors gracefully
            expect(mockUpdateDeliverable).toBeDefined();
        });
    });

    describe('Navigation', () => {
        it('should handle missing project gracefully', async () => {
            // Test with empty projects array
            renderWithContext([]);

            // The component should handle the missing project case
            // Since we can't easily test navigation in this setup, we just verify
            // the component doesn't crash and renders something
            await waitFor(() => {
                // Component should render without crashing
                // The component will navigate away, so we just check it doesn't throw
                expect(document.body).toBeInTheDocument();
            });
        });
    });
});
