export interface WizardStep {
  id: number;
  title: string;
  description?: string;
  progress: number; // 0-100
}

export interface SuccessMetric {
  id: string;
  label: string;
}

export interface Template {
  id: string;
  title: string;
  description: string;
}

export interface AIFeature {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface DataAccessPermission {
  id: string;
  label: string;
  isSensitive?: boolean;
}

export interface ExternalService {
  id: string;
  label: string;
}

export interface ComplianceRegion {
  id: string;
  label: string;
  flag: string;
}

export interface UserStory {
  id: string;
  content: string;
  createdAt: Date;
}

export interface FileUpload {
  id: string;
  name: string;
  size: number;
  type: string;
  url?: string;
}

export interface SiteExample {
  id: string;
  file: File;
  url: string; // preview URL
  description?: string; // optional client note
  name: string; // file name
  size: number; // file size in bytes
}

export interface WizardData {
  // Step 1: Project Basics
  projectName: string;
  projectDescription: string;
  logo?: FileUpload;
  siteExamples: SiteExample[]; // 1-3 reference site images
  
  // Client information for admin panel compatibility
  clientName: string;
  clientId: string;
  
  // Priority and project planning
  priority: 'low' | 'medium' | 'high';
  requirements: string[];
  deliverables: string[];
  estimatedStart: Date;
  estimatedEnd: Date;
  
  // Success metrics
  successMetrics: string[]; // Array of SuccessMetric ids

  // Step 2: Template Selection (combined general + app templates, max 2)
  selectedTemplates: string[]; // Array of Template ids (max 2)

  // Step 3: AI Feature Selection (multi-select)
  selectedAIFeatures: string[]; // Array of AIFeature ids

  // Step 4: AI Pack & Policy Builder
  dataAccess: string[]; // Array of DataAccessPermission ids
  externalServices: string[]; // Array of ExternalService ids
  rateLimit: string;

  // Step 5: Compliance & Data Governance
  complianceRegions: string[]; // Array of selected compliance regions
  complianceFrameworks: string[]; // Array of compliance framework ids
  complianceConcerns: string; // Open text box for compliance concerns

  // Step 6: Workflow Builder
  workflowData: any; // Workflow/process data from FlowBuilder

  // Step 7: User Stories
  userStories: UserStory[];

  // Step 8: Review & Submit
  // (no additional fields needed)

  // Metadata
  currentStep: number;
  completedSteps: number[];
  lastUpdated: Date;
  version?: number; // For data migration handling
}

export interface WizardStepProps {
  data: WizardData;
  onDataChange: (updates: Partial<WizardData>) => void;
  onNext: () => void;
  onBack: () => void;
  canGoNext: boolean;
  canGoBack: boolean;
}

export const WIZARD_STEPS: WizardStep[] = [
  {
    id: 1,
    title: "Project Basics",
    description: "Define your project fundamentals",
    progress: 0
  },
  {
    id: 2,
    title: "Template Selection",
    description: "Select up to 2 templates to combine features from multiple sources",
    progress: 12.5
  },
  {
    id: 3,
    title: "AI Feature Selection",
    description: "Choose the AI capabilities for your project",
    progress: 25
  },
  {
    id: 4,
    title: "AI Pack & Policy Builder",
    description: "Set the rules and permissions for the AI agents you selected in the previous step",
    progress: 37.5
  },
  {
    id: 5,
    title: "Compliance & Data Governance",
    description: "Select your primary user region to see relevant compliance frameworks",
    progress: 50
  },
  {
    id: 6,
    title: "Workflow Builder",
    description: "Create data and AI process workflows",
    progress: 62.5
  },
  {
    id: 7,
    title: "User Stories",
    description: "Define user stories for your project",
    progress: 75
  },
  {
    id: 8,
    title: "Review & Submit",
    description: "Review your project configuration and submit",
    progress: 87.5
  }
];

export const DEFAULT_WIZARD_DATA: WizardData = {
  projectName: "",
  projectDescription: "",
  logo: undefined,
  siteExamples: [], // Client uploads 1-3 reference site images
  
  // Admin-populated fields (will be assigned by internal team) 
  clientName: "", // Admin assigns
  clientId: "", // Admin assigns
  priority: 'medium' as const, // Admin assesses
  requirements: [], // Collected through wizard flow
  deliverables: [], // Admin defines
  estimatedStart: new Date(), // Admin plans
  estimatedEnd: new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000), // Admin plans
  
  // Success metrics
  successMetrics: [],
  selectedTemplates: [],
  selectedAIFeatures: [],
  dataAccess: [],
  externalServices: [],
  rateLimit: "100 actions/hour",
  complianceRegions: [],
  complianceFrameworks: [],
  complianceConcerns: "",
  workflowData: null,
  userStories: [],
  currentStep: 1,
  completedSteps: [],
  lastUpdated: new Date(),
  version: 4 // Updated for client vs admin field separation
};
