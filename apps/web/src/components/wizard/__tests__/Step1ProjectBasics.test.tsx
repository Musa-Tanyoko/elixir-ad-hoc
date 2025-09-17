import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { Step1ProjectBasics } from '../../../pages/wizard/steps/Step1ProjectBasics';
import { WizardProvider } from '../../../pages/wizard/WizardContext';
import { DEFAULT_WIZARD_DATA } from '../../../types/wizard';

// Mock the context
const mockUpdateWizardData = vi.fn();

const mockContextValue = {
  wizardData: DEFAULT_WIZARD_DATA,
  updateWizardData: mockUpdateWizardData,
  currentStep: { id: 1, title: 'Project Basics' },
  onNext: vi.fn(),
  onBack: vi.fn(),
  canGoNext: true,
  canGoBack: false
};

const renderWithContext = (component: React.ReactElement) => {
  return render(
    <WizardProvider value={mockContextValue}>
      {component}
    </WizardProvider>
  );
};

describe('Step1ProjectBasics - Success Metrics', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render success metrics section', () => {
    renderWithContext(<Step1ProjectBasics />);
    
    expect(screen.getByText('Success Metrics')).toBeInTheDocument();
    expect(screen.getByText(/Select the key metrics that will define success/)).toBeInTheDocument();
  });

  it('should display all predefined success metrics options', () => {
    renderWithContext(<Step1ProjectBasics />);
    
    // Check that all success metrics are displayed
    expect(screen.getByText('User Engagement')).toBeInTheDocument();
    expect(screen.getByText('Conversion Rate')).toBeInTheDocument();
    expect(screen.getByText('Revenue Growth')).toBeInTheDocument();
    expect(screen.getByText('Customer Satisfaction')).toBeInTheDocument();
    expect(screen.getByText('Performance Metrics')).toBeInTheDocument();
    expect(screen.getByText('Security Score')).toBeInTheDocument();
    expect(screen.getByText('Accessibility Rating')).toBeInTheDocument();
    expect(screen.getByText('SEO Score')).toBeInTheDocument();
  });

  it('should update wizard data when success metrics are selected', () => {
    renderWithContext(<Step1ProjectBasics />);
    
    // Click on Revenue Growth
    const revenueGrowthButton = screen.getByText('Revenue Growth');
    fireEvent.click(revenueGrowthButton);
    
    // Verify that updateWizardData was called with the correct data
    expect(mockUpdateWizardData).toHaveBeenCalledWith({
      successMetrics: ['revenue-growth']
    });
  });

  it('should handle multiple success metrics selection', () => {
    const wizardDataWithMetrics = {
      ...DEFAULT_WIZARD_DATA,
      successMetrics: ['user-engagement']
    };

    const contextWithMetrics = {
      ...mockContextValue,
      wizardData: wizardDataWithMetrics
    };

    render(
      <WizardProvider value={contextWithMetrics}>
        <Step1ProjectBasics />
      </WizardProvider>
    );

    // Click on Conversion Rate to add it to existing selection
    const conversionRateButton = screen.getByText('Conversion Rate');
    fireEvent.click(conversionRateButton);
    
    // Should update with both metrics
    expect(mockUpdateWizardData).toHaveBeenCalledWith({
      successMetrics: ['user-engagement', 'conversion-rate']
    });
  });

  it('should show selected success metrics as active', () => {
    const wizardDataWithMetrics = {
      ...DEFAULT_WIZARD_DATA,
      successMetrics: ['revenue-growth', 'user-engagement']
    };

    const contextWithMetrics = {
      ...mockContextValue,
      wizardData: wizardDataWithMetrics
    };

    render(
      <WizardProvider value={contextWithMetrics}>
        <Step1ProjectBasics />
      </WizardProvider>
    );

    // The selected metrics should have active styling
    const revenueGrowthButton = screen.getByText('Revenue Growth');
    const userEngagementButton = screen.getByText('User Engagement');
    
    expect(revenueGrowthButton.closest('button')).toHaveClass('bg-purple-500/20', 'border-purple-400');
    expect(userEngagementButton.closest('button')).toHaveClass('bg-purple-500/20', 'border-purple-400');
  });
});
