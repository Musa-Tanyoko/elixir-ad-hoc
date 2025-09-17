import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ProgressBar } from './ProgressBar';

describe('ProgressBar', () => {
  it('renders progress bar with correct percentage for step 1', () => {
    render(<ProgressBar currentStep={1} completedSteps={[]} />);
    
    expect(screen.getByText('0% Complete')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Project Basics' })).toBeInTheDocument();
  });

  it('renders progress bar with correct percentage for step 2', () => {
    render(<ProgressBar currentStep={2} completedSteps={[1]} />);
    
    expect(screen.getByText('12.5% Complete')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Template Selection' })).toBeInTheDocument();
  });

  it('renders progress bar with correct percentage for final step', () => {
    render(<ProgressBar currentStep={9} completedSteps={[1, 2, 3, 4, 5, 6, 7, 8]} />);
    
    expect(screen.getByText('100% Complete')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Review & Submit' })).toBeInTheDocument();
  });

  it('shows step description when available', () => {
    render(<ProgressBar currentStep={2} completedSteps={[1]} />);
    
    expect(screen.getByText('Select one or more templates to combine features from multiple sources')).toBeInTheDocument();
  });

  it('displays all 9 step indicators', () => {
    render(<ProgressBar currentStep={1} completedSteps={[]} />);
    
    // Check that all step numbers are rendered
    for (let i = 1; i <= 9; i++) {
      expect(screen.getByText(i.toString())).toBeInTheDocument();
    }
  });

  it('shows checkmark for completed steps', () => {
    render(<ProgressBar currentStep={3} completedSteps={[1, 2]} />);
    
    // Should have 2 checkmark SVGs for completed steps
    const checkmarks = screen.getAllByRole('img', { hidden: true });
    expect(checkmarks).toHaveLength(2);
  });

  it('applies correct styling to current step', () => {
    render(<ProgressBar currentStep={3} completedSteps={[1, 2]} />);
    
    const currentStepElement = screen.getByText('3').closest('div');
    expect(currentStepElement).toHaveClass('scale-110');
  });
});
