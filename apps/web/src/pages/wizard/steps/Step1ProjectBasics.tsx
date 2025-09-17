import React, { useMemo } from 'react';
import { useOutletContext } from '../WizardContext';
import { FileUpload } from '../../../components/wizard/FileUpload';
import { MultiSelectTags } from '../../../components/wizard/MultiSelectTags';
import { SiteExamplesUpload } from '../../../components/wizard/SiteExamplesUpload';
import { WizardData, FileUpload as FileUploadType, SiteExample } from '../../../types/wizard';
import { validateStep1, getStepCompletion } from '../../../utils/wizardValidation';
import { SUCCESS_METRICS } from '../../../data/successMetrics';
// Icons removed as per design requirements - icons only for steps 2, 3, 4, 5

interface WizardContextType {
  wizardData: WizardData;
  updateWizardData: (updates: Partial<WizardData>) => void;
  currentStep: any;
  onNext: () => void;
  onBack: () => void;
  canGoNext: boolean;
  canGoBack: boolean;
}



export function Step1ProjectBasics() {
  const { wizardData, updateWizardData } = useOutletContext<WizardContextType>();

  // Validation
  const validation = useMemo(() => validateStep1(wizardData), [wizardData]);
  const completion = useMemo(() => getStepCompletion(1, wizardData), [wizardData]);

  const handleProjectNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateWizardData({ projectName: e.target.value });
  };

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    updateWizardData({ projectDescription: e.target.value });
  };

  const handleLogoUpload = (file: File | null) => {
    if (file) {
      const fileUpload: FileUploadType = {
        id: `logo-${Date.now()}`,
        name: file.name,
        size: file.size,
        type: file.type,
        url: URL.createObjectURL(file) // Create a preview URL
      };
      updateWizardData({ logo: fileUpload });
    } else {
      updateWizardData({ logo: undefined });
    }
  };

  const handleSuccessMetricsChange = (selectedMetrics: string[]) => {
    updateWizardData({ successMetrics: selectedMetrics });
  };

  const handleSiteExamplesChange = (siteExamples: SiteExample[]) => {
    updateWizardData({ siteExamples });
  };


    return (
    <div className="space-y-8">

        {/* Project Name */}
        <div>
          <label htmlFor="projectName" className="block text-sm font-medium text-white mb-2">
            Project Name *
          </label>
          <input
            type="text"
            id="projectName"
            value={wizardData.projectName}
            onChange={handleProjectNameChange}
            placeholder="Enter your project name"
            className={`w-full px-4 py-3 rounded-lg bg-white/10 border text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:border-transparent backdrop-blur-sm transition-all duration-200 ${
              validation.errors.projectName 
                ? 'border-red-400 focus:ring-red-500' 
                : validation.warnings.projectName
                  ? 'border-yellow-400 focus:ring-yellow-500'
                  : 'border-white/20 focus:ring-blue-500'
            }`}
            autoFocus
          />
                           {validation.errors.projectName && (
                   <div className="mt-2 text-red-400 text-sm">
                     {validation.errors.projectName}
                   </div>
                 )}
                 {validation.warnings.projectName && !validation.errors.projectName && (
                   <div className="mt-2 text-yellow-400 text-sm">
                     {validation.warnings.projectName}
                   </div>
                 )}
        </div>

        {/* Project Description */}
        <div>
          <label htmlFor="projectDescription" className="block text-sm font-medium text-white mb-2">
            Project Description *
          </label>
          <textarea
            id="projectDescription"
            value={wizardData.projectDescription}
            onChange={handleDescriptionChange}
            placeholder="Describe your project goals and vision"
            rows={4}
            className={`w-full px-4 py-3 rounded-lg bg-white/10 border text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:border-transparent backdrop-blur-sm transition-all duration-200 resize-none ${
              validation.errors.projectDescription 
                ? 'border-red-400 focus:ring-red-500' 
                : validation.warnings.projectDescription
                  ? 'border-yellow-400 focus:ring-yellow-500'
                  : 'border-white/20 focus:ring-blue-500'
            }`}
          />
                           {validation.errors.projectDescription && (
                   <div className="mt-2 text-red-400 text-sm">
                     {validation.errors.projectDescription}
                   </div>
                 )}
                 {validation.warnings.projectDescription && !validation.errors.projectDescription && (
                   <div className="mt-2 text-yellow-400 text-sm">
                     {validation.warnings.projectDescription}
                   </div>
                 )}
        </div>

        {/* Logo Upload */}
        <FileUpload
          label="Logo Upload"
          description="PNG, JPG up to 2MB"
          accept="image/*"
          maxSize={2}
          onFileSelect={handleLogoUpload}
          currentFile={wizardData.logo ? new File([], wizardData.logo.name, { type: wizardData.logo.type }) : null}
          size={wizardData.logo?.size}
        />

        {/* Site Examples Upload */}
        <SiteExamplesUpload
          label="Reference Sites"
          description="Upload 1-3 images of websites you admire for style, layout, or functionality inspiration"
          siteExamples={wizardData.siteExamples || []}
          onChange={handleSiteExamplesChange}
          maxFiles={3}
          maxSizeBytes={5 * 1024 * 1024} // 5MB
        />

        {/* Success Metrics */}
        <div>
          <p className="text-sm text-white/70 mb-4">
            Select the key metrics that will define success for your project
          </p>
          <MultiSelectTags
            label="Success Metrics"
            options={SUCCESS_METRICS}
            selectedIds={wizardData.successMetrics}
            onChange={handleSuccessMetricsChange}
          />
        </div>

        {/* Client Expectations */}
        <div className="bg-blue-500/10 border border-blue-400/20 rounded-lg p-4">
          <h4 className="text-blue-400 font-medium mb-3">📋 What happens next?</h4>
          <div className="space-y-2 text-sm text-white/80">
            <p>• Our team will review your submission and assign project details</p>
            <p>• Project priority and timeline will be determined after our initial assessment</p>
            <p>• Specific deliverables will be discussed during the planning phase</p>
            <p>• You'll receive feedback and next steps within 24-48 hours</p>
          </div>
        </div>
        {/* Validation Summary */}
        {(Object.keys(validation.errors).length > 0 || Object.keys(validation.warnings).length > 0) && (
          <div className="p-4 bg-white/5 rounded-lg border border-white/10 backdrop-blur-sm">
            <h4 className="text-sm font-medium text-white mb-3">Step Review</h4>
            
            {Object.keys(validation.errors).length > 0 && (
              <div className="mb-3">
                                     <div className="text-red-400 text-sm mb-2">
                       <span className="font-medium">Recommended for completion:</span>
                     </div>
                <ul className="text-sm text-red-400 space-y-1 ml-6">
                  {Object.entries(validation.errors).map(([field, message]) => (
                    <li key={field}>• {message}</li>
                  ))}
                </ul>
              </div>
            )}
            
            {Object.keys(validation.warnings).length > 0 && (
              <div>
                                     <div className="text-yellow-400 text-sm mb-2">
                       <span className="font-medium">Suggestions:</span>
                     </div>
                <ul className="text-sm text-yellow-400 space-y-1 ml-6">
                  {Object.entries(validation.warnings).map(([field, message]) => (
                    <li key={field}>• {message}</li>
                  ))}
                </ul>
              </div>
            )}
            
            <div className="mt-3 p-2 bg-blue-500/10 rounded border border-blue-400/20">
              <p className="text-xs text-blue-400">
                💡 You can continue to the next step at any time. These suggestions help ensure the best project outcome.
              </p>
            </div>
          </div>
        )}
      </div>
  );
}
