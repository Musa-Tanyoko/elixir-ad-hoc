import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { Step3AIFeatureSelection } from '../Step3AIFeatureSelection';
import { WizardProvider } from '../../WizardContext';
import { DEFAULT_WIZARD_DATA } from '../../../../types/wizard';

// Mock the wizard context
const mockUpdateWizardData = vi.fn();
const mockContextValue = {
  wizardData: DEFAULT_WIZARD_DATA,
  updateWizardData: mockUpdateWizardData,
  currentStep: 3,
  onNext: vi.fn(),
  onBack: vi.fn(),
  canGoNext: false,
  canGoBack: true
};

describe('Step3AIFeatureSelection', () => {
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
        <Step3AIFeatureSelection />
      </WizardProvider>
    );
  };

  test('should render all 6 AI feature options', () => {
    renderStep();
    
    // Check for the expected AI features from the provided code
    expect(screen.getByText('Chatbot')).toBeInTheDocument();
    expect(screen.getByText('Agent')).toBeInTheDocument();
    expect(screen.getByText('Business Analytics')).toBeInTheDocument();
    expect(screen.getByText('Predictive Analysis')).toBeInTheDocument();
    expect(screen.getByText('Threat Detection')).toBeInTheDocument();
    expect(screen.getByText('OCR')).toBeInTheDocument();
  });

  test('should allow single selection of AI features', () => {
    renderStep();
    
    // Find buttons by their text content
    const chatbotOption = screen.getByRole('button', { name: /chatbot/i });
    const agentOption = screen.getByRole('button', { name: /agent/i });
    
    // Select chatbot first
    fireEvent.click(chatbotOption);
    
    expect(mockUpdateWizardData).toHaveBeenCalledWith({
      selectedAIFeatures: ['chatbot']
    });
    
    // Clear mock to test second selection
    mockUpdateWizardData.mockClear();
    
    // Select agent - should replace chatbot
    fireEvent.click(agentOption);
    
    expect(mockUpdateWizardData).toHaveBeenCalledWith({
      selectedAIFeatures: ['agent']
    });
  });

  test('should deselect when clicking the same feature twice', () => {
    const wizardDataWithSelection = {
      ...DEFAULT_WIZARD_DATA,
      selectedAIFeatures: 'chatbot'
    };
    
    renderStep(wizardDataWithSelection);
    
    // Find button by text content
    const chatbotOption = screen.getByRole('button', { name: /chatbot/i });
    
    // Click the already selected feature to deselect
    fireEvent.click(chatbotOption);
    
    expect(mockUpdateWizardData).toHaveBeenCalledWith({
      selectedAIFeatures: []
    });
  });

  test('should show selected state correctly', () => {
    const wizardDataWithSelection = {
      ...DEFAULT_WIZARD_DATA,
      selectedAIFeatures: 'analytics'
    };
    
    renderStep(wizardDataWithSelection);
    
    // Find button by text content
    const analyticsOption = screen.getByRole('button', { name: /business analytics/i });
    
    // Should have selected styling (check the actual classes used by SelectableCard)
    expect(analyticsOption).toHaveClass('border-purple-400', 'bg-purple-600/20', 'shadow-lg', 'scale-[1.02]');
  });

  test('should display current step information', () => {
    renderStep();
    
    expect(screen.getByText('Select AI Features')).toBeInTheDocument();
    expect(screen.getByText('Choose one or more AI features that will enhance your project capabilities.')).toBeInTheDocument();
  });

  test('should update wizard data with correct structure', () => {
    renderStep();
    
    // Find button by text content
    const predictiveOption = screen.getByRole('button', { name: /predictive analysis/i });
    
    fireEvent.click(predictiveOption);
    
    expect(mockUpdateWizardData).toHaveBeenCalledWith({
      selectedAIFeatures: ['predictive']
    });
  });
});
