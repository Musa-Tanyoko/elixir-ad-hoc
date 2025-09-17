import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { Step2TemplateSelection } from '../Step2TemplateSelection';
import { WizardData } from '../../../../types/wizard';

// Mock the useOutletContext hook
const mockUpdateWizardData = vi.fn();
const mockWizardData: WizardData = {
  projectName: 'Test Project',
  projectDescription: 'Test Description',
  successMetrics: [],
  selectedTemplates: [],
  selectedAIFeatures: [],
  dataAccess: [],
  externalServices: [],
  rateLimit: '100 actions/hour',
  complianceRegions: [],
  complianceFrameworks: [],
  complianceConcerns: '',
  workflowData: null,
  userStories: [],
  currentStep: 2,
  completedSteps: [],
  lastUpdated: new Date(),
  version: 2
};

vi.mock('../../WizardContext', () => ({
  useOutletContext: () => ({
    wizardData: mockWizardData,
    updateWizardData: mockUpdateWizardData
  })
}));

const renderWithRouter = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      {component}
    </BrowserRouter>
  );
};

describe('Step2TemplateSelection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the step title and description', () => {
    renderWithRouter(<Step2TemplateSelection />);
    
    expect(screen.getByText('Choose Your Starting Point')).toBeInTheDocument();
    expect(screen.getByText(/Select up to 2 templates to combine features/)).toBeInTheDocument();
  });

  it('shows selection counter', () => {
    renderWithRouter(<Step2TemplateSelection />);
    
    expect(screen.getByText('Select up to 2 templates (0/2)')).toBeInTheDocument();
  });

  it('displays all template options', () => {
    renderWithRouter(<Step2TemplateSelection />);
    
    // Check for general templates
    expect(screen.getByText('SaaS Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Documentation Site')).toBeInTheDocument();
    expect(screen.getByText('Chat Application')).toBeInTheDocument();
    expect(screen.getByText('E-commerce Store')).toBeInTheDocument();
    
    // Check for app-specific templates
    expect(screen.getByText('CRM')).toBeInTheDocument();
    expect(screen.getByText('ERP')).toBeInTheDocument();
    expect(screen.getByText('Crowdsourcing')).toBeInTheDocument();
    expect(screen.getByText('eLearning')).toBeInTheDocument();
  });

  it('allows selecting templates', () => {
    renderWithRouter(<Step2TemplateSelection />);
    
    const saasTemplate = screen.getByText('SaaS Dashboard').closest('button');
    
    // Select first template
    fireEvent.click(saasTemplate!);
    expect(mockUpdateWizardData).toHaveBeenCalledWith({
      selectedTemplates: ['saas']
    });
  });

});
