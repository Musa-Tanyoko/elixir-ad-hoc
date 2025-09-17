import { z } from 'zod';

// User Story Schema
export const userStorySchema = z.object({
  id: z.string(),
  content: z.string().min(1, 'User story content is required'),
  createdAt: z.date(),
});

// File Upload Schema  
export const fileUploadSchema = z.object({
  id: z.string(),
  name: z.string(),
  size: z.number(),
  type: z.string(),
  url: z.string().url().optional(),
});

// Site Example Schema for reference images
export const siteExampleSchema = z.object({
  id: z.string(),
  name: z.string(),
  size: z.number(),
  url: z.string(),
  description: z.string().optional(),
});

// Priority Schema for projects
export const prioritySchema = z.enum(['low', 'medium', 'high']);

// Wizard Data Schema (matches frontend types) with preprocessing for date conversion
export const wizardDataSchema = z.preprocess((data: any) => {
  // Convert string dates to Date objects
  if (data && typeof data === 'object') {
    if (data.lastUpdated && typeof data.lastUpdated === 'string') {
      data.lastUpdated = new Date(data.lastUpdated);
    }
    if (data.estimatedStart && typeof data.estimatedStart === 'string') {
      data.estimatedStart = new Date(data.estimatedStart);
    }
    if (data.estimatedEnd && typeof data.estimatedEnd === 'string') {
      data.estimatedEnd = new Date(data.estimatedEnd);
    }
    if (data.userStories && Array.isArray(data.userStories)) {
      data.userStories = data.userStories.map((story: any) => ({
        ...story,
        createdAt: story.createdAt ? new Date(story.createdAt) : new Date()
      }));
    }
  }
  return data;
}, z.object({
  // Client-provided fields  
  projectName: z.string().min(1, 'Project name is required').max(100, 'Project name too long'),
  projectDescription: z.string().min(1, 'Project description is required').max(1000, 'Project description too long'),
  logo: fileUploadSchema.optional(),
  siteExamples: z.array(siteExampleSchema).max(3, 'Maximum 3 site examples allowed'),
  
  // Admin-populated fields (optional in wizard, required in final project)
  clientName: z.string().default(''), // Admin assigns
  clientId: z.string().default(''), // Admin assigns  
  priority: prioritySchema.default('medium'), // Admin assesses
  requirements: z.array(z.string()).default([]), // Collected through wizard flow
  deliverables: z.array(z.string()).default([]), // Admin defines
  estimatedStart: z.date().optional(), // Admin plans
  estimatedEnd: z.date().optional(), // Admin plans
  
  // Existing wizard fields
  successMetrics: z.array(z.string()),
  selectedTemplates: z.array(z.string()).max(2, 'Maximum 2 templates allowed'),
  selectedAIFeatures: z.string(),
  dataAccess: z.array(z.string()),
  externalServices: z.array(z.string()),
  rateLimit: z.string().default('100 actions/hour'),
  workflowData: z.any().nullable(),
  userStories: z.array(userStorySchema),
  currentStep: z.number().min(1).max(8),
  completedSteps: z.array(z.number()),
  lastUpdated: z.date(),
}));

// Project Status Enum (updated for admin panel compatibility)
export const projectStatusSchema = z.enum([
  'draft',
  'pending',    // Changed from 'submitted' for admin panel compatibility
  'submitted', 
  'in_review',
  'approved',
  'in_development',
  'completed',
  'cancelled'
]);

// Project Entity Schema (updated for admin panel compatibility)
export const projectSchema = z.object({
  id: z.string(),  // Changed from projectId for admin panel compatibility
  name: z.string().min(1).max(100),
  description: z.string().min(1).max(1000),
  status: projectStatusSchema.default('pending'),  // Changed default to pending
  ownerUid: z.string(),
  organizationId: z.string().optional(),
  
  // Client information for admin panel
  clientId: z.string().min(1, 'Client ID is required'),
  clientName: z.string().min(1, 'Client name is required'),
  
  // Priority and project planning
  priority: prioritySchema,
  requirements: z.array(z.string()),
  deliverables: z.array(z.string()),
  estimatedStart: z.date(),
  estimatedEnd: z.date(),
  
  // Wizard-derived fields
  successMetrics: z.array(z.string()).optional(),
  selectedTemplates: z.array(z.string()).optional(),
  selectedAIFeatures: z.string(),
  aiPolicyConfig: z.object({
    dataAccess: z.array(z.string()),
    externalServices: z.array(z.string()),
    rateLimit: z.string(),
  }).optional(),
  workflowData: z.any().nullable().optional(),
  
  // Metadata
  createdAt: z.date(),
  updatedAt: z.date(),
  submittedAt: z.date(),
  logoUrl: z.string().url().optional(),
  siteExampleUrls: z.array(z.string().url()).max(3, 'Maximum 3 site examples').default([]),
});

// Project Creation Input Schema
export const createProjectSchema = wizardDataSchema;

