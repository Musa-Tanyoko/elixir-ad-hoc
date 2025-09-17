"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const projectTransform_1 = require("./projectTransform");
const mockWizardData = {
    projectName: 'Test Project',
    projectDescription: 'A comprehensive test project for validation',
    logo: {
        id: 'logo-1',
        name: 'logo.png',
        size: 1024,
        type: 'image/png',
        url: 'https://example.com/logo.png'
    },
    successMetrics: ['user-growth', 'revenue'],
    selectedTemplates: ['ecommerce', 'saas'],
    selectedAIFeatures: 'recommendation-engine',
    dataAccess: ['user-profiles', 'purchase-history'],
    externalServices: ['stripe', 'sendgrid'],
    rateLimit: '1000 actions/hour',
    selectedAppTemplates: ['react-web', 'react-native'],
    workflowData: {
        nodes: [{ id: 'node-1', type: 'start' }],
        edges: []
    },
    userStories: [
        {
            id: 'story-1',
            content: 'As a user, I want to browse products so that I can find items to purchase',
            createdAt: new Date('2024-01-01')
        },
        {
            id: 'story-2',
            content: 'As a user, I want to add items to cart so that I can purchase multiple items',
            createdAt: new Date('2024-01-02')
        }
    ],
    currentStep: 8,
    completedSteps: [1, 2, 3, 4, 5, 6, 7, 8],
    lastUpdated: new Date('2024-01-15')
};
(0, vitest_1.describe)('Project Transform Utils', () => {
    (0, vitest_1.describe)('generateProjectId', () => {
        (0, vitest_1.it)('should generate unique project IDs', () => {
            const id1 = (0, projectTransform_1.generateProjectId)();
            const id2 = (0, projectTransform_1.generateProjectId)();
            (0, vitest_1.expect)(id1).toMatch(/^prj-[a-z0-9]+-[a-z0-9]+$/);
            (0, vitest_1.expect)(id2).toMatch(/^prj-[a-z0-9]+-[a-z0-9]+$/);
            (0, vitest_1.expect)(id1).not.toBe(id2);
        });
    });
    (0, vitest_1.describe)('generateUserStoryId', () => {
        (0, vitest_1.it)('should generate story IDs with project prefix and index', () => {
            const projectId = 'prj-123';
            const storyId1 = (0, projectTransform_1.generateUserStoryId)(projectId, 0);
            const storyId2 = (0, projectTransform_1.generateUserStoryId)(projectId, 1);
            (0, vitest_1.expect)(storyId1).toBe('prj-123-story-1');
            (0, vitest_1.expect)(storyId2).toBe('prj-123-story-2');
        });
    });
    (0, vitest_1.describe)('transformWizardDataToProject', () => {
        (0, vitest_1.it)('should transform complete wizard data to project entity', () => {
            const ownerUid = 'user-123';
            const organizationId = 'org-456';
            const result = (0, projectTransform_1.transformWizardDataToProject)(mockWizardData, ownerUid, organizationId);
            (0, vitest_1.expect)(result).toEqual({
                name: 'Test Project',
                description: 'A comprehensive test project for validation',
                status: 'submitted',
                ownerUid: 'user-123',
                organizationId: 'org-456',
                successMetrics: ['user-growth', 'revenue'],
                selectedTemplates: ['ecommerce', 'saas'],
                selectedAIFeatures: 'recommendation-engine',
                aiPolicyConfig: {
                    dataAccess: ['user-profiles', 'purchase-history'],
                    externalServices: ['stripe', 'sendgrid'],
                    rateLimit: '1000 actions/hour',
                },
                selectedAppTemplates: ['react-web', 'react-native'],
                workflowData: {
                    nodes: [{ id: 'node-1', type: 'start' }],
                    edges: []
                },
                logoUrl: 'https://example.com/logo.png'
            });
        });
        (0, vitest_1.it)('should handle wizard data without logo', () => {
            const wizardDataWithoutLogo = Object.assign(Object.assign({}, mockWizardData), { logo: undefined });
            const result = (0, projectTransform_1.transformWizardDataToProject)(wizardDataWithoutLogo, 'user-123');
            (0, vitest_1.expect)(result.logoUrl).toBeUndefined();
        });
        (0, vitest_1.it)('should handle wizard data without organization', () => {
            const result = (0, projectTransform_1.transformWizardDataToProject)(mockWizardData, 'user-123');
            (0, vitest_1.expect)(result.organizationId).toBeUndefined();
        });
    });
    (0, vitest_1.describe)('transformWizardUserStoriesToProjectStories', () => {
        (0, vitest_1.it)('should transform wizard user stories to project stories', () => {
            const projectId = 'prj-123';
            const result = (0, projectTransform_1.transformWizardUserStoriesToProjectStories)(mockWizardData, projectId);
            (0, vitest_1.expect)(result).toHaveLength(2);
            (0, vitest_1.expect)(result[0]).toEqual({
                storyId: 'prj-123-story-1',
                projectId: 'prj-123',
                title: 'User Story 1',
                description: 'As a user, I want to browse products so that I can find items to purchase',
                priority: 'should',
                status: 'draft'
            });
            (0, vitest_1.expect)(result[1]).toEqual({
                storyId: 'prj-123-story-2',
                projectId: 'prj-123',
                title: 'User Story 2',
                description: 'As a user, I want to add items to cart so that I can purchase multiple items',
                priority: 'should',
                status: 'draft'
            });
        });
        (0, vitest_1.it)('should handle empty user stories', () => {
            const wizardDataWithoutStories = Object.assign(Object.assign({}, mockWizardData), { userStories: [] });
            const result = (0, projectTransform_1.transformWizardUserStoriesToProjectStories)(wizardDataWithoutStories, 'prj-123');
            (0, vitest_1.expect)(result).toHaveLength(0);
        });
    });
    (0, vitest_1.describe)('validateWizardForSubmission', () => {
        (0, vitest_1.it)('should validate complete wizard data', () => {
            const result = (0, projectTransform_1.validateWizardForSubmission)(mockWizardData);
            (0, vitest_1.expect)(result.isValid).toBe(true);
            (0, vitest_1.expect)(result.errors).toHaveLength(0);
        });
        (0, vitest_1.it)('should reject wizard data without project name', () => {
            const invalidData = Object.assign(Object.assign({}, mockWizardData), { projectName: '' });
            const result = (0, projectTransform_1.validateWizardForSubmission)(invalidData);
            (0, vitest_1.expect)(result.isValid).toBe(false);
            (0, vitest_1.expect)(result.errors).toContain('Project name is required');
        });
        (0, vitest_1.it)('should reject wizard data without project description', () => {
            const invalidData = Object.assign(Object.assign({}, mockWizardData), { projectDescription: '   ' });
            const result = (0, projectTransform_1.validateWizardForSubmission)(invalidData);
            (0, vitest_1.expect)(result.isValid).toBe(false);
            (0, vitest_1.expect)(result.errors).toContain('Project description is required');
        });
        (0, vitest_1.it)('should reject wizard data with too many app templates', () => {
            const invalidData = Object.assign(Object.assign({}, mockWizardData), { selectedAppTemplates: ['template1', 'template2', 'template3'] });
            const result = (0, projectTransform_1.validateWizardForSubmission)(invalidData);
            (0, vitest_1.expect)(result.isValid).toBe(false);
            (0, vitest_1.expect)(result.errors).toContain('Maximum 2 app templates allowed');
        });
        (0, vitest_1.it)('should reject wizard data without user stories', () => {
            const invalidData = Object.assign(Object.assign({}, mockWizardData), { userStories: [] });
            const result = (0, projectTransform_1.validateWizardForSubmission)(invalidData);
            (0, vitest_1.expect)(result.isValid).toBe(false);
            (0, vitest_1.expect)(result.errors).toContain('At least one user story is required');
        });
        (0, vitest_1.it)('should reject wizard data with empty user stories', () => {
            const invalidData = Object.assign(Object.assign({}, mockWizardData), { userStories: [
                    { id: 'story-1', content: 'Valid story', createdAt: new Date() },
                    { id: 'story-2', content: '', createdAt: new Date() },
                    { id: 'story-3', content: '   ', createdAt: new Date() }
                ] });
            const result = (0, projectTransform_1.validateWizardForSubmission)(invalidData);
            (0, vitest_1.expect)(result.isValid).toBe(false);
            (0, vitest_1.expect)(result.errors).toContain('2 user stories are missing content');
        });
        (0, vitest_1.it)('should collect multiple validation errors', () => {
            const invalidData = Object.assign(Object.assign({}, mockWizardData), { projectName: '', projectDescription: '', selectedAppTemplates: ['t1', 't2', 't3'], userStories: [] });
            const result = (0, projectTransform_1.validateWizardForSubmission)(invalidData);
            (0, vitest_1.expect)(result.isValid).toBe(false);
            (0, vitest_1.expect)(result.errors).toHaveLength(4);
            (0, vitest_1.expect)(result.errors).toContain('Project name is required');
            (0, vitest_1.expect)(result.errors).toContain('Project description is required');
            (0, vitest_1.expect)(result.errors).toContain('Maximum 2 app templates allowed');
            (0, vitest_1.expect)(result.errors).toContain('At least one user story is required');
        });
    });
});
//# sourceMappingURL=projectTransform.test.js.map