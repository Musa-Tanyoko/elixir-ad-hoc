import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { ProjectProvider, useProjectContext } from '../ProjectContext';
import { trpc } from '../../lib/trpc';

// Mock tRPC
vi.mock('../../lib/trpc', () => ({
  trpc: {
    project: {
      list: {
        useQuery: vi.fn(() => ({
          data: [
            {
              id: 'project-1',
              name: 'Test Project 1', // Should be 'name', not 'title'
              description: 'Test description 1',
              status: 'pending',
              clientId: 'client-1',
              clientName: 'Test Client 1',
              createdAt: new Date('2024-01-01'),
              updatedAt: new Date('2024-01-01'),
              requirements: [],
              priority: 'medium',
            },
            {
              id: 'project-2',
              name: 'Test Project 2',
              description: 'Test description 2',
              status: 'in_development',
              clientId: 'client-2',
              clientName: 'Test Client 2',
              createdAt: new Date('2024-01-02'),
              updatedAt: new Date('2024-01-02'),
              requirements: [],
              priority: 'high',
            },
          ],
          isLoading: false,
        })),
      },
    },
    deliverable: {
      create: { useMutation: vi.fn(() => ({ mutateAsync: vi.fn() })) },
      update: { useMutation: vi.fn(() => ({ mutateAsync: vi.fn() })) },
      addFeedback: { useMutation: vi.fn(() => ({ mutateAsync: vi.fn() })) },
      delete: { useMutation: vi.fn(() => ({ mutateAsync: vi.fn() })) },
    },
  },
}));

describe('ProjectContext', () => {
  it('should transform backend projects to use name field', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ProjectProvider>{children}</ProjectProvider>
    );

    const { result } = renderHook(() => useProjectContext(), { wrapper });

    // Wait for projects to be loaded
    expect(result.current.projects).toHaveLength(2);
    
    // Verify projects use 'name' field instead of 'title'
    expect(result.current.projects[0].name).toBe('Test Project 1');
    expect(result.current.projects[1].name).toBe('Test Project 2');
    
    // Verify no 'title' field exists
    expect(result.current.projects[0]).not.toHaveProperty('title');
    expect(result.current.projects[1]).not.toHaveProperty('title');
  });

  it('should handle projects without name field gracefully', () => {
    // Mock tRPC to return project without name
    vi.mocked(trpc.project.list.useQuery).mockReturnValue({
      data: [
        {
          id: 'project-1',
          // No name field
          description: 'Test description',
          status: 'pending',
          clientId: 'client-1',
          clientName: 'Test Client',
          createdAt: new Date('2024-01-01'),
          updatedAt: new Date('2024-01-01'),
          requirements: [],
          priority: 'medium',
        },
      ],
      isLoading: false,
    } as any);

    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ProjectProvider>{children}</ProjectProvider>
    );

    const { result } = renderHook(() => useProjectContext(), { wrapper });

    // Should fallback to 'Untitled Project'
    expect(result.current.projects[0].name).toBe('Untitled Project');
  });

  it('should add wizard project with name field', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <ProjectProvider>{children}</ProjectProvider>
    );

    const { result } = renderHook(() => useProjectContext(), { wrapper });

    const wizardProject = {
      name: 'New Wizard Project', // Should be 'name', not 'title'
      description: 'New project description',
      status: 'pending',
      statusColor: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
      image: '🚀',
      deliverables: [],
      owner: {
        name: 'Current User',
        role: 'Project Owner',
      },
      development: {
        startDate: '2024-01-01',
        endDate: '2024-06-01',
        progress: 0,
        stack: ['Wizard Generated'],
      },
      timelines: [],
    };

    result.current.addWizardProject(wizardProject);

    // Verify the project was added with 'name' field
    const addedProject = result.current.projects.find(p => p.name === 'New Wizard Project');
    expect(addedProject).toBeDefined();
    expect(addedProject?.name).toBe('New Wizard Project');
    expect(addedProject).not.toHaveProperty('title');
  });
});
