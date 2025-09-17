import React from 'react';
import { WIZARD_STEPS } from '../../types/wizard';

interface ProgressBarProps {
  currentStep: number;
  completedSteps: number[];
}

export function ProgressBar({ currentStep, completedSteps }: ProgressBarProps) {
  const currentStepData = WIZARD_STEPS.find(step => step.id === currentStep);
  const progress = currentStepData?.progress || 0;



  return (
    <div className="w-full mb-4 sm:mb-6 lg:mb-8">
      {/* Progress percentage */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 gap-2 sm:gap-0">
        <div>
          <h2 className="text-lg sm:text-xl lg:text-2xl font-arimo font-semibold text-white mb-1">
            {currentStepData?.title}
          </h2>
          <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm">
            <span className="text-white/60">
              Step {currentStep} of {WIZARD_STEPS.length}
            </span>
            <div className="w-1 h-1 bg-white/30 rounded-full" />
            <span className="text-white/70 font-medium">
              {progress}% Complete
            </span>
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="relative">
        {/* Background bar */}
        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden backdrop-blur-sm">
          {/* Progress fill */}
          <div 
            className="h-full bg-purple-600 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Step indicators - compact row */}
        <div className="flex justify-between mt-4 sm:mt-6">
          {WIZARD_STEPS.map((step, index) => {
            const isCompleted = completedSteps.includes(step.id);
            const isCurrent = step.id === currentStep;
            const isPast = step.id < currentStep;
            
            return (
              <div key={step.id} className="flex flex-col items-center group relative">
                {/* Step circle */}
                <div 
                  className={`
                    w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm lg:text-base font-semibold
                    transition-all duration-300 ease-out touch-manipulation
                    ${isCurrent 
                      ? 'bg-purple-600 text-white shadow-lg scale-110 ring-2 ring-purple-600/30' 
                      : isPast || isCompleted
                        ? 'bg-white/20 text-white backdrop-blur-md hover:bg-white/30'
                        : 'bg-white/5 text-white/50 backdrop-blur-sm hover:bg-white/10'
                    }
                  `}
                >
                  {isCompleted ? (
                    <svg className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5" fill="currentColor" viewBox="0 0 20 20" role="img" aria-label="Completed">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  ) : (
                    step.id
                  )}
                </div>
                
                {/* Step label tooltip on hover - only show for non-current steps */}
                <div className={`
                  absolute top-12 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100
                  transition-opacity duration-200 pointer-events-none z-10
                  px-2 py-1 bg-black/80 text-white text-xs rounded-md whitespace-nowrap
                  ${isCurrent ? 'hidden' : ''}
                `}>
                  {step.title}
                  <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-black/80 rotate-45" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step description */}
      {currentStepData?.description && (
        <p className="mt-6 text-white/80 text-sm leading-relaxed">
          {currentStepData.description}
        </p>
      )}
    </div>
  );
}
