import React, { useMemo } from 'react';
import { useOutletContext } from '../WizardContext';
import { SelectableCard } from '../../../components/wizard/SelectableCard';
import { WizardData } from '../../../types/wizard';
import { validateStep3, getStepCompletion } from '../../../utils/wizardValidation';
import { 
  ChatBubbleOvalLeftIcon, 
  MagnifyingGlassIcon, 
  BoltIcon, 
  CpuChipIcon, 
  EyeIcon, 
  MicrophoneIcon,
  DocumentTextIcon,
  ChartBarIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

interface WizardContextType {
  wizardData: WizardData;
  updateWizardData: (updates: Partial<WizardData>) => void;
}

const AI_FEATURES = [
  {
    id: 'chatbot',
    title: 'Chatbot',
    description: 'Conversational AI agent for customer support and user interactions',
    icon: ChatBubbleOvalLeftIcon,
    iconColor: 'text-white'
  },
  {
    id: 'agent',
    title: 'Agent',
    description: 'Advanced AI agent for autonomous task execution',
    icon: BoltIcon,
    iconColor: 'text-white'
  },
  {
    id: 'analytics',
    title: 'Business Analytics',
    description: 'AI-powered business intelligence and data insights',
    icon: ChartBarIcon,
    iconColor: 'text-white'
  },
  {
    id: 'predictive',
    title: 'Predictive Analysis',
    description: 'Machine learning models for forecasting and trend prediction',
    icon: CpuChipIcon,
    iconColor: 'text-white'
  },
  {
    id: 'threat',
    title: 'Threat Detection',
    description: 'AI-powered security monitoring and threat identification',
    icon: EyeIcon,
    iconColor: 'text-white'
  },
  {
    id: 'ocr',
    title: 'OCR',
    description: 'Optical Character Recognition for document processing',
    icon: DocumentTextIcon,
    iconColor: 'text-white'
  }
];

export function Step3AIFeatureSelection() {
  const { wizardData, updateWizardData } = useOutletContext<WizardContextType>();

  // Validation
  const validation = useMemo(() => validateStep3(wizardData), [wizardData]);
  const completion = useMemo(() => getStepCompletion(3, wizardData), [wizardData]);

  const handleFeatureSelect = (featureId: string) => {
    // Multi-select - toggle feature selection
    // Handle migration from string to array format
    const current = Array.isArray(wizardData.selectedAIFeatures) 
      ? wizardData.selectedAIFeatures 
      : wizardData.selectedAIFeatures 
        ? [wizardData.selectedAIFeatures] 
        : [];
    
    const updated = current.includes(featureId)
      ? current.filter(id => id !== featureId)
      : [...current, featureId];
    updateWizardData({ selectedAIFeatures: updated });
  };

  return (
    <div className="space-y-8">
        {/* Step Info */}
        <div className="text-center">
          <h3 className="text-xl font-semibold text-white mb-2">Select AI Features</h3>
          <p className="text-white/70 text-sm max-w-2xl mx-auto">
            Choose one or more AI features that will enhance your project capabilities.
          </p>
        </div>



        {/* AI Features Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {AI_FEATURES.map((feature) => (
            <SelectableCard
              key={feature.id}
              id={feature.id}
              title={feature.title}
              description={feature.description}
              icon={feature.icon}
              iconColor={feature.iconColor}
              isSelected={Array.isArray(wizardData.selectedAIFeatures) 
                ? wizardData.selectedAIFeatures.includes(feature.id)
                : wizardData.selectedAIFeatures === feature.id}
              onToggle={handleFeatureSelect}
              compact={true}
            />
          ))}
        </div>

        {/* Selection Summary */}
        {(() => {
          const selectedFeatures = Array.isArray(wizardData.selectedAIFeatures) 
            ? wizardData.selectedAIFeatures 
            : wizardData.selectedAIFeatures 
              ? [wizardData.selectedAIFeatures] 
              : [];
          
          return selectedFeatures.length > 0 ? (
            <div className="bg-white/5 rounded-lg p-4 border border-white/10 backdrop-blur-sm">
              <h4 className="text-sm font-medium text-white mb-2">Selected AI Features</h4>
              <div className="flex flex-wrap gap-2">
                {selectedFeatures.map(featureId => {
                  const feature = AI_FEATURES.find(f => f.id === featureId);
                  return feature ? (
                    <span
                      key={feature.id}
                      className="px-3 py-1 bg-purple-500/20 border border-purple-400/30 rounded-full text-sm text-purple-400"
                    >
                      {feature.title}
                    </span>
                  ) : null;
                })}
              </div>
              <p className="text-xs text-white/60 mt-2">
                {selectedFeatures.length} AI feature{selectedFeatures.length !== 1 ? 's' : ''} selected
              </p>
            </div>
          ) : null;
        })()}

        {/* Validation Feedback */}
        {validation.warnings.selectedAIFeatures && (
          <div className="p-4 bg-white/5 rounded-lg border border-white/10 backdrop-blur-sm">
                             <div className="flex items-center gap-2 text-yellow-400 text-sm mb-2">
                   <InformationCircleIcon className="w-4 h-4" />
                   <span className="font-medium">Suggestion:</span>
                 </div>
            <p className="text-sm text-yellow-400 ml-6">
              {validation.warnings.selectedAIFeatures}
            </p>
            <div className="mt-3 p-2 bg-blue-500/10 rounded border border-blue-400/20">
              <p className="text-xs text-blue-400">
                💡 AI features are optional but can significantly enhance your project's capabilities and user experience.
              </p>
            </div>
          </div>
        )}
      </div>
  );
}
