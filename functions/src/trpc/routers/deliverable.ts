import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import { createTRPCRouter, publicProcedure } from '../trpc';
import {
  deliverableSchema,
  createDeliverableSchema,
  updateDeliverableSchema,
  type Deliverable,
  type CreateDeliverableInput,
  type UpdateDeliverableInput,
  type AuditLog
} from '../../schemas';

export const deliverableRouter = createTRPCRouter({
  /**
   * Creates a new deliverable for a project
   */
  create: publicProcedure
    .input(createDeliverableSchema)
    .output(z.object({
      deliverableId: z.string(),
      deliverable: deliverableSchema
    }))
    .mutation(async ({ ctx, input }) => {
      // Require authentication
      const user = ctx.requireAuth();

      const { projectId, title, description, dueDate, demoLink } = input;
      const now = new Date();

      try {
        // Verify project exists and user has access
        const projectDoc = await ctx.db.collection('projects').doc(projectId).get();

        if (!projectDoc.exists) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Project not found'
          });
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

        // Generate deliverable ID
        const deliverableId = `deliverable-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        // Create deliverable data
        const deliverable: Deliverable = {
          id: deliverableId,
          projectId,
          title,
          description,
          status: 'pending',
          version: 1,
          demoLink,
          feedback: [],
          changeHistory: [],
          dueDate,
          createdAt: now,
          updatedAt: now,
        };

        // Use Firestore batch for atomic operation
        const batch = ctx.db.batch();

        // Create deliverable document in subcollection
        const deliverableRef = ctx.db
          .collection('projects')
          .doc(projectId)
          .collection('deliverables')
          .doc(deliverableId);

        batch.set(deliverableRef, {
          ...deliverable,
          createdAt: now, // Firestore Timestamp
          updatedAt: now,
          dueDate: dueDate, // Firestore Timestamp
        });

        // Create audit log entry
        const auditLogId = `audit-${deliverableId}-creation`;
        const auditLog: AuditLog = {
          logId: auditLogId,
          timestamp: now,
          userId: user.uid,
          actor: user.uid,
          action: 'create',
          resourceType: 'deliverable',
          resourceId: deliverableId,
          changes: {
            title,
            description,
            dueDate: dueDate.toISOString(),
            projectId
          },
          metadata: {
            source: 'deliverable_creation',
            projectId
          }
        };

        const auditRef = ctx.db.collection('auditLogs').doc(auditLogId);
        batch.set(auditRef, {
          ...auditLog,
          timestamp: now,
        });

        // Commit the batch
        await batch.commit();

        console.log(`Deliverable created successfully: ${deliverableId}`, {
          deliverableId,
          projectId,
          ownerUid: user.uid
        });

        return {
          deliverableId,
          deliverable
        };

      } catch (error) {
        console.error('Error creating deliverable:', error);

        if (error instanceof TRPCError) {
          throw error;
        }

        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create deliverable',
          cause: error
        });
      }
    }),

  /**
   * Retrieves all deliverables for a project
   */
  listByProject: publicProcedure
    .input(z.object({ projectId: z.string() }))
    .output(z.array(deliverableSchema))
    .query(async ({ ctx, input }) => {
      // Require authentication
      const user = ctx.requireAuth();

      const { projectId } = input;

      try {
        // Verify project exists and user has access
        const projectDoc = await ctx.db.collection('projects').doc(projectId).get();

        if (!projectDoc.exists) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Project not found'
          });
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

        // Get deliverables from subcollection
        const deliverablesSnapshot = await ctx.db
          .collection('projects')
          .doc(projectId)
          .collection('deliverables')
          .orderBy('createdAt', 'desc')
          .get();

        const deliverables: Deliverable[] = deliverablesSnapshot.docs.map((doc: any) => {
          const data = doc.data();
          return {
            ...data,
            createdAt: data.createdAt?.toDate() || new Date(),
            updatedAt: data.updatedAt?.toDate() || new Date(),
            dueDate: data.dueDate?.toDate() || new Date(),
            // Convert feedback timestamps
            feedback: (data.feedback || []).map((f: any) => ({
              ...f,
              createdAt: f.createdAt?.toDate() || new Date(),
              updatedAt: f.updatedAt?.toDate() || new Date(),
            })),
            // Convert change history timestamps
            changeHistory: (data.changeHistory || []).map((ch: any) => ({
              ...ch,
              createdAt: ch.createdAt?.toDate() || new Date(),
            })),
          } as Deliverable;
        });

        return deliverables;

      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }

        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to retrieve deliverables',
          cause: error
        });
      }
    }),

  /**
   * Updates a deliverable
   */
  update: publicProcedure
    .input(updateDeliverableSchema)
    .output(deliverableSchema)
    .mutation(async ({ ctx, input }) => {
      // Require authentication
      const user = ctx.requireAuth();

      const { id, ...updateData } = input;
      const now = new Date();

      try {
        // First, get the current deliverable to verify access
        const deliverableSnapshot = await ctx.db
          .collectionGroup('deliverables')
          .where('id', '==', id)
          .limit(1)
          .get();

        if (deliverableSnapshot.empty) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Deliverable not found'
          });
        }

        const deliverableDoc = deliverableSnapshot.docs[0];
        const currentData = deliverableDoc.data();

        // Verify project access
        const projectDoc = await ctx.db.collection('projects').doc(currentData.projectId).get();
        const projectData = projectDoc.data();

        if (projectData?.ownerUid !== user.uid &&
          projectData?.organizationId !== user.org_id) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Access denied to this deliverable'
          });
        }

        // Prepare update data
        const updatedDeliverable = {
          ...currentData,
          ...updateData,
          updatedAt: now,
          // Increment version if status changed
          version: updateData.status && updateData.status !== currentData.status
            ? currentData.version + 1
            : currentData.version,
        };

        // Use Firestore batch for atomic operation
        const batch = ctx.db.batch();

        // Update deliverable document
        batch.update(deliverableDoc.ref, {
          ...updateData,
          updatedAt: now,
          version: updatedDeliverable.version,
        });

        // Create audit log entry
        const auditLogId = `audit-${id}-update-${Date.now()}`;
        const auditLog: AuditLog = {
          logId: auditLogId,
          timestamp: now,
          userId: user.uid,
          actor: user.uid,
          action: 'update',
          resourceType: 'deliverable',
          resourceId: id,
          changes: updateData,
          metadata: {
            source: 'deliverable_update',
            projectId: currentData.projectId,
            previousVersion: currentData.version,
            newVersion: updatedDeliverable.version
          }
        };

        const auditRef = ctx.db.collection('auditLogs').doc(auditLogId);
        batch.set(auditRef, {
          ...auditLog,
          timestamp: now,
        });

        // Commit the batch
        await batch.commit();

        console.log(`Deliverable updated successfully: ${id}`, {
          deliverableId: id,
          projectId: currentData.projectId,
          ownerUid: user.uid
        });

        // Return updated deliverable with proper date conversion
        return {
          ...updatedDeliverable,
          createdAt: currentData.createdAt?.toDate() || new Date(),
          updatedAt: now,
          dueDate: updatedDeliverable.dueDate || currentData.dueDate?.toDate() || new Date(),
          feedback: (currentData.feedback || []).map((f: any) => ({
            ...f,
            createdAt: f.createdAt?.toDate() || new Date(),
            updatedAt: f.updatedAt?.toDate() || new Date(),
          })),
          changeHistory: (currentData.changeHistory || []).map((ch: any) => ({
            ...ch,
            createdAt: ch.createdAt?.toDate() || new Date(),
          })),
        } as Deliverable;

      } catch (error) {
        console.error('Error updating deliverable:', error);

        if (error instanceof TRPCError) {
          throw error;
        }

        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update deliverable',
          cause: error
        });
      }
    }),

  /**
   * Adds feedback to a deliverable
   */
  addFeedback: publicProcedure
    .input(z.object({
      deliverableId: z.string(),
      content: z.string().min(1, 'Feedback content is required')
    }))
    .output(deliverableSchema)
    .mutation(async ({ ctx, input }) => {
      // Require authentication
      const user = ctx.requireAuth();

      const { deliverableId, content } = input;
      const now = new Date();

      try {
        // Get the current deliverable
        const deliverableSnapshot = await ctx.db
          .collectionGroup('deliverables')
          .where('id', '==', deliverableId)
          .limit(1)
          .get();

        if (deliverableSnapshot.empty) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Deliverable not found'
          });
        }

        const deliverableDoc = deliverableSnapshot.docs[0];
        const currentData = deliverableDoc.data();

        // Verify project access
        const projectDoc = await ctx.db.collection('projects').doc(currentData.projectId).get();
        const projectData = projectDoc.data();

        if (projectData?.ownerUid !== user.uid &&
          projectData?.organizationId !== user.org_id) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Access denied to this deliverable'
          });
        }

        // Create new feedback
        const feedbackId = `feedback-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const newFeedback = {
          id: feedbackId,
          content,
          createdAt: now,
          updatedAt: now,
        };

        // Update deliverable with new feedback
        const updatedFeedback = [...(currentData.feedback || []), newFeedback];

        // Use Firestore batch for atomic operation
        const batch = ctx.db.batch();

        // Update deliverable document
        batch.update(deliverableDoc.ref, {
          feedback: updatedFeedback,
          updatedAt: now,
        });

        // Create audit log entry
        const auditLogId = `audit-${deliverableId}-feedback-${Date.now()}`;
        const auditLog: AuditLog = {
          logId: auditLogId,
          timestamp: now,
          userId: user.uid,
          actor: user.uid,
          action: 'update',
          resourceType: 'deliverable',
          resourceId: deliverableId,
          changes: {
            feedbackAdded: feedbackId,
            feedbackContent: content
          },
          metadata: {
            source: 'feedback_addition',
            projectId: currentData.projectId
          }
        };

        const auditRef = ctx.db.collection('auditLogs').doc(auditLogId);
        batch.set(auditRef, {
          ...auditLog,
          timestamp: now,
        });

        // Commit the batch
        await batch.commit();

        // Update corresponding design task with feedback
        await updateDesignTaskWithFeedback(ctx.db, currentData.projectId, content, now);

        console.log(`Feedback added to deliverable: ${deliverableId}`, {
          deliverableId,
          feedbackId,
          projectId: currentData.projectId,
          ownerUid: user.uid
        });

        // Return updated deliverable
        return {
          ...currentData,
          feedback: updatedFeedback,
          updatedAt: now,
          createdAt: currentData.createdAt?.toDate() || new Date(),
          dueDate: currentData.dueDate?.toDate() || new Date(),
          changeHistory: (currentData.changeHistory || []).map((ch: any) => ({
            ...ch,
            createdAt: ch.createdAt?.toDate() || new Date(),
          })),
        } as Deliverable;

      } catch (error) {
        console.error('Error adding feedback to deliverable:', error);

        if (error instanceof TRPCError) {
          throw error;
        }

        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to add feedback to deliverable',
          cause: error
        });
      }
    }),

  /**
   * Deletes a deliverable
   */
  delete: publicProcedure
    .input(z.object({ deliverableId: z.string() }))
    .output(z.object({
      success: z.boolean(),
      deliverableId: z.string()
    }))
    .mutation(async ({ ctx, input }) => {
      // Require authentication
      const user = ctx.requireAuth();

      const { deliverableId } = input;

      try {
        // Get the current deliverable
        const deliverableSnapshot = await ctx.db
          .collectionGroup('deliverables')
          .where('id', '==', deliverableId)
          .limit(1)
          .get();

        if (deliverableSnapshot.empty) {
          throw new TRPCError({
            code: 'NOT_FOUND',
            message: 'Deliverable not found'
          });
        }

        const deliverableDoc = deliverableSnapshot.docs[0];
        const currentData = deliverableDoc.data();

        // Verify project access
        const projectDoc = await ctx.db.collection('projects').doc(currentData.projectId).get();
        const projectData = projectDoc.data();

        if (projectData?.ownerUid !== user.uid &&
          projectData?.organizationId !== user.org_id) {
          throw new TRPCError({
            code: 'FORBIDDEN',
            message: 'Access denied to delete this deliverable'
          });
        }

        // Use Firestore batch for atomic operation
        const batch = ctx.db.batch();

        // Delete deliverable document
        batch.delete(deliverableDoc.ref);

        // Create audit log entry
        const auditLogId = `audit-${deliverableId}-deletion`;
        const auditLog: AuditLog = {
          logId: auditLogId,
          timestamp: new Date(),
          userId: user.uid,
          actor: user.uid,
          action: 'delete',
          resourceType: 'deliverable',
          resourceId: deliverableId,
          changes: {
            title: currentData.title,
            status: currentData.status,
            projectId: currentData.projectId
          },
          metadata: {
            source: 'deliverable_deletion',
            projectId: currentData.projectId
          }
        };

        const auditRef = ctx.db.collection('auditLogs').doc(auditLogId);
        batch.set(auditRef, {
          ...auditLog,
          timestamp: new Date(),
        });

        // Commit the batch
        await batch.commit();

        console.log(`Deliverable deleted successfully: ${deliverableId}`, {
          deliverableId,
          projectId: currentData.projectId,
          ownerUid: user.uid
        });

        return {
          success: true,
          deliverableId
        };

      } catch (error) {
        console.error('Error deleting deliverable:', error);

        if (error instanceof TRPCError) {
          throw error;
        }

        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to delete deliverable',
          cause: error
        });
      }
    })
});

// Helper function to update design task with feedback
async function updateDesignTaskWithFeedback(db: any, projectId: string, feedbackContent: string, timestamp: Date): Promise<void> {
  try {
    console.log('Updating design task with feedback:', { projectId, feedbackContent });

    // Find the design task for this project
    const designTasksQuery = db.collection('design_tasks')
      .where('projectId', '==', projectId)
      .where('projectStatus', 'in', ['development', 'approved']);

    const designTasksSnapshot = await designTasksQuery.get();

    if (designTasksSnapshot.empty) {
      console.log('No design tasks found for project:', projectId);
      return;
    }

    // Update the first design task with feedback
    const designTaskDoc = designTasksSnapshot.docs[0];
    await designTaskDoc.ref.update({
      feedback: feedbackContent,
      feedbackDate: timestamp,
      updatedAt: timestamp
    });

    console.log('Design task updated with feedback successfully');
  } catch (error) {
    console.error('Error updating design task with feedback:', error);
    // Don't throw error to avoid breaking the main flow
  }
}
