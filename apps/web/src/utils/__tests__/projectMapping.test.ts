import { describe, it, expect } from 'vitest';
import { mapWizardToProject } from '../projectMapping';
import type { WizardData } from '../../types/wizard';

describe('Project Mapping', () => {
  it('should map wizard name to project name field', () => {
    const wizardData: WizardData = {
      name: 'My Test Project',
      projectDescription: 'Test description',
      logo: undefined,
      siteExamples: [],
      clientName: 'Test Client',
      clientId: 'client-1',
      priority: 'medium',
      requirements: ['req1', 'req2'],
      deliverables: ['del1'],
      estimatedStart: new Date('2024-01-01'),
      estimatedEnd: new Date('2024-06-01'),
      successMetrics: ['metric1'],
      selectedTemplates: ['template1'],
      selectedAIFeatures: ['feature1'],
      dataAccess: ['access1'],
      externalServices: ['service1'],
      rateLimit: '100/hour',
      complianceRegions: ['US'],
      complianceFrameworks: ['SOC2'],
      complianceConcerns: 'None',
      workflowData: null,
      userStories: [],
      currentStep: 1,
      completedSteps: [],
      lastUpdated: new Date(),
    };

    const userId = 'user-123';
    const result = mapWizardToProject(wizardData, userId);

    // Verify that name is mapped to name field
    expect(result.name).toBe('My Test Project');
    expect(result).not.toHaveProperty('title');
    expect(result).not.toHaveProperty('projectName');
  });

  it('should handle empty name with default fallback', () => {
    const wizardData: WizardData = {
      name: '',
      projectDescription: 'Test description',
      logo: undefined,
      siteExamples: [],
      clientName: 'Test Client',
      clientId: 'client-1',
      priority: 'medium',
      requirements: [],
      deliverables: [],
      estimatedStart: new Date(),
      estimatedEnd: new Date(),
      successMetrics: [],
      selectedTemplates: [],
      selectedAIFeatures: [],
      dataAccess: [],
      externalServices: [],
      rateLimit: '100/hour',
      complianceRegions: [],
      complianceFrameworks: [],
      complianceConcerns: '',
      workflowData: null,
      userStories: [],
      currentStep: 1,
      completedSteps: [],
      lastUpdated: new Date(),
    };

    const userId = 'user-123';
    const result = mapWizardToProject(wizardData, userId);

    // Should fallback to default title
    expect(result.name).toBe('Untitled Project');
  });

  it('should trim whitespace from name', () => {
    const wizardData: WizardData = {
      name: '  My Test Project  ',
      projectDescription: 'Test description',
      logo: undefined,
      siteExamples: [],
      clientName: 'Test Client',
      clientId: 'client-1',
      priority: 'medium',
      requirements: [],
      deliverables: [],
      estimatedStart: new Date(),
      estimatedEnd: new Date(),
      successMetrics: [],
      selectedTemplates: [],
      selectedAIFeatures: [],
      dataAccess: [],
      externalServices: [],
      rateLimit: '100/hour',
      complianceRegions: [],
      complianceFrameworks: [],
      complianceConcerns: '',
      workflowData: null,
      userStories: [],
      currentStep: 1,
      completedSteps: [],
      lastUpdated: new Date(),
    };

    const userId = 'user-123';
    const result = mapWizardToProject(wizardData, userId);

    // Should trim whitespace
    expect(result.name).toBe('My Test Project');
  });
});
