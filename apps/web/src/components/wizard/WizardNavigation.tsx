import React from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

interface WizardNavigationProps {
  onNext: () => void;
  onBack: () => void;
  canGoNext: boolean;
  canGoBack: boolean;
  isLastStep?: boolean;
  isSubmitting?: boolean;
}

export function WizardNavigation({ 
  onNext, 
  onBack, 
  canGoNext, 
  canGoBack, 
  isLastStep = false,
  isSubmitting = false 
}: WizardNavigationProps) {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-center gap-3 sm:gap-0 mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-white/10">
      {/* Back Button */}
      <button
        type="button"
        onClick={onBack}
        disabled={!canGoBack || isSubmitting}
        className={`
          flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all duration-300 ease-out touch-manipulation w-full sm:w-auto justify-center sm:justify-start
          ${canGoBack && !isSubmitting
            ? 'text-white/90 hover:text-white hover:bg-white/10 backdrop-blur-sm border border-white/20 hover:border-white/30'
            : 'text-white/30 cursor-not-allowed border border-white/5'
          }
        `}
      >
        <ChevronLeftIcon className="w-4 h-4 sm:w-5 sm:h-5" />
        <span className="text-sm sm:text-base">Back</span>
      </button>

      {/* Next/Submit Button */}
      <button
        type="button"
        onClick={onNext}
        disabled={isLastStep ? isSubmitting : (!canGoNext || isSubmitting)}
        className={`
          flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all duration-300 ease-out touch-manipulation w-full sm:w-auto justify-center
          ${(isLastStep || canGoNext) && !isSubmitting
            ? 'text-white bg-purple-600 hover:bg-purple-700 shadow-lg hover:shadow-xl hover:scale-105'
            : 'text-white/50 bg-white/10 cursor-not-allowed'
          }
        `}
      >
        {isSubmitting ? (
          <>
            <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <span className="text-sm sm:text-base">Submitting...</span>
          </>
        ) : isLastStep ? (
          <>
            <span className="text-sm sm:text-base">Submit Project</span>
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </>
        ) : (
          <>
            <span className="text-sm sm:text-base">Next</span>
            <ChevronRightIcon className="w-4 h-4 sm:w-5 sm:h-5" />
          </>
        )}
      </button>
    </div>
  );
}
