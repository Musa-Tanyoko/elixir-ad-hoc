import React from 'react';
import { useOutletContext } from '../WizardContext';
import { WizardData } from '../../../types/wizard';
import { useWizardNavigation } from '../../../hooks/useWizardNavigation';

interface WizardContextType {
  wizardData: WizardData;
  updateWizardData: (updates: Partial<WizardData>) => void;
}

export function Step8ReviewSubmit() {
  const { wizardData } = useOutletContext<WizardContextType>();
  const { goToStep } = useWizardNavigation();

  const sections = [
    {
      title: 'Project Basics',
      stepId: 1,
      content: (
        <div className="space-y-2">
          <p><span className="font-medium">Name:</span> {wizardData.projectName || 'Not specified'}</p>
          <p><span className="font-medium">Description:</span> {wizardData.projectDescription || 'Not specified'}</p>
          <p><span className="font-medium">Success Metrics:</span> {wizardData.successMetrics.length > 0 ? wizardData.successMetrics.join(', ') : 'None selected'}</p>
        </div>
      )
    },
    {
      title: 'Templates',
      stepId: 2,
      content: (
        <div>
          {wizardData.selectedTemplates.length > 0 
            ? wizardData.selectedTemplates.join(', ') 
            : 'No templates selected'
          }
        </div>
      )
    },
    {
      title: 'AI Features',
      stepId: 3,
      content: (
        <div>
          {(() => {
            const selectedFeatures = Array.isArray(wizardData.selectedAIFeatures) 
              ? wizardData.selectedAIFeatures 
              : wizardData.selectedAIFeatures 
                ? [wizardData.selectedAIFeatures] 
                : [];
            return selectedFeatures.length > 0 
              ? selectedFeatures.join(', ')
              : 'No AI features selected';
          })()}
        </div>
      )
    },
    {
      title: 'Compliance & Data Governance',
      stepId: 5,
      content: (
        <div className="space-y-2">
          <p><span className="font-medium">Regions:</span> {wizardData.complianceRegions.length > 0 ? wizardData.complianceRegions.join(', ') : 'Not specified'}</p>
          <p><span className="font-medium">Frameworks:</span> {wizardData.complianceFrameworks.length > 0 ? wizardData.complianceFrameworks.join(', ') : 'None selected'}</p>
          <p><span className="font-medium">Concerns:</span> {wizardData.complianceConcerns || 'None specified'}</p>
        </div>
      )
    },
    {
      title: 'App Templates',
      stepId: 6,
      content: (
        <div>
          {wizardData.selectedTemplates && wizardData.selectedTemplates.length > 0
            ? wizardData.selectedTemplates.join(', ')
            : 'No templates selected'
          }
        </div>
      )
    },
    {
      title: 'Workflow Builder',
      stepId: 7,
      content: (
        <div>
          {wizardData.workflowData 
            ? 'Workflow design completed'
            : 'No workflow designed'
          }
        </div>
      )
    },
    {
      title: 'User Stories',
      stepId: 8,
      content: (
        <div>
          {wizardData.userStories.length > 0 
            ? `${wizardData.userStories.length} user stories added`
            : 'No user stories added'
          }
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
        <div className="text-center mb-8">
          <h3 className="text-2xl font-semibold text-white mb-2">Review Your Project Configuration</h3>
          <p className="text-white/70">Review the information below and make any necessary changes before submitting.</p>
        </div>

        {sections.map((section) => (
          <div key={section.stepId} className="bg-white/5 rounded-lg p-6 border border-white/10 backdrop-blur-sm">
            <div className="flex justify-between items-start mb-4">
              <h4 className="text-lg font-semibold text-white">{section.title}</h4>
              <button
                onClick={() => goToStep(section.stepId)}
                className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors duration-200"
              >
                Edit
              </button>
            </div>
            <div className="text-white/80">
              {section.content}
            </div>
          </div>
        ))}

        <div className="mt-8 p-6 bg-purple-500/10 rounded-lg border border-purple-400/20">
          <h4 className="text-lg font-semibold text-white mb-2">Ready to Submit?</h4>
          <p className="text-white/70 text-sm">
            Once you submit this project, our team will begin the development process. 
            You'll receive email updates on progress and can track everything through your dashboard.
          </p>
        </div>
      </div>
  );
}
