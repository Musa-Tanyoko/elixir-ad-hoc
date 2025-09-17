import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { WizardNavigation } from './WizardNavigation';

describe('WizardNavigation', () => {
  const defaultProps = {
    onNext: vi.fn(),
    onBack: vi.fn(),
    canGoNext: true,
    canGoBack: true,
    isLastStep: false,
    isSubmitting: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('rendering', () => {
    it('should render both back and next buttons', () => {
      render(<WizardNavigation {...defaultProps} />);

      expect(screen.getByRole('button', { name: /back/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument();
    });

    it('should render submit button on last step', () => {
      render(<WizardNavigation {...defaultProps} isLastStep={true} />);

      expect(screen.getByRole('button', { name: /submit project/i })).toBeInTheDocument();
    });

    it('should render submitting state', () => {
      render(
        <WizardNavigation
          {...defaultProps}
          isLastStep={true}
          isSubmitting={true}
        />
      );

      expect(screen.getByRole('button', { name: /submitting/i })).toBeInTheDocument();
    });
  });

  describe('button interactions', () => {
    it('should call onNext when next button is clicked', () => {
      render(<WizardNavigation {...defaultProps} />);

      fireEvent.click(screen.getByRole('button', { name: /next/i }));

      expect(defaultProps.onNext).toHaveBeenCalledTimes(1);
    });

    it('should call onBack when back button is clicked', () => {
      render(<WizardNavigation {...defaultProps} />);

      fireEvent.click(screen.getByRole('button', { name: /back/i }));

      expect(defaultProps.onBack).toHaveBeenCalledTimes(1);
    });

    it('should call onNext when submit button is clicked', () => {
      render(<WizardNavigation {...defaultProps} isLastStep={true} />);

      fireEvent.click(screen.getByRole('button', { name: /submit project/i }));

      expect(defaultProps.onNext).toHaveBeenCalledTimes(1);
    });
  });

  describe('button states', () => {
    it('should disable back button when canGoBack is false', () => {
      render(<WizardNavigation {...defaultProps} canGoBack={false} />);

      const backButton = screen.getByRole('button', { name: /back/i });
      expect(backButton).toBeDisabled();
    });

    it('should disable next button when canGoNext is false', () => {
      render(<WizardNavigation {...defaultProps} canGoNext={false} />);

      const nextButton = screen.getByRole('button', { name: /next/i });
      expect(nextButton).toBeDisabled();
    });

    it('should disable both buttons when submitting', () => {
      render(
        <WizardNavigation
          {...defaultProps}
          isLastStep={true}
          isSubmitting={true}
        />
      );

      const backButton = screen.getByRole('button', { name: /back/i });
      const submitButton = screen.getByRole('button', { name: /submitting/i });

      expect(backButton).toBeDisabled();
      expect(submitButton).toBeDisabled();
    });

    it('should enable back button when canGoBack is true', () => {
      render(<WizardNavigation {...defaultProps} canGoBack={true} />);

      const backButton = screen.getByRole('button', { name: /back/i });
      expect(backButton).toBeEnabled();
    });

    it('should enable next button when canGoNext is true', () => {
      render(<WizardNavigation {...defaultProps} canGoNext={true} />);

      const nextButton = screen.getByRole('button', { name: /next/i });
      expect(nextButton).toBeEnabled();
    });
  });

  describe('accessibility', () => {
    it('should have proper button roles and labels', () => {
      render(<WizardNavigation {...defaultProps} />);

      const backButton = screen.getByRole('button', { name: /back/i });
      const nextButton = screen.getByRole('button', { name: /next/i });

      expect(backButton).toHaveAttribute('type', 'button');
      expect(nextButton).toHaveAttribute('type', 'button');
    });

    it('should indicate disabled state to screen readers', () => {
      render(
        <WizardNavigation
          {...defaultProps}
          canGoBack={false}
          canGoNext={false}
        />
      );

      const backButton = screen.getByRole('button', { name: /back/i });
      const nextButton = screen.getByRole('button', { name: /next/i });

      expect(backButton).toHaveAttribute('disabled');
      expect(nextButton).toHaveAttribute('disabled');
    });
  });
});