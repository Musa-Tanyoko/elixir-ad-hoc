ir
mport * as admin from 'firebase-admin';
import {
  WizardData,
  Project,
  ProjectUserStory,
  AuditLog,
  projectStatusSchema
} from '@hytel/shared';

// Initialize Firebase Admin SDK for emulators
const app = admin.initializeApp({
  projectId: 'demo-project',
  storageBucket: 'demo-project.appspot.com'
}, 'emulator-app');

// Connect to emulators
process.env.FIRESTORE_EMULATOR_HOST = 'localhost:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST = 'localhost:9099';
process.env.FIREBASE_STORAGE_EMULATOR_HOST = 'localhost:9199';

const db = app.firestore();
const auth = app.auth();

async function seedUsers() {
  console.log('🌱 Seeding users...');

  const users = [
    {
      uid: 'test-user-1',
      email: 'developer@hytel.io',
      displayName: 'Test Developer',
      emailVerified: true
    },
    {
      uid: 'test-user-2',
      email: 'client@example.com',
      displayName: 'Test Client',
      emailVerified: true
    },
    {
      uid: 'admin-user',
      email: 'mukuka@hytel.io',
      displayName: 'Admin User',
      emailVerified: true
    }
  ];

  for (const user of users) {
    try {
      await auth.createUser(user);
      console.log(`✅ Created user: ${user.email}`);
    } catch (error: any) {
      if (error.code === 'auth/user-already-exists') {
        console.log(`⚠️  User already exists: ${user.email}`);
      } else {
        console.error(`❌ Failed to create user ${user.email}:`, error.message);
      }
    }
  }
}

