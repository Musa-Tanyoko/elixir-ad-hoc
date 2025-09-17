import { WizardData } from '../types/wizard';


export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
  warnings: Record<string, string>;
}

export interface StepValidation {
  step1: ValidationResult;
  step2: ValidationResult;
  step3: ValidationResult;
  step4: ValidationResult;
  step5: ValidationResult;
  step6: ValidationResult;
  step7: ValidationResult;
  step8: ValidationResult;
}

// Step 1 Validation
export const validateStep1 = (data: WizardData): ValidationResult => {
  const errors: Record<string, string> = {};
  const warnings: Record<string, string> = {};

  // Project Name validation
  if (!data.projectName?.trim()) {
    errors.projectName = 'Project name is required for a complete project definition';
  } else if (data.projectName.length < 3) {
    warnings.projectName = 'Consider a more descriptive project name (3+ characters)';
  } else if (data.projectName.length > 50) {
    warnings.projectName = 'Project name is quite long - consider shortening for clarity';
  }

  // Project Description validation
  if (!data.projectDescription?.trim()) {
    errors.projectDescription = 'Project description helps define your goals and vision';
  } else if (data.projectDescription.length < 20) {
    warnings.projectDescription = 'A more detailed description will help our team understand your needs';
  } else if (data.projectDescription.length > 500) {
    warnings.projectDescription = 'Consider condensing your description for clarity';
  }


  // Success Metrics validation (optional but recommended)
  if (data.successMetrics.length === 0) {
    warnings.successMetrics = 'Selecting success metrics helps define project goals';
  } else if (data.successMetrics.length > 5) {
    warnings.successMetrics = 'Consider focusing on 3-5 key metrics for better tracking';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    warnings
  };
};

// Step 2 Validation (Combined Template Selection)
export const validateStep2 = (data: WizardData): ValidationResult => {
  const errors: Record<string, string> = {};
  const warnings: Record<string, string> = {};

  if (data.selectedTemplates.length === 0) {
    warnings.selectedTemplates = 'Templates provide a great starting point for your project';
  } else if (data.selectedTemplates.length > 2) {
    warnings.selectedTemplates = 'Maximum 2 templates can be selected to avoid complexity';
  }

  return {
    isValid: true, // Templates are optional
    errors,
    warnings
  };
};

// Step 3 Validation
export const validateStep3 = (data: WizardData): ValidationResult => {
  const errors: Record<string, string> = {};
  const warnings: Record<string, string> = {};

  if (!data.selectedAIFeatures) {
    warnings.selectedAIFeatures = 'AI features can enhance your project capabilities';
  }

  return {
    isValid: true, // AI features are optional
    errors,
    warnings
  };
};

// Step 4 Validation
export const validateStep4 = (data: WizardData): ValidationResult => {
  const errors: Record<string, string> = {};
  const warnings: Record<string, string> = {};

  // Only validate if AI features are selected
  if (data.selectedAIFeatures) {
    if (data.dataAccess.length === 0) {
      warnings.dataAccess = 'Consider configuring data access permissions for your AI features';
    }
    
    if (!data.rateLimit) {
      warnings.rateLimit = 'Setting a rate limit helps control AI feature usage';
    }

    // Warn about sensitive permissions
    if (data.dataAccess.includes('users')) {
      warnings.sensitiveData = 'User data access requires enhanced security measures';
    }
  }

  return {
    isValid: true, // AI policies are optional
    errors,
    warnings
  };
};

// Step 5 Validation (Compliance & Data Governance)
export const validateStep5 = (data: WizardData): ValidationResult => {
  const errors: Record<string, string> = {};
  const warnings: Record<string, string> = {};

  // Compliance Regions validation
  if (data.complianceRegions.length === 0) {
    warnings.complianceRegions = 'Selecting compliance regions helps ensure proper data governance for global applications';
  }

  // Compliance Frameworks validation
  if (data.complianceFrameworks.length === 0 && data.complianceRegions.length > 0) {
    warnings.complianceFrameworks = 'Consider selecting relevant compliance frameworks for your regions';
  }

  // Compliance Concerns validation (optional but recommended)
  if (!data.complianceConcerns?.trim()) {
    warnings.complianceConcerns = 'Describing compliance concerns helps our team implement proper safeguards';
  } else if (data.complianceConcerns.length < 20) {
    warnings.complianceConcerns = 'Consider providing more detailed compliance concerns';
  }

  return {
    isValid: true, // Step 5 is always valid, just provides warnings
    errors,
    warnings
  };
};


// Step 6 Validation (Workflow Builder)
export const validateStep6 = (data: WizardData): ValidationResult => {
  const errors: Record<string, string> = {};
  const warnings: Record<string, string> = {};

  if (!data.workflowData) {
    warnings.workflowData = 'Designing a workflow helps optimize your AI and data processes';
  }

  return {
    isValid: true, // Workflow is optional
    errors,
    warnings
  };
};

