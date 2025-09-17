import { WizardData, Project, ProjectUserStory } from '../schemas';

/**
 * Generates a unique project ID
 */
export const generateProjectId = (): string => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2);
  return `prj-${timestamp}-${random}`;
};

/**
 * Generates a unique user story ID  
 */
export const generateUserStoryId = (projectId: string, index: number): string => {
  return `${projectId}-story-${index + 1}`;
};

/**
 * Generates a temporary client ID for admin assignment
 */
export const generateTempClientId = (): string => {
  const timestamp = Date.now().toString(36);
  return `temp-client-${timestamp}`;
};

/**
 * Transforms wizard data into a Project entity (admin panel compatible)
 */
export const transformWizardDataToProject = (
  wizardData: WizardData, 
  ownerUid: string,
  organizationId: string = 'default-org'
): Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'submittedAt'> => {
  return {
    // Client-provided data
    name: wizardData.projectName,
    description: wizardData.projectDescription,
    status: 'pending' as const, // Admin will review and update
    ownerUid,
    organizationId,
    
    // Admin-populated defaults (to be filled later by admin)
    clientId: wizardData.clientId || generateTempClientId(),
    clientName: wizardData.clientName || 'TBD - To Be Assigned',
    priority: wizardData.priority || 'medium',
    requirements: wizardData.requirements || [],
    deliverables: wizardData.deliverables || [],
    estimatedStart: wizardData.estimatedStart || new Date(),
    estimatedEnd: wizardData.estimatedEnd || new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000),
    
    // Wizard-derived fields
    successMetrics: wizardData.successMetrics || [],
    selectedTemplates: wizardData.selectedTemplates || [],
    selectedAIFeatures: Array.isArray(wizardData.selectedAIFeatures) 
      ? wizardData.selectedAIFeatures.join(', ') 
      : wizardData.selectedAIFeatures || '',
    aiPolicyConfig: {
      dataAccess: wizardData.dataAccess || [],
      externalServices: wizardData.externalServices || [],
      rateLimit: wizardData.rateLimit || '100 actions/hour',
    },
    workflowData: wizardData.workflowData,
    logoUrl: wizardData.logo?.url,
    siteExampleUrls: wizardData.siteExamples?.map(example => example.url) || [],
  };
};

/**
 * Transforms wizard user stories into ProjectUserStory entities
 */
export const transformWizardUserStoriesToProjectStories = (
  wizardData: WizardData,
  projectId: string
): Omit<ProjectUserStory, 'createdAt' | 'updatedAt'>[] => {
  return wizardData.userStories.map((story: any, index: number) => ({
    storyId: generateUserStoryId(projectId, index),
    projectId,
    content: story.content,
    priority: story.priority || 'medium' as const,
    status: story.status || 'todo' as const,
  }));
};

/**
 * Validates that wizard data is complete enough for project creation (client-side validation only)
 */
export const validateWizardForSubmission = (wizardData: WizardData): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  // Required client-provided fields
  if (!wizardData.projectName?.trim()) {
    errors.push('Project name is required');
  }

  if (!wizardData.projectDescription?.trim()) {
    errors.push('Project description is required');
  }

  // Note: Admin fields (clientName, clientId, priority, timeline, deliverables) 
  // are now populated by admin panel after submission, not validated here

  // Optional field validation (only check limits, not requirements)
  if (wizardData.selectedTemplates && wizardData.selectedTemplates.length > 2) {
    errors.push('Maximum 2 templates allowed');
  }

  // Note: User stories, success metrics, etc. are now optional at submission time
  // The client can submit a project with minimal required information

  return {
    isValid: errors.length === 0,
    errors
  };
};
