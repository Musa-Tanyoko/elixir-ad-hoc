"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.projectRouter = void 0;
const zod_1 = require("zod");
const server_1 = require("@trpc/server");
const trpc_1 = require("../trpc");
const shared_1 = require("@hytel/shared");
const projectTransform_1 = require("../../utils/projectTransform");
exports.projectRouter = (0, trpc_1.createTRPCRouter)({
    /**
     * Creates a new project from wizard data
     */
    create: trpc_1.publicProcedure
        .input(shared_1.createProjectSchema)
        .output(zod_1.z.object({
        projectId: zod_1.z.string(),
        project: shared_1.projectSchema,
        userStoryCount: zod_1.z.number()
    }))
        .mutation(async ({ ctx, input }) => {
        // Require authentication
        const user = ctx.requireAuth();
        const { wizardData } = input;
        // Validate wizard data completeness
        const validation = (0, projectTransform_1.validateWizardForSubmission)(wizardData);
        if (!validation.isValid) {
            throw new server_1.TRPCError({
                code: 'BAD_REQUEST',
                message: 'Wizard data validation failed',
                cause: validation.errors
            });
        }
        const projectId = (0, projectTransform_1.generateProjectId)();
        const now = new Date();
        try {
            // Transform wizard data to project entity
            const projectData = (0, projectTransform_1.transformWizardDataToProject)(wizardData, user.uid, user.org_id // Assuming org_id is in the token claims
            );
            const project = Object.assign(Object.assign({ projectId }, projectData), { createdAt: now, updatedAt: now, submittedAt: now });
            // Transform user stories
            const userStoryData = (0, projectTransform_1.transformWizardUserStoriesToProjectStories)(wizardData, projectId);
            const userStories = userStoryData.map(story => (Object.assign(Object.assign({}, story), { createdAt: now, updatedAt: now })));
            // Use Firestore batch for atomic operation
            const batch = ctx.db.batch();
            // Create project document
            const projectRef = ctx.db.collection('projects').doc(projectId);
            batch.set(projectRef, Object.assign(Object.assign({}, project), { createdAt: now, updatedAt: now, submittedAt: now }));
            // Create user story documents
            userStories.forEach(story => {
                const storyRef = ctx.db.collection('userStories').doc(story.storyId);
                batch.set(storyRef, Object.assign(Object.assign({}, story), { createdAt: now, updatedAt: now }));
            });
            // Create audit log entry
            const auditLogId = `audit-${projectId}-creation`;
            const auditLog = {
                logId: auditLogId,
                timestamp: now,
                userId: user.uid,
                action: 'create',
                resourceType: 'project',
                resourceId: projectId,
                changes: {
                    projectName: project.name,
                    templatesSelected: project.selectedTemplates.length,
                    userStoriesCreated: userStories.length,
                    aiFeatures: project.selectedAIFeatures,
                },
                metadata: {
                    source: 'wizard_submission',
                    completedSteps: wizardData.completedSteps.length,
                    totalSteps: 8
                }
            };
            const auditRef = ctx.db.collection('auditLogs').doc(auditLogId);
            batch.set(auditRef, Object.assign(Object.assign({}, auditLog), { timestamp: now }));
            // Commit the batch
            await batch.commit();
            console.log(`Project created successfully: ${projectId}`, {
                projectId,
                ownerUid: user.uid,
                userStoryCount: userStories.length
            });
            return {
                projectId,
                project,
                userStoryCount: userStories.length
            };
        }
        catch (error) {
            console.error('Error creating project:', error);
            if (error instanceof server_1.TRPCError) {
                throw error;
            }
            throw new server_1.TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Failed to create project',
                cause: error
            });
        }
    }),
    /**
     * Retrieves a project by ID (for dashboard access)
     */
    getById: trpc_1.publicProcedure
        .input(zod_1.z.object({ projectId: zod_1.z.string() }))
        .output(shared_1.projectSchema.optional())
        .query(async ({ ctx, input }) => {
        var _a, _b, _c;
        // Require authentication
        const user = ctx.requireAuth();
        try {
            const projectDoc = await ctx.db.collection('projects').doc(input.projectId).get();
            if (!projectDoc.exists) {
                return undefined;
            }
            const projectData = projectDoc.data();
            // Check if user has access to this project
            if ((projectData === null || projectData === void 0 ? void 0 : projectData.ownerUid) !== user.uid &&
                (projectData === null || projectData === void 0 ? void 0 : projectData.organizationId) !== user.org_id) {
                throw new server_1.TRPCError({
                    code: 'FORBIDDEN',
                    message: 'Access denied to this project'
                });
            }
            // Convert Firestore timestamps to Date objects
            return Object.assign(Object.assign({}, projectData), { createdAt: ((_a = projectData === null || projectData === void 0 ? void 0 : projectData.createdAt) === null || _a === void 0 ? void 0 : _a.toDate()) || new Date(), updatedAt: ((_b = projectData === null || projectData === void 0 ? void 0 : projectData.updatedAt) === null || _b === void 0 ? void 0 : _b.toDate()) || new Date(), submittedAt: ((_c = projectData === null || projectData === void 0 ? void 0 : projectData.submittedAt) === null || _c === void 0 ? void 0 : _c.toDate()) || new Date() });
        }
        catch (error) {
            if (error instanceof server_1.TRPCError) {
                throw error;
            }
            throw new server_1.TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Failed to retrieve project',
                cause: error
            });
        }
    }),
    /**
     * Lists projects for the authenticated user
     */
    list: trpc_1.publicProcedure
        .input(zod_1.z.object({
        limit: zod_1.z.number().min(1).max(100).default(20),
        status: zod_1.z.enum(['draft', 'submitted', 'in_review', 'approved', 'in_development', 'completed', 'cancelled']).optional()
    }))
        .output(zod_1.z.array(shared_1.projectSchema))
        .query(async ({ ctx, input }) => {
        // Require authentication
        const user = ctx.requireAuth();
        try {
            let query = ctx.db.collection('projects')
                .where('ownerUid', '==', user.uid)
                .orderBy('createdAt', 'desc')
                .limit(input.limit);
            if (input.status) {
                query = query.where('status', '==', input.status);
            }
            const snapshot = await query.get();
            const projects = snapshot.docs.map((doc) => {
                var _a, _b, _c;
                const data = doc.data();
                return Object.assign(Object.assign({}, data), { createdAt: ((_a = data.createdAt) === null || _a === void 0 ? void 0 : _a.toDate()) || new Date(), updatedAt: ((_b = data.updatedAt) === null || _b === void 0 ? void 0 : _b.toDate()) || new Date(), submittedAt: ((_c = data.submittedAt) === null || _c === void 0 ? void 0 : _c.toDate()) || new Date() });
            });
            return projects;
        }
        catch (error) {
            throw new server_1.TRPCError({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Failed to list projects',
                cause: error
            });
        }
    })
});
//# sourceMappingURL=project.js.map