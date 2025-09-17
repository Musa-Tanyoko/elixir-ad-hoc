import React from 'react';
import { useLocation } from 'react-router-dom';

interface StepTransitionProps {
  children: React.ReactNode;
}

export function StepTransition({ children }: StepTransitionProps) {
  const location = useLocation();

  return (
    <div className="relative w-full">
      <div
        key={location.pathname} // Force re-render on route change for smooth transitions
        className="wizard-step-enter"
      >
        {children}
      </div>
    </div>
  );
}