// Step 7 Validation (User Stories)
export const validateStep7 = (data: WizardData): ValidationResult => {
  const errors: Record<string, string> = {};
  const warnings: Record<string, string> = {};

  if (data.userStories.length === 0) {
    warnings.userStories = 'User stories help clarify project requirements and features';
  } else if (data.userStories.length < 3) {
    warnings.userStories = 'Consider adding more user stories to fully capture your requirements';
  }

  return {
    isValid: true, // User stories are optional
    errors,
    warnings
  };
};

// Step 8 Validation (Review)
export const validateStep8 = (data: WizardData): ValidationResult => {
  const errors: Record<string, string> = {};
  const warnings: Record<string, string> = {};

  // Check if minimum requirements are met
  const step1Validation = validateStep1(data);
  if (!step1Validation.isValid) {
    errors.requiredFields = 'Please complete required fields in Project Basics';
  }

  // Overall project readiness
  const totalSteps = 8;
  let completedSteps = 0;
  
  if (step1Validation.isValid) completedSteps++;
      if (data.selectedTemplates.length > 0) completedSteps++;
      if (data.selectedAIFeatures) completedSteps++;
      if (!data.selectedAIFeatures || data.dataAccess.length > 0) completedSteps++;
      if (data.complianceRegions.length > 0) completedSteps++;
      if (data.workflowData) completedSteps++;
      if (data.userStories.length > 0) completedSteps++;

  const completionPercentage = Math.round((completedSteps / totalSteps) * 100);
  
  if (completionPercentage < 30) {
    warnings.projectReadiness = 'Consider adding more details to help our team understand your project';
  }

  return {
    isValid: step1Validation.isValid, // Must have basic project info
    errors,
    warnings
  };
};

// Full wizard validation
export const validateAllSteps = (data: WizardData): StepValidation => {
  return {
    step1: validateStep1(data),
    step2: validateStep2(data),
    step3: validateStep3(data),
    step4: validateStep4(data),
    step5: validateStep5(data),
    step6: validateStep6(data),
    step7: validateStep7(data),
    step8: validateStep8(data)
  };
};

// Get completion percentage for a step
export const getStepCompletion = (stepId: number, data: WizardData): number => {
  switch (stepId) {
    case 1: {
      let completed = 0;
      let total = 4;
      
      if (data.projectName?.trim()) completed++;
      if (data.projectDescription?.trim()) completed++;
      if (data.logo) completed++;
      if (data.successMetrics.length > 0) completed++;
      
      return Math.round((completed / total) * 100);
    }
    case 2: {
      return data.selectedTemplates.length > 0 ? 100 : 50; // 50% for engagement, 100% for selection
    }
    case 3: {
      return data.selectedAIFeatures ? 100 : 50; // 50% for engagement, 100% for selection
    }
    case 4: {
      if (!data.selectedAIFeatures) return 100; // N/A if no AI features
      
      let completed = 0;
      let total = 3;
      
      if (data.dataAccess.length > 0) completed++;
      if (data.externalServices.length > 0) completed++;
      if (data.rateLimit) completed++;
      
      return Math.round((completed / total) * 100);
    }
    case 5: {
      let completed = 0;
      let total = 3;
      
      if (data.complianceRegions.length > 0) completed++;
      if (data.complianceFrameworks.length > 0) completed++;
      if (data.complianceConcerns?.trim()) completed++;
      
      return Math.round((completed / total) * 100);
    }
    case 6: {
      return data.workflowData ? 100 : 50; // 50% for engagement, 100% for workflow design
    }
    case 7: {
      if (data.userStories.length === 0) return 25; // 25% for engagement
      if (data.userStories.length < 3) return 75; // 75% for some stories
      return 100; // 100% for good number of stories
    }
    case 8: {
      const validation = validateStep8(data);
      if (!validation.isValid) return 50; // 50% if basic requirements not met
      
      // Calculate based on overall completion
      const totalSteps = 8;
      let completedSteps = 0;
      
      if (validateStep1(data).isValid) completedSteps++;
      if (data.selectedTemplates.length > 0) completedSteps++;
      if (data.selectedAIFeatures) completedSteps++;
      if (!data.selectedAIFeatures || data.dataAccess.length > 0) completedSteps++;
      if (data.complianceRegions.length > 0) completedSteps++;
      if (data.workflowData) completedSteps++;
      if (data.userStories.length > 0) completedSteps++;
      
      return Math.round((completedSteps / totalSteps) * 100);
    }
    default:
      return 0;
  }
};

// Get overall wizard completion percentage
export const getOverallCompletion = (data: WizardData): number => {
  const totalSteps = 8;
  let totalCompletion = 0;
  
  for (let i = 1; i <= totalSteps; i++) {
    totalCompletion += getStepCompletion(i, data);
  }
  
  return Math.round(totalCompletion / totalSteps);
};
