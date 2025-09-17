import { useNavigate, useParams } from 'react-router-dom';
import { useCallback } from 'react';
import { WIZARD_STEPS } from '../types/wizard';
import { useWizardData } from './useWizardData';

export const useWizardNavigation = () => {
  const navigate = useNavigate();
  const { step } = useParams<{ step: string }>();
  const { wizardData } = useWizardData();
  
  const currentStepId = parseInt(step || '1', 10);
  const currentStep = WIZARD_STEPS.find(s => s.id === currentStepId) || WIZARD_STEPS[0];
  
  // Enhanced validation for navigation
  const canGoNext = useCallback(() => {
    console.log('canGoNext called:', { currentStepId, userStoriesCount: wizardData.userStories.length, userStories: wizardData.userStories });
    
    if (currentStepId >= WIZARD_STEPS.length) {
      return false; // Can't go beyond last step
    }
    
    // Step 7 (User Stories) - no validation required, user stories are optional
    if (currentStepId === 7) {
      console.log('Step 7 validation: User stories are optional, allowing navigation');
      return true;
    }
    
    return true;
  }, [currentStepId, wizardData.userStories]);
  
  const canGoBack = currentStepId > 1;

  const goToStep = useCallback((stepId: number) => {
    if (stepId >= 1 && stepId <= WIZARD_STEPS.length) {
      navigate(`/wizard/${stepId}`);
    }
  }, [navigate]);

  const goNext = useCallback(() => {
    if (canGoNext()) {
      goToStep(currentStepId + 1);
    }
  }, [currentStepId, canGoNext, goToStep]);

  const goBack = useCallback(() => {
    if (canGoBack) {
      goToStep(currentStepId - 1);
    }
  }, [currentStepId, canGoBack, goToStep]);

  const goToFirstStep = useCallback(() => {
    goToStep(1);
  }, [goToStep]);

  const goToLastStep = useCallback(() => {
    goToStep(WIZARD_STEPS.length);
  }, [goToStep]);

  return {
    currentStepId,
    currentStep,
    canGoNext: canGoNext(),
    canGoBack,
    goToStep,
    goNext,
    goBack,
    goToFirstStep,
    goToLastStep,
    totalSteps: WIZARD_STEPS.length
  };
};
