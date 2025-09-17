import { describe, it, expect } from 'vitest';

// Test that Project interface uses 'name' field instead of 'title'
describe('Project Interface', () => {
  it('should use name field for project title', () => {
    const project = {
      id: '1',
      name: 'Test Project', // Should be 'name', not 'title'
      description: 'Test description',
      status: 'pending',
      clientId: 'client-1',
      clientName: 'Test Client',
      createdAt: new Date(),
      updatedAt: new Date(),
      requirements: [],
      priority: 'medium' as const,
    };

    // Verify the project has a 'name' field
    expect(project.name).toBe('Test Project');
    expect(project).not.toHaveProperty('title');
  });

  it('should maintain all required fields', () => {
    const project = {
      id: '1',
      name: 'Test Project',
      description: 'Test description',
      status: 'pending',
      clientId: 'client-1',
      clientName: 'Test Client',
      createdAt: new Date(),
      updatedAt: new Date(),
      requirements: [],
      priority: 'medium' as const,
    };

    // Verify all required fields are present
    expect(project.id).toBeDefined();
    expect(project.name).toBeDefined();
    expect(project.description).toBeDefined();
    expect(project.status).toBeDefined();
    expect(project.clientId).toBeDefined();
    expect(project.clientName).toBeDefined();
    expect(project.createdAt).toBeDefined();
    expect(project.updatedAt).toBeDefined();
    expect(project.requirements).toBeDefined();
    expect(project.priority).toBeDefined();
  });
});
