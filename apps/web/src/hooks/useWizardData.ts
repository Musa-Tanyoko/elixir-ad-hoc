import { useState, useEffect, useCallback } from 'react';
import { WizardData, DEFAULT_WIZARD_DATA } from '../types/wizard';

const WIZARD_DATA_KEY = 'hytel-wizard-data';
const WIZARD_DATA_VERSION = 4; // Current version for data migration (client vs admin separation)

// Get initial state from localStorage or use a default
const getInitialState = (): WizardData => {
  try {
    const item = window.localStorage.getItem(WIZARD_DATA_KEY);
    if (item) {
      const parsed = JSON.parse(item);
      
      // Check for old version and migrate or reset
      if (parsed.version !== WIZARD_DATA_VERSION) {
        console.log('Old wizard data version detected. Migrating data structure.');
        
        // Migrate old data structure to new structure
        const migratedData = {
          ...DEFAULT_WIZARD_DATA,
          // Preserve existing data where possible
          projectName: parsed.projectName || DEFAULT_WIZARD_DATA.projectName,
          projectDescription: parsed.projectDescription || DEFAULT_WIZARD_DATA.projectDescription,
          logo: parsed.logo || DEFAULT_WIZARD_DATA.logo,
          
          // Admin panel fields (new in version 3, updated in version 4)
          clientName: parsed.clientName || DEFAULT_WIZARD_DATA.clientName,
          clientId: parsed.clientId || DEFAULT_WIZARD_DATA.clientId,
          priority: parsed.priority || DEFAULT_WIZARD_DATA.priority,
          requirements: parsed.requirements || DEFAULT_WIZARD_DATA.requirements,
          deliverables: parsed.deliverables || DEFAULT_WIZARD_DATA.deliverables,
          siteExamples: parsed.siteExamples || DEFAULT_WIZARD_DATA.siteExamples,
          
          // Existing fields
          successMetrics: parsed.successMetrics || DEFAULT_WIZARD_DATA.successMetrics,
          selectedAIFeatures: parsed.selectedAIFeatures || DEFAULT_WIZARD_DATA.selectedAIFeatures,
          dataAccess: parsed.dataAccess || DEFAULT_WIZARD_DATA.dataAccess,
          externalServices: parsed.externalServices || DEFAULT_WIZARD_DATA.externalServices,
          rateLimit: parsed.rateLimit || DEFAULT_WIZARD_DATA.rateLimit,
          complianceRegions: parsed.complianceRegions || (parsed.complianceRegion ? [parsed.complianceRegion] : []) || DEFAULT_WIZARD_DATA.complianceRegions,
          complianceFrameworks: parsed.complianceFrameworks || DEFAULT_WIZARD_DATA.complianceFrameworks,
          complianceConcerns: parsed.complianceConcerns || DEFAULT_WIZARD_DATA.complianceConcerns,
          workflowData: parsed.workflowData || DEFAULT_WIZARD_DATA.workflowData,
          userStories: parsed.userStories || DEFAULT_WIZARD_DATA.userStories,
          currentStep: parsed.currentStep || DEFAULT_WIZARD_DATA.currentStep,
          completedSteps: parsed.completedSteps || DEFAULT_WIZARD_DATA.completedSteps,
          // Combine selectedTemplates and selectedAppTemplates into selectedTemplates
          selectedTemplates: [
            ...(parsed.selectedTemplates || []),
            ...(parsed.selectedAppTemplates || [])
          ].slice(0, 2), // Ensure max 2 templates
          version: WIZARD_DATA_VERSION
        };
        
        // Ensure dates are properly deserialized and clean user stories
        const cleanedUserStories = migratedData.userStories?.map((story: any) => ({
          ...story,
          createdAt: new Date(story.createdAt)
        })).filter((story: any) => 
          story && 
          typeof story === 'object' && 
          story.id && 
          typeof story.id === 'string' &&
          story.content && 
          typeof story.content === 'string' &&
          story.createdAt && 
          story.createdAt instanceof Date
        ) || [];
        
        return {
          ...migratedData,
          lastUpdated: new Date(),
          estimatedStart: migratedData.estimatedStart ? new Date(migratedData.estimatedStart) : new Date(),
          estimatedEnd: migratedData.estimatedEnd ? new Date(migratedData.estimatedEnd) : new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000), // 6 months from now
          userStories: cleanedUserStories
        };
      }
      
      // Current version - just ensure dates are properly deserialized and missing fields have defaults
      const cleanedUserStories = parsed.userStories?.map((story: any) => ({
        ...story,
        createdAt: new Date(story.createdAt)
      })).filter((story: any) => 
        story && 
        typeof story === 'object' && 
        story.id && 
        typeof story.id === 'string' &&
        story.content && 
        typeof story.content === 'string' &&
        story.createdAt && 
        story.createdAt instanceof Date
      ) || [];
      
      return {
        ...DEFAULT_WIZARD_DATA, // Start with defaults
        ...parsed, // Override with parsed data
        lastUpdated: new Date(parsed.lastUpdated),
        estimatedStart: parsed.estimatedStart ? new Date(parsed.estimatedStart) : new Date(),
        estimatedEnd: parsed.estimatedEnd ? new Date(parsed.estimatedEnd) : new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000), // 6 months from now
        userStories: cleanedUserStories,
        // Ensure admin panel fields have defaults if missing
        clientName: parsed.clientName || DEFAULT_WIZARD_DATA.clientName,
        clientId: parsed.clientId || DEFAULT_WIZARD_DATA.clientId,
        priority: parsed.priority || DEFAULT_WIZARD_DATA.priority,
        requirements: parsed.requirements || DEFAULT_WIZARD_DATA.requirements,
        deliverables: parsed.deliverables || DEFAULT_WIZARD_DATA.deliverables,
        siteExamples: parsed.siteExamples || DEFAULT_WIZARD_DATA.siteExamples
      };
    }
    return { ...DEFAULT_WIZARD_DATA };
  } catch (error) {
    console.error('Error loading wizard data from localStorage:', error);
    return { ...DEFAULT_WIZARD_DATA };
  }
};