async function seedOrganizations() {
  console.log('🌱 Seeding organizations...');

  const organizations = [
    {
      id: 'org-hytel',
      name: 'Hytel Development',
      description: 'AI-native product and project management platform',
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: 'org-client',
      name: 'Example Client Corp',
      description: 'Example client organization',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  for (const org of organizations) {
    await db.collection('organizations').doc(org.id).set(org);

    // Add members
    await db.collection('organizations').doc(org.id).collection('members').doc('test-user-1').set({
      role: 'admin',
      joinedAt: new Date()
    });

    if (org.id === 'org-client') {
      await db.collection('organizations').doc(org.id).collection('members').doc('test-user-2').set({
        role: 'member',
        joinedAt: new Date()
      });
    }

    console.log(`✅ Created organization: ${org.name}`);
  }
}

async function seedProjects() {
  console.log('🌱 Seeding projects...');

  const projects: Project[] = [
    {
      id: 'prj-seed-1',
      name: 'E-commerce Platform',
      description: 'Modern e-commerce platform with AI-powered recommendations',
      status: 'in_development',
      ownerUid: 'test-user-1',
      organizationId: 'org-hytel',
      
      // Required client information
      clientId: 'client-seed-1',
      clientName: 'E-commerce Corp',
      
      // Required priority and planning fields
      priority: 'high',
      requirements: ['User authentication', 'Payment processing', 'Product catalog'],
      deliverables: ['MVP', 'Documentation', 'Testing Suite'],
      estimatedStart: new Date('2024-02-01'),
      estimatedEnd: new Date('2024-05-01'),

      successMetrics: ['Conversion rate', 'User engagement'],
      selectedTemplates: ['web-app', 'mobile-app'],
      selectedAIFeatures: 'recommendation-engine',
      aiPolicyConfig: {
        dataAccess: ['user-preferences', 'purchase-history'],
        externalServices: ['payment-gateway', 'inventory-api'],
        rateLimit: '1000 requests/hour'
      },
      workflowData: null,
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date(),
      submittedAt: new Date('2024-01-15'),
      siteExampleUrls: [],
    },
    {
      id: 'prj-seed-2',
      name: 'Project Management Tool',
      description: 'AI-powered project management and collaboration platform',
      status: 'approved',
      ownerUid: 'test-user-2',
      organizationId: 'org-client',
      
      // Required client information
      clientId: 'client-seed-2',
      clientName: 'Project Corp',
      
      // Required priority and planning fields
      priority: 'medium',
      requirements: ['Task management', 'Team collaboration', 'Progress tracking'],
      deliverables: ['Web application', 'API', 'Documentation'],
      estimatedStart: new Date('2024-01-20'),
      estimatedEnd: new Date('2024-04-20'),

      successMetrics: ['Team productivity', 'Project completion rate'],
      selectedTemplates: ['web-app'],
      selectedAIFeatures: 'task-automation',
      aiPolicyConfig: {
        dataAccess: ['project-data', 'team-permissions'],
        externalServices: ['calendar-api', 'communication-api'],
        rateLimit: '500 requests/hour'
      },
      workflowData: null,
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date(),
      submittedAt: new Date('2024-01-10'),
      siteExampleUrls: [],
    }
  ];

  for (const project of projects) {
    await db.collection('projects').doc(project.id).set(project);
    console.log(`✅ Created project: ${project.name}`);
  }
}

async function seedUserStories() {
  console.log('🌱 Seeding user stories...');

  const userStories: ProjectUserStory[] = [
    {
      storyId: 'prj-seed-1-story-1',
      projectId: 'prj-seed-1',
      title: 'User Registration',
      description: 'As a customer, I want to create an account so that I can save my preferences and order history',
      priority: 'must',
      status: 'completed',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date()
    },
    {
      storyId: 'prj-seed-1-story-2',
      projectId: 'prj-seed-1',
      title: 'Product Search',
      description: 'As a customer, I want to search for products so that I can find what I need quickly',
      priority: 'must',
      status: 'in_progress',
      createdAt: new Date('2024-01-16'),
      updatedAt: new Date()
    },
    {
      storyId: 'prj-seed-2-story-1',
      projectId: 'prj-seed-2',
      title: 'Task Creation',
      description: 'As a team member, I want to create tasks so that I can track my work',
      priority: 'must',
      status: 'ready',
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date()
    }
  ];

  for (const story of userStories) {
    await db.collection('projectUserStories').doc(story.storyId).set(story);
    console.log(`✅ Created user story: ${story.title}`);
  }
}

async function seedAuditLogs() {
  console.log('🌱 Seeding audit logs...');

  const auditLogs: AuditLog[] = [
    {
      logId: 'log-1',
      timestamp: new Date('2024-01-15T10:00:00Z'),
      userId: 'test-user-1',
      action: 'create',
      resourceType: 'project',
      resourceId: 'prj-seed-1',
      changes: { name: 'E-commerce Platform' },
      metadata: { ip: '127.0.0.1', userAgent: 'Mozilla/5.0' }
    },
    {
      logId: 'log-2',
      timestamp: new Date('2024-01-16T14:30:00Z'),
      userId: 'test-user-1',
      action: 'update',
      resourceType: 'project',
      resourceId: 'prj-seed-1',
      changes: { status: 'in_development' },
      metadata: { ip: '127.0.0.1', userAgent: 'Mozilla/5.0' }
    },
    {
      logId: 'log-3',
      timestamp: new Date('2024-01-10T09:15:00Z'),
      userId: 'test-user-2',
      action: 'create',
      resourceType: 'project',
      resourceId: 'prj-seed-2',
      changes: { name: 'Project Management Tool' },
      metadata: { ip: '127.0.0.1', userAgent: 'Mozilla/5.0' }
    }
  ];

  for (const log of auditLogs) {
    await db.collection('auditLogs').doc(log.logId).set(log);
    console.log(`✅ Created audit log: ${log.action} on ${log.resourceType}`);
  }
}

async function seedWizardData() {
  console.log('🌱 Seeding wizard data...');

  const wizardData: WizardData = {
    projectName: 'E-commerce Platform',
    projectDescription: 'Modern e-commerce platform with AI-powered recommendations',
    logo: undefined,
    siteExamples: [],
    clientName: 'E-commerce Corp',
    clientId: 'client-seed-1',
    priority: 'high',
    requirements: ['User authentication', 'Payment processing', 'Product catalog'],
    deliverables: ['MVP', 'Documentation', 'Testing Suite'],
    estimatedStart: new Date('2024-02-01'),
    estimatedEnd: new Date('2024-05-01'),
    successMetrics: ['Conversion rate', 'User engagement'],
    selectedTemplates: ['web-app', 'mobile-app'],
    selectedAIFeatures: 'recommendation-engine',
    dataAccess: ['user-preferences', 'purchase-history'],
    externalServices: ['payment-gateway', 'inventory-api'],
    rateLimit: '1000 requests/hour',
    complianceRegions: [],
    complianceFrameworks: [],
    complianceConcerns: '',
    workflowData: null,
    userStories: [
      {
        id: 'wizard-story-1',
        content: 'As a customer, I want to browse products so that I can find what I need',
        createdAt: new Date()
      },
      {
        id: 'wizard-story-2',
        content: 'As a customer, I want to add items to cart so that I can purchase them',
        createdAt: new Date()
      }
    ],
    currentStep: 8,
    completedSteps: [1, 2, 3, 4, 5, 6, 7],
    lastUpdated: new Date()
  };

  await db.collection('wizardData').doc('wizard-seed-1').set({
    ...wizardData,
    userId: 'test-user-1'
  });

  console.log('✅ Created wizard data for test user');
}

async function main() {
  try {
    console.log('🚀 Starting Firebase emulator seeding...');

    await seedUsers();
    await seedOrganizations();
    await seedProjects();
    await seedUserStories();
    await seedAuditLogs();
    await seedWizardData();

    console.log('✅ Seeding completed successfully!');
    console.log('\n📊 Seed Data Summary:');
    console.log('- 3 users (developer, client, admin)');
    console.log('- 2 organizations');
    console.log('- 2 projects (different statuses)');
    console.log('- 3 user stories');
    console.log('- 3 audit log entries');
    console.log('- 1 wizard data entry');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

export { main as seedEmulators };
