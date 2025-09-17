import React, { useMemo } from 'react';
import { useOutletContext } from '../WizardContext';
import { MultiSelectTags } from '../../../components/wizard/MultiSelectTags';
import { WizardData } from '../../../types/wizard';
import { ExclamationTriangleIcon, ShieldCheckIcon, CircleStackIcon, GlobeAltIcon, ClockIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

interface WizardContextType {
  wizardData: WizardData;
  updateWizardData: (updates: Partial<WizardData>) => void;
}

const DATA_ACCESS_PERMISSIONS = [
  { id: 'projects', label: 'Projects', description: 'Access to project data and configurations' },
  { id: 'user-stories', label: 'User Stories', description: 'Read and analyze user stories and requirements' },
  { id: 'project-assets', label: 'Project Assets', description: 'Access to uploaded files, images, and documents' },
  { id: 'users', label: 'Users', description: 'Access to user profiles and account information', isSensitive: true },
  { id: 'analytics', label: 'Analytics', description: 'Access to usage analytics and performance metrics' },
  { id: 'settings', label: 'Settings', description: 'Read project and system configuration settings' }
];

const EXTERNAL_SERVICES = [
  { id: 'github-api', label: 'GitHub API', description: 'Integration with GitHub repositories and issues' },
  { id: 'jira-api', label: 'Jira API', description: 'Access to Jira tickets and project management' },
  { id: 'email-service', label: 'Email Service', description: 'Send notifications and communication emails' },
  { id: 'slack-api', label: 'Slack API', description: 'Post messages and notifications to Slack channels' },
  { id: 'calendar-api', label: 'Calendar API', description: 'Schedule meetings and manage calendar events' },
  { id: 'storage-api', label: 'Cloud Storage', description: 'Store and retrieve files from cloud storage' }
];

const RATE_LIMITS = [
  { value: '10', label: '10 actions/hour', description: 'Basic usage for small projects' },
  { value: '50', label: '50 actions/hour', description: 'Moderate usage for active projects' },
  { value: '100', label: '100 actions/hour', description: 'Standard usage for most projects' },
  { value: '250', label: '250 actions/hour', description: 'High usage for enterprise projects' },
  { value: '500', label: '500 actions/hour', description: 'Premium usage for large-scale operations' },
  { value: 'unlimited', label: 'Unlimited', description: 'No rate limiting (requires approval)' }
];

export function Step4AIPolicyBuilder() {
  const { wizardData, updateWizardData } = useOutletContext<WizardContextType>();

  // Check if user selected AI features in Step 3 (multi-select)
  const selectedFeatures = Array.isArray(wizardData.selectedAIFeatures) 
    ? wizardData.selectedAIFeatures 
    : wizardData.selectedAIFeatures 
      ? [wizardData.selectedAIFeatures] 
      : [];
  const hasAIFeatures = selectedFeatures.length > 0;

  const handleDataAccessChange = (selectedIds: string[]) => {
    updateWizardData({ dataAccess: selectedIds });
  };

  const handleExternalServicesChange = (selectedIds: string[]) => {
    updateWizardData({ externalServices: selectedIds });
  };

  const handleRateLimitChange = (rateLimit: string) => {
    updateWizardData({ rateLimit });
  };

  // Get feature names for display (matching Step 3 AI features)
  const getFeatureName = (featureId: string): string => {
    const featureNames: Record<string, string> = {
      'chatbot': 'Chatbot',
      'agent': 'Agent',
      'analytics': 'Business Analytics',
      'predictive': 'Predictive Analysis',
      'threat': 'Threat Detection',
      'ocr': 'OCR'
    };
    return featureNames[featureId] || featureId;
  };

  if (!hasAIFeatures) {
    return (
      <div className="text-center space-y-6">
          <div className="mx-auto w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center">
            <InformationCircleIcon className="w-8 h-8 text-white" />
          </div>
          
          <div>
            <h3 className="text-xl font-semibold text-white mb-2">No AI Features Selected</h3>
            <p className="text-white/70 text-sm max-w-md mx-auto">
              You haven't selected any AI features in the previous step. AI policies and permissions 
              are only needed when AI features are enabled.
            </p>
          </div>

          <div className="bg-blue-500/10 border border-blue-400/20 rounded-lg p-4">
            <p className="text-blue-400 text-sm">
              💡 You can go back to Step 3 to select AI features, or continue to the next step.
            </p>
          </div>
        </div>
    );
  }

  return (
    <div className="space-y-8">
        {/* Step Info */}
        <div className="text-center">
          <h3 className="text-xl font-semibold text-white mb-2">AI Pack & Policy Builder</h3>
          <p className="text-white/70 text-sm max-w-2xl mx-auto mb-2">
            Set the rules and permissions for the AI agents you selected in the previous step.
          </p>
          <p className="text-white/60 text-xs max-w-2xl mx-auto">
            Configure the rules and permissions for your selected AI features. These settings ensure 
            your AI agents operate securely and within defined boundaries.
          </p>
        </div>

        {/* Selected AI Features Summary */}
        <div className="bg-white/5 rounded-lg p-4 border border-white/10 backdrop-blur-sm">
          <h4 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
            <ShieldCheckIcon className="w-4 h-4 text-white" />
            AI Features Selected (Read-Only)
          </h4>
          <div className="flex flex-wrap gap-2">
            {selectedFeatures.map(featureId => (
              <span
                key={featureId}
                className="px-3 py-1 bg-gray-500/20 border border-gray-400/30 rounded-full text-sm text-gray-400"
              >
                {getFeatureName(featureId)}
              </span>
            ))}
          </div>
          <p className="text-white/60 text-xs mt-3">
            These AI features were selected in Step 3. The configuration below applies to the Autonomous Agent capabilities.
          </p>
        </div>

        {/* Data Access Permissions */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-3">
            <CircleStackIcon className="w-5 h-5 text-white" />
            <h4 className="text-lg font-semibold text-white">Data Access Permissions</h4>
          </div>
          
          <MultiSelectTags
            label=""
            options={DATA_ACCESS_PERMISSIONS.map(permission => ({
              ...permission,
              label: permission.isSensitive 
                ? `${permission.label} ⚠️` 
                : permission.label
            }))}
            selectedIds={wizardData.dataAccess}
            onChange={handleDataAccessChange}
          />

          {wizardData.dataAccess.some(id => DATA_ACCESS_PERMISSIONS.find(p => p.id === id)?.isSensitive) && (
            <div className="bg-yellow-500/10 border border-yellow-400/20 rounded-lg p-4">
              <div className="flex items-center gap-2 text-yellow-400 text-sm mb-2">
                <ExclamationTriangleIcon className="w-4 h-4" />
                <span className="font-medium">Sensitive Permissions Selected</span>
              </div>
              <p className="text-yellow-400 text-sm">
                You've selected permissions that access sensitive user data. These require additional 
                security measures and compliance checks.
              </p>
            </div>
          )}
        </div>

        {/* External Services */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-3">
            <GlobeAltIcon className="w-5 h-5 text-white" />
            <h4 className="text-lg font-semibold text-white">External Services</h4>
          </div>
          
          <MultiSelectTags
            label=""
            options={EXTERNAL_SERVICES}
            selectedIds={wizardData.externalServices}
            onChange={handleExternalServicesChange}
          />
        </div>

        {/* Rate Limiting */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-3">
            <ClockIcon className="w-5 h-5 text-white" />
            <h4 className="text-lg font-semibold text-white">Rate Limiting</h4>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {RATE_LIMITS.map((limit) => (
              <button
                key={limit.value}
                onClick={() => handleRateLimitChange(limit.value)}
                className={`p-4 rounded-lg border-2 text-left transition-all duration-200 backdrop-blur-sm ${
                  wizardData.rateLimit === limit.value
                    ? 'border-orange-400 bg-orange-500/20 shadow-lg'
                    : 'border-white/20 bg-white/5 hover:border-white/30 hover:bg-white/10'
                }`}
                title={limit.description}
              >
                <div className="font-semibold text-white text-sm mb-1">
                  {limit.label}
                </div>
                <div className="text-white/60 text-xs">
                  {limit.description}
                </div>
              </button>
            ))}
          </div>

          {wizardData.rateLimit === 'unlimited' && (
            <div className="bg-red-500/10 border border-red-400/20 rounded-lg p-4">
              <div className="flex items-center gap-2 text-red-400 text-sm mb-2">
                <ExclamationTriangleIcon className="w-4 h-4" />
                <span className="font-medium">Unlimited Rate Limit</span>
              </div>
              <p className="text-red-400 text-sm">
                Unlimited rate limits require special approval and additional security measures. 
                This option is typically reserved for enterprise customers.
              </p>
            </div>
          )}
        </div>

        {/* Configuration Summary */}
        <div className="bg-white/5 rounded-lg p-4 border border-white/10 backdrop-blur-sm">
          <h4 className="text-sm font-medium text-white mb-3">Policy Summary</h4>
          <div className="space-y-2 text-sm text-white/70">
            <div className="flex justify-between">
              <span>Data Access:</span>
              <span className="text-white">
                {wizardData.dataAccess.length > 0 ? `${wizardData.dataAccess.length} permissions` : 'None'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>External Services:</span>
              <span className="text-white">
                {wizardData.externalServices.length > 0 ? `${wizardData.externalServices.length} services` : 'None'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Rate Limit:</span>
              <span className="text-white">
                {RATE_LIMITS.find(r => r.value === wizardData.rateLimit)?.label || wizardData.rateLimit}
              </span>
            </div>
          </div>
        </div>
      </div>
  );
}
