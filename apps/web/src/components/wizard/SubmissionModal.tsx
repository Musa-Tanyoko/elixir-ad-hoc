import React, { useState } from 'react';
import { WizardData } from '../../types/wizard';
import { getOverallCompletion, validateAllSteps } from '../../utils/wizardValidation';
import { 
  CheckCircleIcon, 
  ExclamationTriangleIcon, 
  XMarkIcon, 
  PaperAirplaneIcon, 
  SparklesIcon,
  ClockIcon,
  UserIcon,
  EnvelopeIcon,
  CalendarIcon
} from '@heroicons/react/24/outline';

interface SubmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => Promise<void>;
  onNavigateToDashboard?: () => void;
  wizardData: WizardData;
}

export function SubmissionModal({ isOpen, onClose, onSubmit, onNavigateToDashboard, wizardData }: SubmissionModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Handle keyboard navigation
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;
      
      if (event.key === 'Escape' && !isSubmitting) {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting]);

  const completion = getOverallCompletion(wizardData);
  const validation = validateAllSteps(wizardData);
  const hasErrors = Object.values(validation).some(step => !step.isValid);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      await onSubmit();
      setIsSubmitted(true);
    } catch (error) {
      console.error('Submission failed:', error);
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      setIsSubmitted(false);
      onClose();
    }
  };

  if (!isOpen) return null;

  // Success State
  if (isSubmitted) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[1100] flex items-center justify-center p-4">
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8 max-w-md w-full shadow-2xl">
          <div className="text-center space-y-6">
            {/* Success Icon */}
            <div className="mx-auto w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
              <CheckCircleIcon className="w-10 h-10 text-green-400" />
            </div>

            {/* Success Message */}
            <div>
              <h3 className="text-xl font-semibold text-white mb-2">Project Submitted Successfully!</h3>
              <p className="text-white/70 text-sm">
                Your project "{wizardData.projectName}" has been submitted to the Hytel development team.
              </p>
            </div>

            {/* Next Steps */}
            <div className="bg-blue-500/10 border border-blue-400/20 rounded-lg p-4 text-left">
              <h4 className="text-sm font-medium text-blue-400 mb-3">What happens next?</h4>
              <div className="space-y-2 text-xs text-blue-300">
                <div className="flex items-center gap-2">
                  <ClockIcon className="w-3 h-3" />
                  <span>Initial review within 24 hours</span>
                </div>
                <div className="flex items-center gap-2">
                  <UserIcon className="w-3 h-3" />
                  <span>Team assignment and project setup</span>
                </div>
                <div className="flex items-center gap-2">
                  <EnvelopeIcon className="w-3 h-3" />
                  <span>Email updates on development progress</span>
                </div>
                <div className="flex items-center gap-2">
                  <CalendarIcon className="w-3 h-3" />
                  <span>First milestone review scheduled</span>
                </div>
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={onNavigateToDashboard || handleClose}
              className="w-full px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Continue to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Confirmation State
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[1100] flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 max-w-lg w-full shadow-2xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-white">Submit Project</h3>
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="p-1 hover:bg-white/10 rounded-lg transition-colors duration-200"
          >
            <XMarkIcon className="w-5 h-5 text-white/70" />
          </button>
        </div>

        {/* Project Summary */}
        <div className="mb-6">
          <div className="bg-white/5 rounded-lg p-4 border border-white/10">
            <h4 className="font-medium text-white mb-2">Project: {wizardData.projectName || 'Untitled Project'}</h4>
            <p className="text-white/70 text-sm mb-3">
              {wizardData.projectDescription || 'No description provided'}
            </p>
            
            {/* Completion Score */}
            <div className="flex items-center justify-between mb-3">
              <span className="text-white/70 text-sm">Overall Completion:</span>
              <div className="flex items-center gap-2">
                <div className="w-20 bg-white/10 rounded-full h-2">
                  <div
                    className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${completion}%` }}
                  />
                </div>
                <span className="text-white font-medium text-sm">{completion}%</span>
              </div>
            </div>

            {/* Selected Features Summary */}
            <div className="text-xs text-white/60 space-y-1">
              <div>Templates: {wizardData.selectedTemplates.length} selected</div>
              <div>AI Features: {wizardData.selectedAIFeatures ? '1 selected' : '0 selected'}</div>
              <div>App Templates: {wizardData.selectedTemplates.length} selected</div>
              <div>User Stories: {wizardData.userStories.length} added</div>
            </div>
          </div>
        </div>

        {/* Validation Status */}
        {hasErrors ? (
          <div className="mb-6 bg-red-500/10 border border-red-400/20 rounded-lg p-4">
            <div className="flex items-center gap-2 text-red-400 text-sm mb-2">
              <ExclamationTriangleIcon className="w-4 h-4" />
              <span className="font-medium">Required Information Missing</span>
            </div>
            <p className="text-red-400 text-sm">
              Please complete the required fields in Project Basics before submitting.
            </p>
          </div>
        ) : completion < 50 ? (
          <div className="mb-6 bg-yellow-500/10 border border-yellow-400/20 rounded-lg p-4">
            <div className="flex items-center gap-2 text-yellow-400 text-sm mb-2">
              <ExclamationTriangleIcon className="w-4 h-4" />
              <span className="font-medium">Low Completion Score</span>
            </div>
            <p className="text-yellow-400 text-sm">
              Consider adding more details to help our team better understand your project requirements.
            </p>
          </div>
        ) : (
          <div className="mb-6 bg-green-500/10 border border-green-400/20 rounded-lg p-4">
            <div className="flex items-center gap-2 text-green-400 text-sm mb-2">
              <CheckCircleIcon className="w-4 h-4" />
              <span className="font-medium">Ready for Submission</span>
            </div>
            <p className="text-green-400 text-sm">
              Your project is well-defined and ready for our development team to begin work.
            </p>
          </div>
        )}

        {/* Submission Terms */}
        <div className="mb-6 bg-blue-500/10 border border-blue-400/20 rounded-lg p-4">
          <h4 className="text-sm font-medium text-blue-400 mb-2">By submitting this project:</h4>
          <ul className="text-xs text-blue-300 space-y-1">
            <li>• You agree to our development terms and conditions</li>
            <li>• Our team will contact you within 24 hours</li>
            <li>• You'll receive regular progress updates via email</li>
            <li>• Changes can be requested during development phases</li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="flex-1 px-4 py-3 border border-white/20 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={hasErrors || isSubmitting}
            className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all duration-200 flex items-center justify-center gap-2 ${
              hasErrors || isSubmitting
                ? 'bg-white/10 text-white/50 cursor-not-allowed'
                : 'bg-purple-600 hover:bg-purple-700 text-white shadow-lg hover:shadow-xl'
            }`}
          >
            {isSubmitting ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <PaperAirplaneIcon className="w-4 h-4" />
                Submit Project
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
