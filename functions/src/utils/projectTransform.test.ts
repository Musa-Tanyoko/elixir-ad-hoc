import { describe, it, expect } from 'vitest';
import { 
  transformWizardDataToProject, 
  transformWizardUserStoriesToProjectStories,
  validateWizardForSubmission,
  generateProjectId,
  generateUserStoryId 
} from './projectTransform';
import { WizardData } from '../schemas';

describe('Project Transformation', () => {
  const mockWizardData: WizardData = {
    projectName: 'Test Project',
    projectDescription: 'A comprehensive test project description',
    logo: {
      id: 'logo-1',
      name: 'test-logo.png',
      size: 1024,
      type: 'image/png',
      url: 'https://example.com/logo.png'
    },
    siteExamples: [],
    
    // Client information
    clientName: 'Test Client Corp',
    clientId: 'client-123',
    
    // Priority and project planning
    priority: 'high' as const,
    requirements: ['User authentication', 'Real-time notifications', 'Mobile responsive'],
    deliverables: ['MVP Application', 'Technical Documentation', 'User Guide'],
    estimatedStart: new Date('2025-01-15'),
    estimatedEnd: new Date('2025-04-15'),
    
    // Wizard fields
    successMetrics: ['metric-1', 'metric-2'],
    selectedTemplates: ['template-1', 'template-2'],
    selectedAIFeatures: 'ai-feature-1,ai-feature-2',
    dataAccess: ['access-1', 'access-2'],
    externalServices: ['service-1'],
    rateLimit: '200 actions/hour',
    complianceRegions: ['us'],
    complianceFrameworks: ['hipaa'],
    complianceConcerns: 'Data privacy requirements',
    workflowData: { step1: 'completed', step2: 'pending' },
    userStories: [
      {
        id: 'story-1',
        content: 'As a user, I want to login to the system',
        createdAt: new Date('2025-01-01')
      },
      {
        id: 'story-2',
        content: 'As an admin, I want to manage users',
        createdAt: new Date('2025-01-01')
      }
    ],
    currentStep: 8,
    completedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
    lastUpdated: new Date('2025-01-01'),
    version: 3
  };

  describe('transformWizardDataToProject', () => {
    it('should transform wizard data to admin panel compatible project schema', () => {
      const result = transformWizardDataToProject(
        mockWizardData,
        'user-123',
        'org-456'
      );

      // Basic project information
      expect(result.name).toBe('Test Project');
      expect(result.description).toBe('A comprehensive test project description');
      expect(result.status).toBe('pending'); // Changed from 'submitted' for admin compatibility
      expect(result.ownerUid).toBe('user-123');
      expect(result.organizationId).toBe('org-456');

      // Client information (admin panel fields)
      expect(result.clientId).toBe('client-123');
      expect(result.clientName).toBe('Test Client Corp');

      // Priority and project planning
      expect(result.priority).toBe('high');
      expect(result.requirements).toEqual(['User authentication', 'Real-time notifications', 'Mobile responsive']);
      expect(result.deliverables).toEqual(['MVP Application', 'Technical Documentation', 'User Guide']);
      expect(result.estimatedStart).toEqual(new Date('2025-01-15'));
      expect(result.estimatedEnd).toEqual(new Date('2025-04-15'));

      // Wizard-derived fields
      expect(result.successMetrics).toEqual(['metric-1', 'metric-2']);
      expect(result.selectedTemplates).toEqual(['template-1', 'template-2']);
      expect(result.selectedAIFeatures).toBe('ai-feature-1,ai-feature-2');
      expect(result.logoUrl).toBe('https://example.com/logo.png');

      // AI Policy config
      expect(result.aiPolicyConfig).toEqual({
        dataAccess: ['access-1', 'access-2'],
        externalServices: ['service-1'],
        rateLimit: '200 actions/hour'
      });

      expect(result.workflowData).toEqual({ step1: 'completed', step2: 'pending' });
    });

    it('should handle missing optional fields with defaults', () => {
      const minimalWizardData: Partial<WizardData> = {
        projectName: 'Minimal Project',
        projectDescription: 'Minimal description',
        clientName: 'Test Client',
        clientId: 'client-123',
        priority: 'medium',
        estimatedStart: new Date('2025-01-15'),
        estimatedEnd: new Date('2025-04-15'),
        selectedAIFeatures: '',
        rateLimit: '100 actions/hour'
      } as WizardData;

      const result = transformWizardDataToProject(
        minimalWizardData as WizardData,
        'user-123'
      );

      expect(result.successMetrics).toEqual([]);
      expect(result.selectedTemplates).toEqual([]);
      expect(result.requirements).toEqual([]);
      expect(result.deliverables).toEqual([]);
      expect(result.aiPolicyConfig.dataAccess).toEqual([]);
      expect(result.aiPolicyConfig.externalServices).toEqual([]);
      expect(result.organizationId).toBe('default-org');
    });

    it('should handle selectedAIFeatures as array', () => {
      const wizardDataWithArrayFeatures = {
        ...mockWizardData,
        selectedAIFeatures: ['feature-1', 'feature-2', 'feature-3'] as any
      };

      const result = transformWizardDataToProject(
        wizardDataWithArrayFeatures,
        'user-123'
      );

      expect(result.selectedAIFeatures).toBe('feature-1, feature-2, feature-3');
    });
  });

  describe('transformWizardUserStoriesToProjectStories', () => {
    it('should transform wizard user stories to project user stories', () => {
      const result = transformWizardUserStoriesToProjectStories(
        mockWizardData,
        'prj-123'
      );

      expect(result).toHaveLength(2);
      
      expect(result[0]).toEqual({
        storyId: 'prj-123-story-1',
        projectId: 'prj-123',
        content: 'As a user, I want to login to the system',
        priority: 'medium', // default
        status: 'todo' // default
      });

      expect(result[1]).toEqual({
        storyId: 'prj-123-story-2',
        projectId: 'prj-123',
        content: 'As an admin, I want to manage users',
        priority: 'medium',
        status: 'todo'
      });
    });

    it('should handle empty user stories array', () => {
      const wizardDataNoStories = {
        ...mockWizardData,
        userStories: []
      };

      const result = transformWizardUserStoriesToProjectStories(
        wizardDataNoStories,
        'prj-123'
      );

      expect(result).toEqual([]);
    });
  });

  describe('validateWizardForSubmission', () => {
    it('should validate complete wizard data successfully', () => {
      const result = validateWizardForSubmission(mockWizardData);

      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual([]);
    });

    it('should require basic project information', () => {
      const incompleteData = {
        ...mockWizardData,
        projectName: '',
        projectDescription: ''
      };

      const result = validateWizardForSubmission(incompleteData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Project name is required');
      expect(result.errors).toContain('Project description is required');
    });

    it('should not require client information for admin panel (handled by admin)', () => {
      const incompleteData = {
        ...mockWizardData,
        clientName: '',
        clientId: ''
      };

      const result = validateWizardForSubmission(incompleteData);

      // Client information is now handled by admin panel, not validated at submission
      expect(result.isValid).toBe(true);
      expect(result.errors).not.toContain('Client name is required for admin panel tracking');
      expect(result.errors).not.toContain('Client ID is required for admin panel tracking');
    });

    it('should not require priority (handled by admin)', () => {
      const incompleteData = {
        ...mockWizardData,
        priority: undefined as any
      };

      const result = validateWizardForSubmission(incompleteData);

      // Priority is now handled by admin panel, not validated at submission
      expect(result.isValid).toBe(true);
      expect(result.errors).not.toContain('Project priority is required');
    });

    it('should not require timeline dates (handled by admin)', () => {
      const incompleteData = {
        ...mockWizardData,
        estimatedStart: undefined as any,
        estimatedEnd: undefined as any
      };

      const result = validateWizardForSubmission(incompleteData);

      // Timeline dates are now handled by admin panel, not validated at submission
      expect(result.isValid).toBe(true);
      expect(result.errors).not.toContain('Estimated start date is required');
      expect(result.errors).not.toContain('Estimated end date is required');
    });

    it('should not validate timeline order (handled by admin)', () => {
      const invalidTimeline = {
        ...mockWizardData,
        estimatedStart: new Date('2025-04-15'),
        estimatedEnd: new Date('2025-01-15') // End before start
      };

      const result = validateWizardForSubmission(invalidTimeline);

      // Timeline validation is now handled by admin panel, not at submission
      expect(result.isValid).toBe(true);
      expect(result.errors).not.toContain('End date must be after start date');
    });

    it('should validate template limit', () => {
      const tooManyTemplates = {
        ...mockWizardData,
        selectedTemplates: ['t1', 't2', 't3'] // Max 2 allowed
      };

      const result = validateWizardForSubmission(tooManyTemplates);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Maximum 2 templates allowed');
    });

    it('should not require user stories (handled by admin)', () => {
      const noStories = {
        ...mockWizardData,
        userStories: []
      };

      const result = validateWizardForSubmission(noStories);

      // User stories are now handled by admin panel, not validated at submission
      expect(result.isValid).toBe(true);
      expect(result.errors).not.toContain('At least one user story is required');
    });

    it('should not validate user story content (handled by admin)', () => {
      const emptyStories = {
        ...mockWizardData,
        userStories: [
          { id: 'story-1', content: '', createdAt: new Date() },
          { id: 'story-2', content: '  ', createdAt: new Date() }
        ]
      };

      const result = validateWizardForSubmission(emptyStories);

      // User story content validation is now handled by admin panel, not at submission
      expect(result.isValid).toBe(true);
      expect(result.errors).not.toContain('2 user stories are missing content');
    });
  });

  describe('ID generation', () => {
    it('should generate unique project IDs', () => {
      const id1 = generateProjectId();
      const id2 = generateProjectId();

      expect(id1).toMatch(/^prj-[a-z0-9]+-[a-z0-9]+$/);
      expect(id2).toMatch(/^prj-[a-z0-9]+-[a-z0-9]+$/);
      expect(id1).not.toBe(id2);
    });

    it('should generate user story IDs with project ID prefix', () => {
      const projectId = 'prj-123-abc';
      const storyId1 = generateUserStoryId(projectId, 0);
      const storyId2 = generateUserStoryId(projectId, 1);

      expect(storyId1).toBe('prj-123-abc-story-1');
      expect(storyId2).toBe('prj-123-abc-story-2');
    });
  });
});