export const useWizardData = () => {
  const [wizardData, setWizardData] = useState<WizardData>(getInitialState);

  // This effect runs whenever wizardData changes, saving it to localStorage
  useEffect(() => {
    try {
      const dataToSave = {
        ...wizardData,
        lastUpdated: new Date(),
        version: WIZARD_DATA_VERSION
      };
      window.localStorage.setItem(WIZARD_DATA_KEY, JSON.stringify(dataToSave));
    } catch (error) {
      console.error('Error saving wizard data to localStorage:', error);
    }
  }, [wizardData]);

  // Helper function to clean corrupted user stories data
  const cleanUserStories = useCallback((stories: any[]): any[] => {
    if (!Array.isArray(stories)) {
      console.warn('User stories is not an array, resetting to empty array');
      return [];
    }
    
    return stories.filter(story => 
      story && 
      typeof story === 'object' && 
      story.id && 
      typeof story.id === 'string' &&
      story.content && 
      typeof story.content === 'string' &&
      story.createdAt && 
      story.createdAt instanceof Date
    );
  }, []);

  // Helper function to update wizard data partially
  const updateWizardData = useCallback((updates: Partial<WizardData>) => {
    setWizardData(prev => {
      const newData = {
        ...prev,
        ...updates,
        lastUpdated: new Date()
      };
      
      // Clean user stories if they're being updated
      if (updates.userStories) {
        newData.userStories = cleanUserStories(updates.userStories);
        if (newData.userStories.length !== updates.userStories.length) {
          console.warn('Cleaned corrupted user stories data:', {
            original: updates.userStories.length,
            cleaned: newData.userStories.length
          });
        }
      }
      
      return newData;
    });
  }, [cleanUserStories]);

  // Helper function to reset wizard data
  const resetWizardData = useCallback(() => {
    setWizardData({ ...DEFAULT_WIZARD_DATA });
    try {
      window.localStorage.removeItem(WIZARD_DATA_KEY);
    } catch (error) {
      console.error('Error clearing wizard data from localStorage:', error);
    }
  }, []);

  // Helper function to mark step as completed
  const markStepCompleted = useCallback((stepId: number) => {
    setWizardData(prev => ({
      ...prev,
      completedSteps: prev.completedSteps.includes(stepId) 
        ? prev.completedSteps 
        : [...prev.completedSteps, stepId],
      lastUpdated: new Date()
    }));
  }, []);

  // Helper function to sync current step with URL-based navigation
  const syncCurrentStep = useCallback((stepId: number) => {
    // Validate step ID is within valid range
    if (stepId >= 1 && stepId <= 9) {
      setWizardData(prev => ({
        ...prev,
        currentStep: stepId,
        lastUpdated: new Date()
      }));
    }
  }, []);

  return { 
    wizardData, 
    setWizardData, 
    updateWizardData, 
    resetWizardData, 
    markStepCompleted,
    syncCurrentStep 
  };
};
