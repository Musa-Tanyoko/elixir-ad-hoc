import { WizardData } from '../types/wizard';

export interface ExportedWizardData {
  version: string;
  exportedAt: string;
  projectName: string;
  data: Omit<WizardData, 'lastUpdated' | 'currentStep'>;
}

// Export wizard data to JSON file
export const exportWizardData = (wizardData: WizardData): void => {
  const exportData: ExportedWizardData = {
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    projectName: wizardData.projectName || 'Untitled Project',
    data: {
      // Remove non-exportable fields
      projectName: wizardData.projectName,
      projectDescription: wizardData.projectDescription,
      logo: wizardData.logo,
      siteExamples: wizardData.siteExamples,
      
      // Admin panel required fields
      clientName: wizardData.clientName,
      clientId: wizardData.clientId,
      priority: wizardData.priority,
      requirements: wizardData.requirements,
      deliverables: wizardData.deliverables,
      estimatedStart: wizardData.estimatedStart,
      estimatedEnd: wizardData.estimatedEnd,
      
      // Existing fields
      successMetrics: wizardData.successMetrics,
      selectedTemplates: wizardData.selectedTemplates,
      selectedAIFeatures: wizardData.selectedAIFeatures,
      dataAccess: wizardData.dataAccess,
      externalServices: wizardData.externalServices,
      rateLimit: wizardData.rateLimit,
      complianceRegions: wizardData.complianceRegions,
      complianceFrameworks: wizardData.complianceFrameworks,
      complianceConcerns: wizardData.complianceConcerns,
      workflowData: wizardData.workflowData,
      userStories: wizardData.userStories,
      completedSteps: wizardData.completedSteps,
      version: wizardData.version
    }
  };

  const jsonString = JSON.stringify(exportData, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `${sanitizeFilename(wizardData.projectName || 'project')}-wizard-config.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
};

// Import wizard data from JSON file
export const importWizardData = (file: File): Promise<WizardData> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const jsonString = event.target?.result as string;
        const importedData: ExportedWizardData = JSON.parse(jsonString);
        
        // Validate the imported data structure
        if (!validateImportedData(importedData)) {
          throw new Error('Invalid wizard configuration file format');
        }
        
        // Convert back to WizardData format
        const wizardData: WizardData = {
          ...importedData.data,
          currentStep: 1, // Reset to first step
          lastUpdated: new Date(), // Update timestamp
          // Restore Date objects for user stories
          userStories: importedData.data.userStories.map(story => ({
            ...story,
            createdAt: new Date(story.createdAt)
          }))
        };
        
        resolve(wizardData);
      } catch (error) {
        reject(new Error(`Failed to import wizard data: ${error instanceof Error ? error.message : 'Unknown error'}`));
      }
    };
    
    reader.onerror = () => {
      reject(new Error('Failed to read the file'));
    };
    
    reader.readAsText(file);
  });
};

// Validate imported data structure
const validateImportedData = (data: any): data is ExportedWizardData => {
  return (
    data &&
    typeof data === 'object' &&
    typeof data.version === 'string' &&
    typeof data.exportedAt === 'string' &&
    typeof data.projectName === 'string' &&
    data.data &&
    typeof data.data === 'object' &&
    Array.isArray(data.data.successMetrics) &&
    Array.isArray(data.data.selectedTemplates) &&
    Array.isArray(data.data.selectedAIFeatures) &&
    Array.isArray(data.data.userStories) &&
    Array.isArray(data.data.completedSteps)
  );
};

// Sanitize filename for safe file download
const sanitizeFilename = (filename: string): string => {
  return filename
    .replace(/[^a-z0-9\-_\s]/gi, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .toLowerCase()
    .substring(0, 50); // Limit length
};

// Generate a summary report of the wizard data
export const generateWizardSummary = (wizardData: WizardData): string => {
  const lines: string[] = [];
  
  lines.push('# Project Configuration Summary');
  lines.push('');
  lines.push(`**Project Name:** ${wizardData.projectName || 'Untitled Project'}`);
  lines.push(`**Generated:** ${new Date().toLocaleDateString()}`);
  lines.push('');
  
  // Project Basics
  lines.push('## Project Basics');
  lines.push(`- **Description:** ${wizardData.projectDescription || 'No description provided'}`);
  lines.push(`- **Logo:** ${wizardData.logo ? 'Uploaded' : 'Not provided'}`);
  lines.push(`- **Success Metrics:** ${wizardData.successMetrics.length > 0 ? wizardData.successMetrics.join(', ') : 'None selected'}`);
  lines.push('');
  
  // Templates
  lines.push('## Templates');
  if (wizardData.selectedTemplates.length > 0) {
    wizardData.selectedTemplates.forEach(template => {
      lines.push(`- ${template}`);
    });
  } else {
    lines.push('- No templates selected');
  }
  lines.push('');
  
  // AI Features
  lines.push('## AI Features');
  if (wizardData.selectedAIFeatures) {
    lines.push(`- ${wizardData.selectedAIFeatures}`);
    
    // AI Policies
    lines.push('');
    lines.push('### AI Policies');
    lines.push(`- **Data Access:** ${wizardData.dataAccess.length > 0 ? wizardData.dataAccess.join(', ') : 'None configured'}`);
    lines.push(`- **External Services:** ${wizardData.externalServices.length > 0 ? wizardData.externalServices.join(', ') : 'None configured'}`);
    lines.push(`- **Rate Limit:** ${wizardData.rateLimit || 'Not set'}`);
  } else {
    lines.push('- No AI features selected');
  }
  lines.push('');
  
  // App Templates
  lines.push('## App Templates');
  if (wizardData.selectedTemplates && wizardData.selectedTemplates.length > 0) {
    lines.push(`- **Selected Templates:** ${wizardData.selectedTemplates.join(', ')}`);
  } else {
    lines.push('- No templates selected');
  }
  lines.push('');
  
  // Workflow Builder
  lines.push('## Workflow Builder');
  if (wizardData.workflowData) {
    lines.push('- **Workflow Status:** Design completed');
  } else {
    lines.push('- **Workflow Status:** No workflow designed');
  }
  lines.push('');
  
  // User Stories
  lines.push('## User Stories');
  if (wizardData.userStories.length > 0) {
    wizardData.userStories.forEach((story, index) => {
      lines.push(`${index + 1}. ${story.content}`);
    });
  } else {
    lines.push('- No user stories added');
  }
  
  return lines.join('\n');
};

// Export summary as markdown file
export const exportWizardSummary = (wizardData: WizardData): void => {
  const summary = generateWizardSummary(wizardData);
  const blob = new Blob([summary], { type: 'text/markdown' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `${sanitizeFilename(wizardData.projectName || 'project')}-summary.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
};
