import React, { useState, useEffect } from 'react';
import { WizardNavigation } from '../../components/wizard/WizardNavigation';
import { StepTransition } from '../../components/wizard/StepTransition';
import { SubmissionModal } from '../../components/wizard/SubmissionModal';
import { DraggableModal } from '../../components/wizard/DraggableModal';
import { useWizardData } from '../../hooks/useWizardData';
import { useWizardNavigation } from '../../hooks/useWizardNavigation';

import { Step1ProjectBasics } from './steps/Step1ProjectBasics';
import { Step2TemplateSelection } from './steps/Step2TemplateSelection';
import { Step3AIFeatureSelection } from './steps/Step3AIFeatureSelection';
import { Step4AIPolicyBuilder } from './steps/Step4AIPolicyBuilder';
import { Step5ComplianceGovernance } from './steps/Step5ComplianceGovernance';
import { Step6WorkflowBuilder } from './steps/Step6WorkflowBuilder';
import { Step7UserStories } from './steps/Step7UserStories';
import { Step8ReviewSubmit } from './steps/Step8ReviewSubmit';
import { WizardProvider } from './WizardContext';
import { useWizardSubmission } from '../../hooks/useWizardSubmission';
import { Alert, AlertDescription } from '../../components/ui/alert';

export function WizardLayout() {
  const [isSubmissionModalOpen, setIsSubmissionModalOpen] = useState(false);
  const [isWizardModalOpen, setIsWizardModalOpen] = useState(true);
  const { wizardData, updateWizardData, markStepCompleted, setWizardData, resetWizardData, syncCurrentStep } = useWizardData();
  const { submitWizard, isSubmitting, lastSubmissionResult } = useWizardSubmission();
  const {
    currentStepId,
    currentStep,
    canGoNext,
    canGoBack,
    goNext,
    goBack,
    totalSteps
  } = useWizardNavigation();

  // Sync wizard data currentStep with URL-based step navigation
  useEffect(() => {
    syncCurrentStep(currentStepId);
  }, [currentStepId, syncCurrentStep]);

  const isLastStep = currentStepId === totalSteps;

  // Define navigation handlers first
  const handleNext = () => {
    // Mark current step as completed when moving forward
    markStepCompleted(currentStepId);

    if (isLastStep) {
      // Open submission modal instead of direct submission
      setIsSubmissionModalOpen(true);
    } else {
      // Let the hook handle navigation - don't override!
      goNext();
    }
  };

  const handleBack = () => {
    // Let the hook handle navigation - don't override!
    goBack();
  };

  // Context value for wizard provider
  const wizardContextValue = {
    wizardData,
    updateWizardData,
    currentStep,
    onNext: handleNext,
    onBack: handleBack,
    canGoNext,
    canGoBack
  };

  // Get the current step component based on step ID
  const getCurrentStepComponent = () => {
    switch (currentStepId) {
      case 1: return <Step1ProjectBasics />;
      case 2: return <Step2TemplateSelection />;
      case 3: return <Step3AIFeatureSelection />;
      case 4: return <Step4AIPolicyBuilder />;
      case 5: return <Step5ComplianceGovernance />;
      case 6: return <Step6WorkflowBuilder />;
      case 7: return <Step7UserStories />;
      case 8: return <Step8ReviewSubmit />;
      default: return <Step1ProjectBasics />; // Fallback to step 1
    }
  };

  const handleSubmit = async () => {
    console.log('Submitting project with wizard data:', wizardData);

    try {
      const result = await submitWizard(wizardData);
      
      if (result.success) {
        console.log('Project submitted successfully!', {
          projectId: result.projectId,
          userStoryCount: result.userStoryCount
        });
        
        // The useWizardSubmission hook will handle navigation to dashboard
        // We don't need to close the modal here as it will be handled by the navigation
      } else {
        console.error('Project submission failed:', result.error);
        // Error handling is managed by the submission hook
      }
    } catch (error) {
      console.error('Unexpected error during submission:', error);
    }
  };

  return (
    <div className="min-h-screen relative">{/* Removed redundant background elements - using App's background instead */}

      {/* Draggable Wizard Modal */}
      {isWizardModalOpen && (
        <DraggableModal
          title={currentStep?.title || `Step ${currentStepId}`}
          subtitle={`Step ${currentStepId} of ${totalSteps}`}
          onClose={() => setIsWizardModalOpen(false)}
          initialWidth={1200}
          initialHeight={800}
          minWidth={800}
          minHeight={600}
        >
          {/* Step Content */}
          <div className="flex-1 flex flex-col">
            <StepTransition>
              <WizardProvider value={wizardContextValue}>
                {getCurrentStepComponent()}
              </WizardProvider>
            </StepTransition>
          </div>

          {/* Navigation */}
          <WizardNavigation
            onNext={isLastStep ? () => setIsSubmissionModalOpen(true) : handleNext}
            onBack={handleBack}
            canGoNext={canGoNext}
            canGoBack={true}
            isLastStep={isLastStep}
            isSubmitting={isSubmitting}
          />
        </DraggableModal>
      )}

      {/* Show modal button when closed */}
      {!isWizardModalOpen && (
        <div className="fixed bottom-8 right-8 z-[999]">
          <button
            onClick={() => setIsWizardModalOpen(true)}
            className="py-3 px-6 bg-purple-600 hover:bg-purple-700 backdrop-blur-md border border-purple-500/30 rounded-xl text-white font-medium transition-all duration-300 shadow-[0_8px_32px_rgba(0,0,0,0.3)]"
          >
            Open Project Wizard
          </button>
        </div>
      )}

      {/* Reset button - always visible */}
      <div className="fixed top-8 right-8">
        <button
          onClick={() => {
            if (window.confirm('Are you sure you want to reset all wizard data? This action cannot be undone.')) {
              resetWizardData();
            }
          }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 backdrop-blur-md rounded-full border border-red-400/20 transition-all duration-200"
          title="Reset all wizard data"
        >
          <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span className="hidden sm:inline text-red-400">Reset</span>
        </button>
      </div>

                {/* Submission Modal */}
          <SubmissionModal 
            isOpen={isSubmissionModalOpen} 
            onClose={() => setIsSubmissionModalOpen(false)}
            onSubmit={handleSubmit}
            onNavigateToDashboard={() => {
              setIsSubmissionModalOpen(false);
              setIsWizardModalOpen(false);
              // Navigate to dashboard
              window.location.href = '/dashboard';
            }}
            wizardData={wizardData}
          />

          {/* Success/Error Feedback */}
          {lastSubmissionResult && (
            <div className="fixed top-4 right-4 z-[9999] w-96">
              <Alert variant={lastSubmissionResult.success ? "success" : "destructive"}>
                <AlertDescription>
                  {lastSubmissionResult.success ? (
                    <div>
                      <div className="font-semibold text-green-800 dark:text-green-200">
                        Project Created Successfully! 🎉
                      </div>
                      <div className="mt-1 text-sm text-green-700 dark:text-green-300">
                        Project ID: {lastSubmissionResult.projectId}
                        {lastSubmissionResult.userStoryCount && (
                          <div>{lastSubmissionResult.userStoryCount} user stories created</div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="font-semibold">Submission Failed</div>
                      <div className="mt-1 text-sm">{lastSubmissionResult.error}</div>
                    </div>
                  )}
                </AlertDescription>
              </Alert>
            </div>
          )}
    </div>
  );
}