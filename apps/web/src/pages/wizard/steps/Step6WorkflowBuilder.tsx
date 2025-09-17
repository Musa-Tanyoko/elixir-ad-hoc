import React, { useMemo, useCallback } from 'react';
import { useOutletContext } from '../WizardContext';
import { FlowBuilder } from '../../../components/wizard/FlowBuilder';
import { WizardData } from '../../../types/wizard';
import { validateStep6, getStepCompletion } from '../../../utils/wizardValidation';

interface WizardContextType {
  wizardData: WizardData;
  updateWizardData: (updates: Partial<WizardData>) => void;
}

export function Step6WorkflowBuilder() {
  const { wizardData, updateWizardData } = useOutletContext<WizardContextType>();

  // Validation
  const validation = useMemo(() => validateStep6(wizardData), [wizardData]);
  const completion = useMemo(() => getStepCompletion(6, wizardData), [wizardData]);

  const handleWorkflowUpdate = useCallback((workflowData: any) => {
    updateWizardData({ workflowData });
  }, [updateWizardData]);

  return (
    <div className="space-y-4">
        {/* Step Info */}
        <div className="text-center">
          <h3 className="text-xl font-semibold text-white mb-2">Data and AI Process</h3>
          <p className="text-white/70 text-sm max-w-2xl mx-auto">
            Design your AI and data process workflows by connecting different components 
            to create an intelligent automation pipeline.
          </p>
        </div>



        {/* Step Completion Indicator */}
        <div className="bg-white/5 rounded-lg p-3 border border-white/10 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-medium text-white">Progress</h4>
            <span className="text-xs font-medium text-blue-400">{completion}%</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-1.5">
            <div 
              className="bg-purple-600 h-1.5 rounded-full transition-all duration-500"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-2">
            <span className="w-4 h-4 text-blue-400">ℹ</span>
            <h5 className="text-blue-400 text-sm font-medium">Instructions</h5>
          </div>
          <div className="text-blue-300/80 text-xs space-y-1 leading-relaxed">
            <p>• Drag components to canvas • Double-click to customize names</p>
            <p>• Hold Shift+click to connect steps • Delete key removes components</p>
            <p>• Start with Process Trigger and include AI Processing</p>
          </div>
        </div>

        {/* Workflow Builder */}
        <div className="bg-white/5 rounded-2xl border border-white/10 backdrop-blur-sm p-4">
          <div className="h-96 lg:h-[500px]">
            <FlowBuilder onWorkflowUpdate={handleWorkflowUpdate} />
          </div>
        </div>

        {/* Workflow Summary */}
        {wizardData.workflowData && (
          <div className="bg-white/5 rounded-lg p-4 border border-white/10 backdrop-blur-sm">
            <h4 className="text-sm font-medium text-white mb-2">Workflow Summary</h4>
            <div className="text-white/70 text-sm">
              <p>Your workflow has been designed and will be used to automate data and AI processes in your project.</p>
            </div>
          </div>
        )}

        {/* Best Practices */}
        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3">
          <div className="flex items-center space-x-2 mb-2">
            <span className="w-4 h-4 text-green-400">✓</span>
            <h5 className="text-green-400 text-sm font-medium">Best Practices</h5>
          </div>
          <div className="text-green-300/80 text-xs space-y-1 leading-relaxed">
            <p>• Include clear entry and exit points</p>
            <p>• Add human approval gates for critical decisions</p>
            <p>• Consider data validation and error handling</p>
            <p>• Plan for monitoring and logging</p>
          </div>
        </div>

        {/* Validation Feedback */}
        {validation.warnings.workflowData && (
          <div className="p-4 bg-white/5 rounded-lg border border-white/10 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-yellow-400 text-sm mb-2">
              <span className="w-4 h-4">⚠</span>
              <span className="font-medium">Suggestion:</span>
            </div>
            <p className="text-sm text-yellow-400 ml-6">
              {validation.warnings.workflowData}
            </p>
            <div className="mt-3 p-2 bg-purple-500/10 rounded border border-purple-400/20">
              <p className="text-xs text-purple-400">
                🔗 Workflow design helps optimize your AI and data processes for better performance and reliability.
              </p>
            </div>
          </div>
        )}
      </div>
  );
}
