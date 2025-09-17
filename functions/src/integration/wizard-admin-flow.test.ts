import { describe, it, expect, beforeEach } from 'vitest';
import { transformWizardDataToProject, validateWizardForSubmission } from '../utils/projectTransform';
import { wizardDataSchema, projectSchema, type WizardData, type Project } from '../schemas';

describe('Integration: Wizard to Admin Panel Flow', () => {
  let completeWizardData: WizardData;

  beforeEach(() => {
    completeWizardData = {
      projectName: 'E-commerce Platform',
      projectDescription: 'A modern e-commerce platform with AI-powered recommendations and real-time inventory management.',
      logo: {
        id: 'logo-123',
        name: 'company-logo.png',
        size: 2048,
        type: 'image/png',
        url: 'https://storage.example.com/logos/company-logo.png'
      },
      siteExamples: [
        {
          id: 'site-001',
          name: 'reference-site-1.jpg',
          size: 1024000,
          url: 'https://example.com/references/site1.jpg',
          description: 'Clean e-commerce design inspiration'
        }
      ],
      
      // Admin panel required fields
      clientName: 'TechStart Solutions Inc.',
      clientId: 'techstart-2025-001',
      
      // Project planning
      priority: 'high' as const,
      requirements: [
        'User authentication and authorization',
        'Product catalog with search and filtering',
        'Shopping cart and checkout process',
        'Payment gateway integration',
        'Order management system',
        'AI-powered product recommendations',
        'Real-time inventory tracking',
        'Mobile responsive design',
        'Admin dashboard for content management'
      ],
      deliverables: [
        'MVP Web Application',
        'Mobile Responsive Frontend',
        'Admin Dashboard',
        'API Documentation',
        'User Manual',
        'Technical Documentation',
        'Deployment Guide',
        'Testing Suite'
      ],
      estimatedStart: new Date('2025-01-20'),
      estimatedEnd: new Date('2025-06-30'),
      
      // Wizard progression fields
      successMetrics: ['conversion-rate', 'user-engagement', 'revenue-growth'],
      selectedTemplates: ['ecommerce-template', 'dashboard-template'],
      selectedAIFeatures: 'recommendation-engine,predictive-analytics',
      dataAccess: ['user-profiles', 'purchase-history', 'product-catalog'],
      externalServices: ['stripe-payments', 'sendgrid-email'],
      rateLimit: '500 actions/hour',
      complianceRegions: ['us', 'eu'],
      complianceFrameworks: ['gdpr', 'ccpa'],
      complianceConcerns: 'User data privacy, payment security, cross-border data transfer compliance',
      workflowData: {
        userOnboarding: {
          steps: ['signup', 'verification', 'profile-setup'],
          aiAssisted: true
        },
        orderProcessing: {
          steps: ['cart', 'checkout', 'payment', 'fulfillment'],
          automation: 'partial'
        }
      },
      userStories: [
        {
          id: 'us-001',
          content: 'As a customer, I want to browse products by category so I can find what I\'m looking for quickly',
          createdAt: new Date('2025-01-15')
        },
        {
          id: 'us-002',
          content: 'As a customer, I want to add products to my cart and checkout securely',
          createdAt: new Date('2025-01-15')
        },
        {
          id: 'us-003',
          content: 'As a customer, I want personalized product recommendations based on my browsing history',
          createdAt: new Date('2025-01-15')
        },
        {
          id: 'us-004',
          content: 'As an admin, I want to manage product inventory and pricing',
          createdAt: new Date('2025-01-15')
        },
        {
          id: 'us-005',
          content: 'As an admin, I want to view sales analytics and customer insights',
          createdAt: new Date('2025-01-15')
        }
      ],
      currentStep: 8,
      completedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
      lastUpdated: new Date('2025-01-15T10:30:00Z'),
      version: 4
    };
  });

  describe('Complete Flow Validation', () => {
    it('should validate complete wizard data against schema', () => {
      // Test that wizard data passes schema validation
      const validationResult = wizardDataSchema.safeParse(completeWizardData);
      expect(validationResult.success).toBe(true);
      
      if (validationResult.success) {
        expect(validationResult.data.projectName).toBe('E-commerce Platform');
        expect(validationResult.data.clientName).toBe('TechStart Solutions Inc.');
        expect(validationResult.data.priority).toBe('high');
        expect(validationResult.data.requirements).toHaveLength(9);
        expect(validationResult.data.deliverables).toHaveLength(8);
      }
    });

    it('should pass submission validation with all required admin fields', () => {
      const validation = validateWizardForSubmission(completeWizardData);
      
      expect(validation.isValid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    it('should transform wizard data to admin panel compatible project', () => {
      const projectData = transformWizardDataToProject(
        completeWizardData,
        'user-12345',
        'org-techstart-001'
      );

      // Verify admin panel required fields
      expect(projectData.clientId).toBe('techstart-2025-001');
      expect(projectData.clientName).toBe('TechStart Solutions Inc.');
      expect(projectData.priority).toBe('high');
      expect(projectData.status).toBe('pending'); // Changed from submitted for admin compatibility

      // Verify timeline fields
      expect(projectData.estimatedStart).toEqual(new Date('2025-01-20'));
      expect(projectData.estimatedEnd).toEqual(new Date('2025-06-30'));

      // Verify requirements and deliverables
      expect(projectData.requirements).toHaveLength(9);
      expect(projectData.deliverables).toHaveLength(8);
      expect(projectData.requirements[0]).toBe('User authentication and authorization');
      expect(projectData.deliverables[0]).toBe('MVP Web Application');

      // Verify basic project info
      expect(projectData.name).toBe('E-commerce Platform');
      expect(projectData.description).toContain('e-commerce platform');
      expect(projectData.ownerUid).toBe('user-12345');
      expect(projectData.organizationId).toBe('org-techstart-001');

      // Verify wizard-derived fields
      expect(projectData.successMetrics).toEqual(['conversion-rate', 'user-engagement', 'revenue-growth']);
      expect(projectData.selectedTemplates).toEqual(['ecommerce-template', 'dashboard-template']);
      expect(projectData.selectedAIFeatures).toBe('recommendation-engine,predictive-analytics');
      expect(projectData.logoUrl).toBe('https://storage.example.com/logos/company-logo.png');

      // Verify AI policy configuration
      expect(projectData.aiPolicyConfig).toEqual({
        dataAccess: ['user-profiles', 'purchase-history', 'product-catalog'],
        externalServices: ['stripe-payments', 'sendgrid-email'],
        rateLimit: '500 actions/hour'
      });

      expect(projectData.workflowData).toEqual(completeWizardData.workflowData);
    });

    it('should create valid project entity that passes admin panel schema', () => {
      const projectData = transformWizardDataToProject(
        completeWizardData,
        'user-12345',
        'org-techstart-001'
      );

      // Create complete project with timestamps (simulating what happens in the router)
      const now = new Date();
      const completeProject: Project = {
        id: 'prj-12345-abc', // Admin panel expects 'id' not 'projectId'
        ...projectData,
        createdAt: now,
        updatedAt: now,
        submittedAt: now
      };

      // Validate against the admin panel compatible project schema
      const schemaValidation = projectSchema.safeParse(completeProject);
      expect(schemaValidation.success).toBe(true);
      
      if (schemaValidation.success) {
        const validProject = schemaValidation.data;
        
        // Verify the project has all admin panel required fields
        expect(validProject.id).toBe('prj-12345-abc'); // Uses 'id' not 'projectId'
        expect(validProject.clientId).toBe('techstart-2025-001');
        expect(validProject.clientName).toBe('TechStart Solutions Inc.');
        expect(validProject.priority).toBe('high');
        expect(validProject.status).toBe('pending');
        expect(validProject.requirements).toHaveLength(9);
        expect(validProject.deliverables).toHaveLength(8);
        expect(validProject.estimatedStart).toEqual(new Date('2025-01-20'));
        expect(validProject.estimatedEnd).toEqual(new Date('2025-06-30'));
      }
    });

    it('should simulate complete wizard-to-admin flow with realistic data', () => {
      // Step 1: Validate wizard completion
      const submissionValidation = validateWizardForSubmission(completeWizardData);
      expect(submissionValidation.isValid).toBe(true);

      // Step 2: Transform wizard data for backend
      const projectData = transformWizardDataToProject(
        completeWizardData,
        'user-founder-456',
        'org-techstart-789'
      );

      // Step 3: Create project entity (simulating tRPC router logic)
      const projectId = `prj-${Date.now()}-${Math.random().toString(36).substring(2)}`;
      const timestamps = {
        createdAt: new Date(),
        updatedAt: new Date(),
        submittedAt: new Date()
      };

      const finalProject: Project = {
        id: projectId, // Admin panel compatible field name
        ...projectData,
        ...timestamps
      };

      // Step 4: Verify admin panel can process this project
      const adminPanelValidation = projectSchema.safeParse(finalProject);
      expect(adminPanelValidation.success).toBe(true);

      // Step 5: Verify all critical admin panel fields are present and correct
      if (adminPanelValidation.success) {
        const adminProject = adminPanelValidation.data;
        
        // Admin panel tracking fields
        expect(adminProject.clientId).toBeTruthy();
        expect(adminProject.clientName).toBeTruthy();
        expect(['low', 'medium', 'high']).toContain(adminProject.priority);
        expect(adminProject.status).toBe('pending'); // Admin panel expects 'pending' for new projects
        
        // Timeline for project management
        expect(adminProject.estimatedStart).toBeInstanceOf(Date);
        expect(adminProject.estimatedEnd).toBeInstanceOf(Date);
        expect(adminProject.estimatedEnd.getTime()).toBeGreaterThan(adminProject.estimatedStart.getTime());
        
        // Project planning data
        expect(adminProject.requirements).toBeInstanceOf(Array);
        expect(adminProject.deliverables).toBeInstanceOf(Array);
        expect(adminProject.requirements.length).toBeGreaterThan(0);
        expect(adminProject.deliverables.length).toBeGreaterThan(0);
        
        // Unique identifier for admin operations
        expect(adminProject.id).toMatch(/^prj-\d+-[a-z0-9]+$/);
        expect(adminProject.id).not.toContain('undefined');
      }
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should pass validation even with missing admin fields (now optional)', () => {
      const clientOnlyData = {
        projectName: 'Test Project',
        projectDescription: 'A test project description',
        logo: undefined,
        siteExamples: [],
        // Admin fields optional/defaulted
        clientName: '',
        clientId: '',
        priority: 'medium' as const,
        requirements: [],
        deliverables: [],
        estimatedStart: undefined,
        estimatedEnd: undefined,
        // Required client fields
        successMetrics: ['user-growth'],
        selectedTemplates: ['web-app'],
        selectedAIFeatures: 'basic',
        dataAccess: [],
        externalServices: [],
        rateLimit: '100 actions/hour',
        complianceRegions: ['us'],
        complianceFrameworks: [],
        complianceConcerns: '',
        workflowData: null,
        userStories: [],
        currentStep: 1,
        completedSteps: [1],
        lastUpdated: new Date(),
        version: 4
      };

      const validation = validateWizardForSubmission(clientOnlyData);
      expect(validation.isValid).toBe(true);
      expect(validation.errors.length).toBe(0);
    });

    it('should validate only client-required fields', () => {
      const invalidClientData = {
        projectName: '',  // This should fail - required from client
        projectDescription: '',  // This should fail - required from client
        logo: undefined,
        siteExamples: [],
        // Admin fields are optional now
        clientName: '',
        clientId: '',
        priority: 'medium' as const,
        requirements: [],
        deliverables: [],
        estimatedStart: undefined,
        estimatedEnd: undefined,
        successMetrics: [],
        selectedTemplates: ['web-app'],
        selectedAIFeatures: 'basic',
        dataAccess: [],
        externalServices: [],
        rateLimit: '100 actions/hour',
        complianceRegions: [],
        complianceFrameworks: [],
        complianceConcerns: '',
        workflowData: null,
        userStories: [],
        currentStep: 1,
        completedSteps: [1],
        lastUpdated: new Date(),
        version: 4
      };

      const validation = validateWizardForSubmission(invalidClientData);
      expect(validation.isValid).toBe(false);
      expect(validation.errors).toContain('Project name is required');
      expect(validation.errors).toContain('Project description is required');
    });

    it('should handle transformation with minimal required data', () => {
      const minimalData: WizardData = {
        projectName: 'Minimal Project',
        projectDescription: 'Basic project description',
        clientName: 'Test Client',
        clientId: 'client-001',
        priority: 'low',
        requirements: ['Basic requirement'],
        deliverables: ['Basic deliverable'],
        estimatedStart: new Date('2025-02-01'),
        estimatedEnd: new Date('2025-05-01'),
        successMetrics: [],
        selectedTemplates: [],
        selectedAIFeatures: '',
        dataAccess: [],
        externalServices: [],
        rateLimit: '100 actions/hour',
        complianceRegions: [],
        complianceFrameworks: [],
        complianceConcerns: '',
        workflowData: null,
        userStories: [{
          id: 'story-1',
          content: 'As a user, I want basic functionality',
          createdAt: new Date()
        }],
        currentStep: 8,
        completedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
        lastUpdated: new Date(),
        version: 3
      };

      // Should pass validation
      const validation = validateWizardForSubmission(minimalData);
      expect(validation.isValid).toBe(true);

      // Should transform successfully
      const projectData = transformWizardDataToProject(minimalData, 'user-123');
      expect(projectData.clientName).toBe('Test Client');
      expect(projectData.priority).toBe('low');
      expect(projectData.status).toBe('pending');

      // Should create valid admin panel project
      const project: Project = {
        id: 'prj-minimal-123',
        ...projectData,
        createdAt: new Date(),
        updatedAt: new Date(),
        submittedAt: new Date()
      };

      const schemaValidation = projectSchema.safeParse(project);
      expect(schemaValidation.success).toBe(true);
    });
  });
});
