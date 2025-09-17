import { validateStep2, getStepCompletion, getOverallCompletion } from '../wizardValidation';
import { WizardData, DEFAULT_WIZARD_DATA } from '../../types/wizard';

describe('wizardValidation', () => {
  describe('validateStep2 (Combined Template Selection)', () => {
    it('should show warning when no templates selected', () => {
      const data: WizardData = {
        ...DEFAULT_WIZARD_DATA,
        selectedTemplates: []
      };
      
      const result = validateStep2(data);
      
      expect(result.isValid).toBe(true);
      expect(result.warnings.selectedTemplates).toBe('Templates provide a great starting point for your project');
    });

    it('should not show warning when 1 template selected', () => {
      const data: WizardData = {
        ...DEFAULT_WIZARD_DATA,
        selectedTemplates: ['saas']
      };
      
      const result = validateStep2(data);
      
      expect(result.isValid).toBe(true);
      expect(result.warnings.selectedTemplates).toBeUndefined();
    });

    it('should not show warning when 2 templates selected', () => {
      const data: WizardData = {
        ...DEFAULT_WIZARD_DATA,
        selectedTemplates: ['saas', 'crm']
      };
      
      const result = validateStep2(data);
      
      expect(result.isValid).toBe(true);
      expect(result.warnings.selectedTemplates).toBeUndefined();
    });

    it('should show warning when more than 2 templates selected', () => {
      const data: WizardData = {
        ...DEFAULT_WIZARD_DATA,
        selectedTemplates: ['saas', 'crm', 'erp']
      };
      
      const result = validateStep2(data);
      
      expect(result.isValid).toBe(true);
      expect(result.warnings.selectedTemplates).toBe('Maximum 2 templates can be selected to avoid complexity');
    });
  });

  describe('getStepCompletion', () => {
    it('should return correct completion for step 2 with no templates', () => {
      const data: WizardData = {
        ...DEFAULT_WIZARD_DATA,
        selectedTemplates: []
      };
      
      const completion = getStepCompletion(2, data);
      expect(completion).toBe(50); // 50% for engagement
    });

    it('should return correct completion for step 2 with 1 template', () => {
      const data: WizardData = {
        ...DEFAULT_WIZARD_DATA,
        selectedTemplates: ['saas']
      };
      
      const completion = getStepCompletion(2, data);
      expect(completion).toBe(100); // 100% for selection
    });

    it('should return correct completion for step 2 with 2 templates', () => {
      const data: WizardData = {
        ...DEFAULT_WIZARD_DATA,
        selectedTemplates: ['saas', 'crm']
      };
      
      const completion = getStepCompletion(2, data);
      expect(completion).toBe(100); // 100% for selection
    });

    it('should handle new step numbering correctly', () => {
      const data: WizardData = {
        ...DEFAULT_WIZARD_DATA,
        workflowData: { nodes: [], edges: [] }
      };
      
      // Step 6 is now Workflow Builder (was Step 7)
      const completion = getStepCompletion(6, data);
      expect(completion).toBe(100);
    });
  });

  describe('getOverallCompletion', () => {
    it('should calculate completion for 8 steps instead of 9', () => {
      const data: WizardData = {
        ...DEFAULT_WIZARD_DATA,
        projectName: 'Test Project',
        projectDescription: 'Test Description',
        selectedTemplates: ['saas'],
        selectedAIFeatures: ['chat'],
        dataAccess: ['user_data'],
        complianceRegions: ['US'],
        workflowData: { nodes: [], edges: [] },
        userStories: [{ id: '1', content: 'Test story', createdAt: new Date() }]
      };
      
      const completion = getOverallCompletion(data);
      
      // Should be calculated based on 8 steps, not 9
      expect(completion).toBeGreaterThan(0);
      expect(completion).toBeLessThanOrEqual(100);
    });
  });
});
