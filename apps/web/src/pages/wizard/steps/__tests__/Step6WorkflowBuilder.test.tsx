import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { Step6WorkflowBuilder } from '../Step6WorkflowBuilder';
import { WizardProvider } from '../../WizardContext';
import { DEFAULT_WIZARD_DATA } from '../../../../types/wizard';

// Mock the FlowBuilder component
vi.mock('../../../../components/wizard/FlowBuilder', () => ({
  FlowBuilder: () => <div data-testid="flow-builder">Flow Builder Component</div>
}));

// Mock the wizard context
const mockUpdateWizardData = vi.fn();
const mockContextValue = {
  wizardData: DEFAULT_WIZARD_DATA,
  updateWizardData: mockUpdateWizardData,
  currentStep: 6,
  onNext: vi.fn(),
  onBack: vi.fn(),
  canGoNext: false,
  canGoBack: true
};

describe('Step6WorkflowBuilder', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const renderStep = (wizardData = DEFAULT_WIZARD_DATA) => {
    const contextValue = {
      ...mockContextValue,
      wizardData
    };
    
    return render(
      <WizardProvider value={contextValue}>
        <Step6WorkflowBuilder />
      </WizardProvider>
    );
  };

  test('should render workflow builder interface', () => {
    renderStep();
    
    expect(screen.getByText('Data and AI Process')).toBeInTheDocument();
    expect(screen.getByText(/Design your AI and data process workflows/)).toBeInTheDocument();
    expect(screen.getByTestId('flow-builder')).toBeInTheDocument();
  });

  test('should display workflow builder instructions', () => {
    renderStep();
    
    expect(screen.getByText('Instructions')).toBeInTheDocument();
    expect(screen.getByText(/Drag components to canvas/)).toBeInTheDocument();
    expect(screen.getByText(/Double-click to customize names/)).toBeInTheDocument();
    expect(screen.getByText(/Hold Shift\+click to connect steps/)).toBeInTheDocument();
  });

  test('should show best practices section', () => {
    renderStep();
    
    expect(screen.getByText('Best Practices')).toBeInTheDocument();
    expect(screen.getByText(/Include clear entry and exit points/)).toBeInTheDocument();
    expect(screen.getByText(/Add human approval gates/)).toBeInTheDocument();
  });

  test('should show progress indicator', () => {
    renderStep();
    
    expect(screen.getByText('Progress')).toBeInTheDocument();
    expect(screen.getByText('50%')).toBeInTheDocument(); // Default completion for no workflow
  });

  test('should show workflow summary when workflow data exists', () => {
    const wizardDataWithWorkflow = {
      ...DEFAULT_WIZARD_DATA,
      workflowData: { nodes: [], connections: [] }
    };
    
    renderStep(wizardDataWithWorkflow);
    
    expect(screen.getByText('Workflow Summary')).toBeInTheDocument();
    expect(screen.getByText(/Your workflow has been designed/)).toBeInTheDocument();
  });

  test('should show 100% completion when workflow data exists', () => {
    const wizardDataWithWorkflow = {
      ...DEFAULT_WIZARD_DATA,
      workflowData: { nodes: [], connections: [] }
    };
    
    renderStep(wizardDataWithWorkflow);
    
    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  test('should not show workflow summary when no workflow data', () => {
    renderStep();
    
    expect(screen.queryByText('Workflow Summary')).not.toBeInTheDocument();
  });

  test('should display current step information', () => {
    renderStep();
    
    expect(screen.getByText('Data and AI Process')).toBeInTheDocument();
    expect(screen.getByText(/Design your AI and data process workflows/)).toBeInTheDocument();
  });
});