// User Story Entity Schema (linked to project)
export const projectUserStorySchema = z.object({
  storyId: z.string(),
  projectId: z.string(), 
  content: z.string().min(1),
  priority: z.enum(['must', 'should', 'could', 'wont', 'medium']).default('should'), // MoSCoW prioritization
  status: z.enum(['draft', 'ready', 'in_progress', 'completed', 'cancelled', 'todo']).default('draft'),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Deliverable Status Enum
export const deliverableStatusSchema = z.enum([
  'pending',
  'approved', 
  'changes_requested'
]);

// Feedback Schema
export const feedbackSchema = z.object({
  id: z.string(),
  content: z.string().min(1, 'Feedback content is required'),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Change History Item Schema
export const changeHistoryItemSchema = z.object({
  id: z.string(),
  description: z.string().min(1, 'Change description is required'),
  createdAt: z.date(),
});

// Demo Link Schema
export const demoLinkSchema = z.object({
  url: z.string().url('Invalid demo URL'),
  description: z.string().min(1, 'Demo description is required'),
});

// Deliverable Schema
export const deliverableSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  title: z.string().min(1, 'Deliverable title is required').max(200, 'Title too long'),
  description: z.string().min(1, 'Deliverable description is required').max(2000, 'Description too long'),
  status: deliverableStatusSchema.default('pending'),
  version: z.number().min(1).default(1),
  demoLink: demoLinkSchema.optional(),
  feedback: z.array(feedbackSchema).default([]),
  changeHistory: z.array(changeHistoryItemSchema).default([]),
  dueDate: z.date(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Deliverable Creation Input Schema
export const createDeliverableSchema = z.object({
  projectId: z.string(),
  title: z.string().min(1, 'Deliverable title is required').max(200, 'Title too long'),
  description: z.string().min(1, 'Deliverable description is required').max(2000, 'Description too long'),
  dueDate: z.date(),
  demoLink: demoLinkSchema.optional(),
});

// Deliverable Update Input Schema
export const updateDeliverableSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(200).optional(),
  description: z.string().min(1).max(2000).optional(),
  status: deliverableStatusSchema.optional(),
  demoLink: demoLinkSchema.optional(),
  dueDate: z.date().optional(),
});

// Audit Log Schema
export const auditLogSchema = z.object({
  logId: z.string(),
  timestamp: z.date(),
  userId: z.string(),
  actor: z.string(),
  action: z.enum(['create', 'update', 'delete', 'view', 'submit']),
  resourceType: z.enum(['project', 'user_story', 'wizard_data', 'agent_policy', 'deliverable']),
  resourceId: z.string(),
  changes: z.record(z.string(), z.any()).optional(),
  metadata: z.record(z.string(), z.any()).optional(),
});

// Input schemas (for frontend data)
const userStoryInputSchema = z.object({
  id: z.string(),
  content: z.string().min(1, 'User story content is required'),
  createdAt: z.string(),
});

const wizardDataInputSchema = z.object({
  projectName: z.string().min(1, 'Project name is required').max(100, 'Project name too long'),
  projectDescription: z.string().min(1, 'Project description is required').max(1000, 'Project description too long'),
  logo: fileUploadSchema.optional(),
  successMetrics: z.array(z.string()),
  selectedTemplates: z.array(z.string()).max(2, 'Maximum 2 templates allowed'),
  selectedAIFeatures: z.string(),
  dataAccess: z.array(z.string()),
  externalServices: z.array(z.string()),
  rateLimit: z.string().default('100 actions/hour'),
  workflowData: z.any().nullable(),
  userStories: z.array(userStoryInputSchema),
  currentStep: z.number().min(1).max(8),
  completedSteps: z.array(z.number()),
  lastUpdated: z.string(),
});

// Export types for TypeScript usage
export type WizardData = z.infer<typeof wizardDataSchema>;
export type WizardDataInput = z.infer<typeof wizardDataInputSchema>;
export type Project = z.infer<typeof projectSchema>;
export type ProjectStatus = z.infer<typeof projectStatusSchema>;
export type Priority = z.infer<typeof prioritySchema>;
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type ProjectUserStory = z.infer<typeof projectUserStorySchema>;
export type AuditLog = z.infer<typeof auditLogSchema>;
export type FileUpload = z.infer<typeof fileUploadSchema>;
export type UserStory = z.infer<typeof userStorySchema>;
export type UserStoryInput = z.infer<typeof userStoryInputSchema>;
export type SiteExample = z.infer<typeof siteExampleSchema>;

// Deliverable types
export type Deliverable = z.infer<typeof deliverableSchema>;
export type DeliverableStatus = z.infer<typeof deliverableStatusSchema>;
export type CreateDeliverableInput = z.infer<typeof createDeliverableSchema>;
export type UpdateDeliverableInput = z.infer<typeof updateDeliverableSchema>;
export type Feedback = z.infer<typeof feedbackSchema>;
export type ChangeHistoryItem = z.infer<typeof changeHistoryItemSchema>;
export type DemoLink = z.infer<typeof demoLinkSchema>;