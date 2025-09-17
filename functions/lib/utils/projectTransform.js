"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateWizardForSubmission = exports.transformWizardUserStoriesToProjectStories = exports.transformWizardDataToProject = exports.generateUserStoryId = exports.generateProjectId = void 0;
/**
 * Generates a unique project ID
 */
const generateProjectId = () => {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substring(2);
    return `prj-${timestamp}-${random}`;
};
exports.generateProjectId = generateProjectId;
/**
 * Generates a unique user story ID
 */
const generateUserStoryId = (projectId, index) => {
    return `${projectId}-story-${index + 1}`;
};
exports.generateUserStoryId = generateUserStoryId;
/**
 * Transforms wizard data into a Project entity
 */
const transformWizardDataToProject = (wizardData, ownerUid, organizationId) => {
    var _a;
    return {
        name: wizardData.projectName,
        description: wizardData.projectDescription,
        status: 'submitted',
        ownerUid,
        organizationId,
        // Wizard-derived fields
        successMetrics: wizardData.successMetrics,
        selectedTemplates: wizardData.selectedTemplates,
        selectedAIFeatures: wizardData.selectedAIFeatures,
        aiPolicyConfig: {
            dataAccess: wizardData.dataAccess,
            externalServices: wizardData.externalServices,
            rateLimit: wizardData.rateLimit,
        },
        selectedAppTemplates: wizardData.selectedAppTemplates,
        workflowData: wizardData.workflowData,
        // Logo URL (if uploaded)
        logoUrl: (_a = wizardData.logo) === null || _a === void 0 ? void 0 : _a.url,
    };
};
exports.transformWizardDataToProject = transformWizardDataToProject;
/**
 * Transforms wizard user stories into ProjectUserStory entities
 */
const transformWizardUserStoriesToProjectStories = (wizardData, projectId) => {
    return wizardData.userStories.map((story, index) => ({
        storyId: (0, exports.generateUserStoryId)(projectId, index),
        projectId,
        title: `User Story ${index + 1}`,
        description: story.content,
        priority: 'should',
        status: 'draft',
    }));
};
exports.transformWizardUserStoriesToProjectStories = transformWizardUserStoriesToProjectStories;
/**
 * Validates that wizard data is complete enough for project creation
 */
const validateWizardForSubmission = (wizardData) => {
    var _a, _b;
    const errors = [];
    if (!((_a = wizardData.projectName) === null || _a === void 0 ? void 0 : _a.trim())) {
        errors.push('Project name is required');
    }
    if (!((_b = wizardData.projectDescription) === null || _b === void 0 ? void 0 : _b.trim())) {
        errors.push('Project description is required');
    }
    if (wizardData.selectedAppTemplates.length > 2) {
        errors.push('Maximum 2 app templates allowed');
    }
    if (wizardData.userStories.length === 0) {
        errors.push('At least one user story is required');
    }
    // Check if user stories have content
    const emptyStories = wizardData.userStories.filter(story => { var _a; return !((_a = story.content) === null || _a === void 0 ? void 0 : _a.trim()); });
    if (emptyStories.length > 0) {
        errors.push(`${emptyStories.length} user stories are missing content`);
    }
    return {
        isValid: errors.length === 0,
        errors
    };
};
exports.validateWizardForSubmission = validateWizardForSubmission;
//# sourceMappingURL=projectTransform.js.map