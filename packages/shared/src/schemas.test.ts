import { describe, it, expect } from 'vitest';
import { 
  wizardDataSchema, 
  projectSchema, 
  createProjectSchema,
  projectUserStorySchema,
  auditLogSchema 
} from './schemas';

describe('Shared Schemas', () => {
  describe('wizardDataSchema', () => {
    it('should validate valid wizard data with new admin panel fields', () => {
      const validWizardData = {
        projectName: 'Test Project',
        projectDescription: 'A test project description',
        logo: undefined,
        siteExamples: [],
        
        // Client information
        clientName: 'Test Client Corp',
        clientId: 'client-456',
        
        // Priority and project planning
        priority: 'high' as const,
        requirements: ['User authentication', 'Payment processing'],
        deliverables: ['MVP', 'Documentation'],
        estimatedStart: new Date('2025-01-15'),
        estimatedEnd: new Date('2025-04-15'),
        
        // Existing wizard fields
        successMetrics: ['metric1', 'metric2'],
        selectedTemplates: ['template1'],
        selectedAIFeatures: 'ai-feature-1',
        dataAccess: ['access1'],
        externalServices: ['service1'],
        rateLimit: '100 actions/hour',
        complianceRegions: ['us'],
        complianceFrameworks: ['hipaa'],
        complianceConcerns: 'Data privacy requirements',
        workflowData: null,
        userStories: [
          {
            id: 'story-1',
            content: 'As a user, I want to test the system',
            createdAt: new Date()
          }
        ],
        currentStep: 9,
        completedSteps: [1, 2, 3, 4, 5, 6, 7, 8, 9],
        lastUpdated: new Date()
      };

      const result = wizardDataSchema.parse(validWizardData);
      expect(result).toEqual(validWizardData);
    });

    it('should reject wizard data with empty project name', () => {
      const invalidWizardData = {
        projectName: '',
        projectDescription: 'A test project description',
        logo: undefined,
        siteExamples: [],
        successMetrics: [],
        selectedTemplates: [],
        selectedAIFeatures: '',
        dataAccess: [],
        externalServices: [],
        rateLimit: '100 actions/hour',
        selectedTemplates: [],
        workflowData: null,
        userStories: [],
        currentStep: 1,
        completedSteps: [],
        lastUpdated: new Date()
      };

      expect(() => wizardDataSchema.parse(invalidWizardData)).toThrow();
    });

    it('should reject wizard data with more than 2 app templates', () => {
      const invalidWizardData = {
        projectName: 'Test Project',
        projectDescription: 'A test project description',
        logo: undefined,
        siteExamples: [],
        successMetrics: [],
        selectedTemplates: [],
        selectedAIFeatures: '',
        dataAccess: [],
        externalServices: [],
        rateLimit: '100 actions/hour',
        selectedTemplates: ['template1', 'template2', 'template3'],
        workflowData: null,
        userStories: [],
        currentStep: 1,
        completedSteps: [],
        lastUpdated: new Date()
      };

      expect(() => wizardDataSchema.parse(invalidWizardData)).toThrow('Maximum 2 templates allowed');
    });
  });

  describe('projectSchema', () => {
    it('should validate valid project data with new admin panel fields', () => {
      const validProject = {
        id: 'prj-123',
        name: 'Test Project',
        description: 'A test project',
        status: 'pending' as const,
        ownerUid: 'user-123',
        organizationId: 'org-123',
        
        // Client information
        clientId: 'client-456',
        clientName: 'Test Client Corp',
        
        // Priority and timeline
        priority: 'high' as const,
        requirements: ['User authentication', 'Payment processing', 'Data analytics'],
        deliverables: ['MVP', 'Documentation', 'Testing Suite'],
        estimatedStart: new Date('2025-01-15'),
        estimatedEnd: new Date('2025-04-15'),
        
        // Wizard-derived fields
        successMetrics: ['metric1'],
        selectedTemplates: ['template1'],
        selectedAIFeatures: 'ai-feature-1',
        aiPolicyConfig: {
          dataAccess: ['access1'],
          externalServices: ['service1'],
          rateLimit: '100 actions/hour',
        },
        workflowData: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        submittedAt: new Date(),
        logoUrl: undefined,
        siteExampleUrls: []
      };

      const result = projectSchema.parse(validProject);
      expect(result).toEqual(validProject);
    });

    it('should apply default status as pending for admin panel compatibility', () => {
      const projectWithoutStatus = {
        id: 'prj-123',
        name: 'Test Project',
        description: 'A test project',
        ownerUid: 'user-123',
        clientId: 'client-456',
        clientName: 'Test Client',
        priority: 'medium' as const,
        requirements: ['Basic features'],
        deliverables: ['MVP'],
        estimatedStart: new Date('2025-01-15'),
        estimatedEnd: new Date('2025-04-15'),
        successMetrics: [],
        selectedTemplates: [],
        selectedAIFeatures: '',
        aiPolicyConfig: {
          dataAccess: [],
          externalServices: [],
          rateLimit: '100 actions/hour',
        },
        workflowData: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        submittedAt: new Date()
      };

      const result = projectSchema.parse(projectWithoutStatus);
      expect(result.status).toBe('pending');
    });

    it('should validate priority values correctly', () => {
      const testPriorities = ['low', 'medium', 'high'] as const;
      
      testPriorities.forEach(priority => {
        const project = {
          id: 'prj-123',
          name: 'Test Project',
          description: 'A test project',
          ownerUid: 'user-123',
          clientId: 'client-456',
          clientName: 'Test Client',
          priority,
          requirements: ['Feature'],
          deliverables: ['MVP'],
          estimatedStart: new Date(),
          estimatedEnd: new Date(),
          successMetrics: [],
          selectedTemplates: [],
          selectedAIFeatures: '',
          aiPolicyConfig: {
            dataAccess: [],
            externalServices: [],
            rateLimit: '100 actions/hour',
          },
          workflowData: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          submittedAt: new Date()
        };

        expect(() => projectSchema.parse(project)).not.toThrow();
      });
    });

    it('should reject invalid priority values', () => {
      const projectWithInvalidPriority = {
        id: 'prj-123',
        name: 'Test Project',
        description: 'A test project',
        ownerUid: 'user-123',
        clientId: 'client-456',
        clientName: 'Test Client',
        priority: 'urgent' as any, // Invalid priority
        requirements: ['Feature'],
        deliverables: ['MVP'],
        estimatedStart: new Date(),
        estimatedEnd: new Date(),
        successMetrics: [],
        selectedTemplates: [],
        selectedAIFeatures: '',
        aiPolicyConfig: {
          dataAccess: [],
          externalServices: [],
          rateLimit: '100 actions/hour',
        },
        workflowData: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        submittedAt: new Date()
      };

      expect(() => projectSchema.parse(projectWithInvalidPriority)).toThrow();
    });

    it('should validate timeline dates correctly', () => {
      const startDate = new Date('2025-01-15');
      const endDate = new Date('2025-04-15');
      
      const project = {
        id: 'prj-123',
        name: 'Test Project',
        description: 'A test project',
        ownerUid: 'user-123',
        clientId: 'client-456',
        clientName: 'Test Client',
        priority: 'medium' as const,
        requirements: ['Feature'],
        deliverables: ['MVP'],
        estimatedStart: startDate,
        estimatedEnd: endDate,
        successMetrics: [],
        selectedTemplates: [],
        selectedAIFeatures: '',
        aiPolicyConfig: {
          dataAccess: [],
          externalServices: [],
          rateLimit: '100 actions/hour',
        },
        workflowData: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        submittedAt: new Date()
      };

      const result = projectSchema.parse(project);
      expect(result.estimatedStart).toEqual(startDate);
      expect(result.estimatedEnd).toEqual(endDate);
    });

    it('should require client information for admin panel compatibility', () => {
      const projectWithoutClient = {
        id: 'prj-123',
        name: 'Test Project',
        description: 'A test project',
        ownerUid: 'user-123',
        priority: 'medium' as const,
        requirements: ['Feature'],
        deliverables: ['MVP'],
        estimatedStart: new Date(),
        estimatedEnd: new Date(),
        successMetrics: [],
        selectedTemplates: [],
        selectedAIFeatures: '',
        aiPolicyConfig: {
          dataAccess: [],
          externalServices: [],
          rateLimit: '100 actions/hour',
        },
        workflowData: null,
        createdAt: new Date(),
        updatedAt: new Date(),
        submittedAt: new Date()
        // Missing clientId and clientName
      };

      expect(() => projectSchema.parse(projectWithoutClient)).toThrow();
    });
  });

  describe('createProjectSchema', () => {
    it('should validate create project input with new admin panel fields', () => {
      const validInput = {
        wizardData: {
          projectName: 'Test Project',
          projectDescription: 'A test project description',
          logo: undefined,
          siteExamples: [],
          
          // Client information
          clientName: 'Test Client Corp',
          clientId: 'client-456',
          
          // Priority and project planning
          priority: 'medium' as const,
          requirements: ['User authentication', 'Payment processing'],
          deliverables: ['MVP', 'Documentation'],
          estimatedStart: new Date('2025-01-15'),
          estimatedEnd: new Date('2025-04-15'),
          
          // Existing wizard fields
          successMetrics: ['metric1'],
          selectedTemplates: ['template1'],
          selectedAIFeatures: 'ai-feature-1',
          dataAccess: ['access1'],
          externalServices: ['service1'],
          rateLimit: '100 actions/hour',
          complianceRegions: ['us'],
          complianceFrameworks: ['hipaa'],
          complianceConcerns: 'Data privacy requirements',
          workflowData: null,
          userStories: [
            {
              id: 'story-1',
              content: 'As a user, I want to test',
              createdAt: new Date()
            }
          ],
          currentStep: 9,
          completedSteps: [1, 2, 3, 4, 5, 6, 7, 8, 9],
          lastUpdated: new Date()
        }
      };

      const result = createProjectSchema.parse(validInput);
      expect(result).toEqual(validInput);
    });
  });

  describe('auditLogSchema', () => {
    it('should validate valid audit log', () => {
      const validAuditLog = {
        logId: 'audit-123',
        timestamp: new Date(),
        userId: 'user-123',
        action: 'create' as const,
        resourceType: 'project' as const,
        resourceId: 'prj-123',
        changes: { projectName: 'New Project' },
        metadata: { source: 'wizard' }
      };

      const result = auditLogSchema.parse(validAuditLog);
      expect(result).toEqual(validAuditLog);
    });
  });
});
