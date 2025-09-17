import React, { createContext, useContext } from 'react';
import { WizardData } from '../../types/wizard';

export interface WizardContextType {
  wizardData: WizardData;
  updateWizardData: (updates: Partial<WizardData>) => void;
  currentStep: any;
  onNext: () => void;
  onBack: () => void;
  canGoNext: boolean;
  canGoBack: boolean;
}

const WizardContext = createContext<WizardContextType | undefined>(undefined);

interface WizardProviderProps {
  value: WizardContextType;
  children: React.ReactNode;
}

export function WizardProvider({ value, children }: WizardProviderProps) {
  return (
    <WizardContext.Provider value={value}>
      {children}
    </WizardContext.Provider>
  );
}

export function useWizardContext(): WizardContextType {
  const context = useContext(WizardContext);
  if (context === undefined) {
    throw new Error('useWizardContext must be used within a WizardProvider');
  }
  return context;
}

// Compatibility hook that mimics useOutletContext for existing step components
export function useOutletContext<T>(): T {
  const context = useWizardContext();
  return context as T;
}
