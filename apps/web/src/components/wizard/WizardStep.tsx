import React from 'react';
import { ArrowLeftIcon, ArrowRightIcon } from '@heroicons/react/24/outline';

interface WizardStepProps {
  title?: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
  onNext?: () => void;
  onBack?: () => void;
  canGoNext?: boolean;
  canGoBack?: boolean;
  currentStep?: number;
  totalSteps?: number;
}

export function WizardStep({ 
  title, 
  description, 
  children, 
  className = '',
  onNext,
  onBack,
  canGoNext = false,
  canGoBack = false,
  currentStep = 1,
  totalSteps = 8
}: WizardStepProps) {
  const handleDragStart = (e: React.DragEvent) => {
    // Add a subtle visual feedback when dragging starts
    (e.currentTarget as HTMLElement).style.opacity = '0.8';
  };

  const handleDragEnd = (e: React.DragEvent) => {
    // Restore opacity when dragging ends
    (e.currentTarget as HTMLElement).style.opacity = '1';
  };
  return (
    <div className="min-h-screen bg-gradient-to-br from-bg-start to-bg-end flex items-center justify-center p-4 pb-24">
      <div className="w-full max-w-4xl">
        {/* Main Card */}
        <div 
          className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 shadow-2xl p-4 sm:p-6 lg:p-8 cursor-move" 
          draggable
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          {title && (
            <div className="text-center mb-6 sm:mb-8">
              <h3 className="text-xl sm:text-2xl font-semibold text-white mb-2">{title}</h3>
              {description && (
                <p className="text-white/70 text-sm max-w-2xl mx-auto">{description}</p>
              )}
            </div>
          )}
          
          <div className={`space-y-6 ${className}`}>
            {children}
          </div>
        </div>

        {/* Fixed Navigation Buttons - Always Visible */}
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
          <div className="flex items-center gap-4 bg-black/20 backdrop-blur-md rounded-xl border border-white/10 px-6 py-3 shadow-2xl">
            <button
              onClick={onBack}
              disabled={!canGoBack}
              className={`flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-all duration-200 text-sm sm:text-base ${
                canGoBack
                  ? 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
                  : 'bg-white/5 text-white/30 cursor-not-allowed border border-white/10'
              }`}
            >
              <ArrowLeftIcon className="w-4 h-4" />
              Back
            </button>

            <button
              onClick={onNext}
              disabled={!canGoNext}
              className={`flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-all duration-200 text-sm sm:text-base ${
                canGoNext
                  ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-lg'
                  : 'bg-white/5 text-white/30 cursor-not-allowed'
              }`}
            >
              {currentStep === totalSteps ? 'Submit Project' : 'Next'}
              <ArrowRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
