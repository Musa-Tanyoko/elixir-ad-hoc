import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { createTRPCRouter, publicProcedure, protectedProcedure } from '../trpc';
import { 
  createProjectSchema, 
  projectSchema,
  type Project,
  type ProjectUserStory,
  type AuditLog 
} from '../../schemas';
import { 
  transformWizardDataToProject, 
  transformWizardUserStoriesToProjectStories,
  generateProjectId,
  validateWizardForSubmission 
} from '../../utils/projectTransform';

export const projectRouter = createTRPCRouter({
  /**
   * Creates a new project from wizard data
   */
  create: publicProcedure
    .input(createProjectSchema)
    .output(z.object({
      projectId: z.string(), // Keep as projectId for backward compatibility with frontend
      project: projectSchema,
      userStoryCount: z.number()
    }))
    .mutation(async ({ ctx, input }) => {
      // Require authentication
      const user = ctx.requireAuth();
      
      // Validate wizard data completeness
      const validation = validateWizardForSubmission(input);
      if (!validation.isValid) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Wizard data validation failed',
          cause: validation.errors
        });
      }

      const projectId = generateProjectId();
      const now = new Date();
      
      try {
        // Get organizationId from user context or provide fallback
        let organizationId = user.org_id; // Try to get from custom claims
        
        // If not in custom claims, try to get from user document
        if (!organizationId) {
          try {
            const userDoc = await ctx.db.collection('users').doc(user.uid).get();
            if (userDoc.exists) {
              organizationId = userDoc.data()?.organizationId;
            }
          } catch (error) {
            console.warn('Failed to fetch user document for organizationId:', error);
          }
        }
        
        // If still no organizationId, use a default or throw error
        if (!organizationId) {
          // For now, use a default organization ID - you can customize this
          organizationId = 'org-default';
          console.warn(`No organizationId found for user ${user.uid}, using default: ${organizationId}`);
        }
        
        console.log('Creating project with organizationId:', organizationId);
        
        // Transform wizard data to project entity
        const projectData = transformWizardDataToProject(
          input, 
          user.uid,
          organizationId
        );

        const project: Project = {
          id: projectId, // Changed from projectId to id for admin panel compatibility
          ...projectData,
          createdAt: now,
          updatedAt: now,
          submittedAt: now,
        };

        // Transform user stories
        const userStoryData = transformWizardUserStoriesToProjectStories(input, projectId);
        const userStories: ProjectUserStory[] = userStoryData.map(story => ({
          ...story,
          createdAt: now,
          updatedAt: now,
        }));

        // Use Firestore batch for atomic operation
        const batch = ctx.db.batch();

        // Create project document
        const projectRef = ctx.db.collection('projects').doc(projectId);
        batch.set(projectRef, {
          ...project,
          createdAt: now, // Firestore Timestamp
          updatedAt: now,
          submittedAt: now,
        });

        // Create user story documents
        userStories.forEach(story => {
          const storyRef = ctx.db.collection('userStories').doc(story.storyId);
          batch.set(storyRef, {
            ...story,
            createdAt: now,
            updatedAt: now,
          });
        });

        // Create audit log entry
        const auditLogId = `audit-${projectId}-creation`;
        const auditLog: AuditLog = {
          logId: auditLogId,
          timestamp: now,
          userId: user.uid,
          actor: user.uid,
          action: 'create',
          resourceType: 'project',
          resourceId: projectId,
          changes: {
            projectName: project.name,
            templatesSelected: project.selectedTemplates?.length || 0,
            userStoriesCreated: userStories.length,
            aiFeatures: project.selectedAIFeatures,
          },
          metadata: {
            source: 'wizard_submission',
            completedSteps: input.completedSteps.length,
            totalSteps: 8
          }
        };

        const auditRef = ctx.db.collection('auditLogs').doc(auditLogId);
        batch.set(auditRef, {
          ...auditLog,
          timestamp: now,
        });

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

      } catch (error) {
        console.error('Error creating project:', error);
        
        if (error instanceof TRPCError) {
          throw error;
        }
        
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create project',
          cause: error
        });
      }
    }),

  /**
   * Retrieves a project by ID (for dashboard access)
   */
  getById: publicProcedure
    .input(z.object({ projectId: z.string() }))
    .output(projectSchema.optional())
    .query(async ({ ctx, input }) => {
      // Require authentication
      const user = ctx.requireAuth();
      
      try {
        const projectDoc = await ctx.db.collection('projects').doc(input.projectId).get();
        
        if (!projectDoc.exists) {
          return undefined;
        }

        const projectData = projectDoc.data();
        
        // Check if user has access to this project
        if (projectData?.ownerUid !== user.uid && 
            projectData?.organizationId !== user.org_id) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Access denied to this project'
          });
        }

        // Convert Firestore timestamps to Date objects
        return {
          ...projectData,
          createdAt: projectData?.createdAt?.toDate() || new Date(),
          updatedAt: projectData?.updatedAt?.toDate() || new Date(),
          submittedAt: projectData?.submittedAt?.toDate() || new Date(),
        } as Project;

      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to retrieve project',
          cause: error
        });
      }
    }),

  /**
   * Test endpoint to check authentication and database access
   */
  testAuth: protectedProcedure
    .query(async ({ ctx }) => {
      const user = ctx.user;
      return {
        authenticated: true,
        userId: user.uid,
        email: user.email
      };
    }),

  /**
   * Lists projects for the authenticated user
   */
  list: protectedProcedure
    .input(z.object({
      limit: z.number().min(1).max(100).default(20),
      status: z.enum(['draft', 'submitted', 'in_review', 'approved', 'in_development', 'completed', 'cancelled']).optional()
    }))
    .query(async ({ ctx, input }) => {
      // User is already authenticated via protectedProcedure
      const user = ctx.user;
      
      try {
        console.log('Listing projects for user:', user.uid);
        
        // First, let's try a simple query without orderBy to see if there are any projects
        let query = ctx.db.collection('projects')
          .where('ownerUid', '==', user.uid)
          .limit(input.limit);

        if (input.status) {
          query = query.where('status', '==', input.status);
        }

        const snapshot = await query.get();
        console.log('Found', snapshot.docs.length, 'projects');
        
        const projects: Project[] = snapshot.docs.map((doc: any) => {
          const data = doc.data();
          console.log('Project data:', data);
          
          // Convert Firestore Timestamps to Date objects and normalize data
          const project = {
            ...data,
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate() || new Date(),
            submittedAt: data.submittedAt?.toDate() || new Date(),
            // Keep original status for schema validation, frontend will map it
            status: data.status,
            // Ensure selectedAIFeatures is always a string
            selectedAIFeatures: Array.isArray(data.selectedAIFeatures) 
              ? data.selectedAIFeatures.join(', ') 
              : data.selectedAIFeatures || '',
            // Handle backward compatibility: merge selectedTemplates and selectedAppTemplates
            selectedTemplates: [
              ...(data.selectedTemplates || []),
              ...(data.selectedAppTemplates || [])
            ].slice(0, 2), // Ensure max 2 templates
          } as Project;
          
          console.log('Converted project:', project);
          return project;
        });

        return projects;

      } catch (error) {
        console.error('Error listing projects:', error);
        console.error('Error details:', {
          message: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined,
          name: error instanceof Error ? error.name : 'Unknown'
        });
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to list projects',
          cause: error
        });
      }
    }),

  /**
   * Deletes a project and all related data
   */
  delete: publicProcedure
    .input(z.object({ projectId: z.string() }))
    .output(z.object({
      success: z.boolean(),
      projectId: z.string(),
      deletedCount: z.number()
    }))
    .mutation(async ({ ctx, input }) => {
      // Require authentication
      const user = ctx.requireAuth();
      
      try {
        const { projectId } = input;
        
        // First, verify the project exists and user has access
        const projectDoc = await ctx.db.collection('projects').doc(projectId).get();
        
        if (!projectDoc.exists) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Project not found'
          });
        }

        const projectData = projectDoc.data();
        
        // Check if user has access to delete this project
        if (projectData?.ownerUid !== user.uid && 
            projectData?.organizationId !== user.org_id) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Access denied to delete this project'
          });
        }

        // Use Firestore batch for atomic deletion
        const batch = ctx.db.batch();
        let deletedCount = 0;

        // Delete the project document
        const projectRef = ctx.db.collection('projects').doc(projectId);
        batch.delete(projectRef);
        deletedCount++;

        // Delete all user stories associated with this project
        const userStoriesSnapshot = await ctx.db.collection('userStories')
          .where('projectId', '==', projectId)
          .get();
        
        userStoriesSnapshot.docs.forEach(doc => {
          batch.delete(doc.ref);
          deletedCount++;
        });

        // Create audit log entry for deletion
        const auditLogId = `audit-${projectId}-deletion`;
        const auditLog: AuditLog = {
          logId: auditLogId,
          timestamp: new Date(),
          userId: user.uid,
          actor: user.uid,
          action: 'delete',
          resourceType: 'project',
          resourceId: projectId,
          changes: {
            projectName: projectData?.name || 'Unknown',
            deletedUserStories: userStoriesSnapshot.docs.length,
            deletionReason: 'User initiated deletion'
          },
          metadata: {
            source: 'user_dashboard',
            deletionMethod: 'batch_operation'
          }
        };

        const auditRef = ctx.db.collection('auditLogs').doc(auditLogId);
        batch.set(auditRef, {
          ...auditLog,
          timestamp: new Date(),
        });

        // Commit the batch
        await batch.commit();

        console.log(`Project deleted successfully: ${projectId}`, {
          projectId,
          ownerUid: user.uid,
          deletedCount
        });

        return {
          success: true,
          projectId,
          deletedCount
        };

      } catch (error) {
        console.error('Error deleting project:', error);
        
        if (error instanceof TRPCError) {
          throw error;
        }
        
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to delete project',
          cause: error
        });
      }
    })
});
