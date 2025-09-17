import React, { useState, useMemo } from 'react';
import { useOutletContext } from '../WizardContext';
import { MultiSelectTags } from '../../../components/wizard/MultiSelectTags';
import { WizardData } from '../../../types/wizard';
import { ShieldCheckIcon, GlobeAltIcon, DocumentTextIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

interface WizardContextType {
  wizardData: WizardData;
  updateWizardData: (updates: Partial<WizardData>) => void;
}

const COMPLIANCE_REGIONS = [
  { id: 'us', label: 'United States', flag: '🇺🇸', description: 'HIPAA, SOC 2, CCPA compliance frameworks' },
  { id: 'eu', label: 'European Union', flag: '🇪🇺', description: 'GDPR, ISO 27001, ePrivacy compliance frameworks' },
  { id: 'other', label: 'Other', flag: '🌍', description: 'Custom compliance requirements and frameworks' }
];

const COMPLIANCE_FRAMEWORKS = {
  us: [
    { id: 'hipaa', label: 'HIPAA', description: 'Health Insurance Portability and Accountability Act' },
    { id: 'soc2', label: 'SOC 2', description: 'Service Organization Control 2 Type II' },
    { id: 'ccpa', label: 'CCPA', description: 'California Consumer Privacy Act' },
    { id: 'ferpa', label: 'FERPA', description: 'Family Educational Rights and Privacy Act' }
  ],
  eu: [
    { id: 'gdpr', label: 'GDPR', description: 'General Data Protection Regulation' },
    { id: 'iso27001', label: 'ISO 27001', description: 'Information Security Management System' },
    { id: 'eprivacy', label: 'ePrivacy', description: 'Electronic Privacy Directive' },
    { id: 'pci-dss', label: 'PCI DSS', description: 'Payment Card Industry Data Security Standard' }
  ],
  other: [
    { id: 'iso27001', label: 'ISO 27001', description: 'Information Security Management System' },
    { id: 'pci-dss', label: 'PCI DSS', description: 'Payment Card Industry Data Security Standard' },
    { id: 'custom', label: 'Custom Framework', description: 'Organization-specific compliance requirements' }
  ]
};

export function Step5ComplianceGovernance() {
  const { wizardData, updateWizardData } = useOutletContext<WizardContextType>();

  const handleRegionToggle = (regionId: string) => {
    const currentRegions = wizardData.complianceRegions || [];
    const isSelected = currentRegions.includes(regionId);
    
    let newRegions: string[];
    if (isSelected) {
      // Remove region
      newRegions = currentRegions.filter(id => id !== regionId);
    } else {
      // Add region
      newRegions = [...currentRegions, regionId];
    }
    
    updateWizardData({ 
      complianceRegions: newRegions,
      complianceFrameworks: [] // Reset frameworks when regions change
    });
  };

  const handleFrameworksChange = (selectedIds: string[]) => {
    updateWizardData({ complianceFrameworks: selectedIds });
  };

  const handleConcernsChange = (concerns: string) => {
    updateWizardData({ complianceConcerns: concerns });
  };

  const availableFrameworks = useMemo(() => {
    if (wizardData.complianceRegions.length === 0) return [];
    
    // Combine frameworks from all selected regions
    const allFrameworks: Array<{id: string, label: string, description: string}> = [];
    const seenIds = new Set<string>();
    
    wizardData.complianceRegions.forEach(regionId => {
      const regionFrameworks = COMPLIANCE_FRAMEWORKS[regionId as keyof typeof COMPLIANCE_FRAMEWORKS] || [];
      regionFrameworks.forEach(framework => {
        if (!seenIds.has(framework.id)) {
          allFrameworks.push(framework);
          seenIds.add(framework.id);
        }
      });
    });
    
    return allFrameworks;
  }, [wizardData.complianceRegions]);

  const selectedRegions = COMPLIANCE_REGIONS.filter(r => wizardData.complianceRegions.includes(r.id));

  return (
    <div className="space-y-8">
      {/* Step Info */}
      <div className="text-center">
        <h3 className="text-xl font-semibold text-white mb-2">Compliance & Data Governance</h3>
        <p className="text-white/70 text-sm max-w-2xl mx-auto">
          Select all regions where your users are located to see relevant compliance frameworks. 
          Describe any specific compliance concerns or threats you're concerned with.
        </p>
      </div>

      {/* Region Selection */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-3">
          <GlobeAltIcon className="w-5 h-5 text-white" />
          <h4 className="text-lg font-semibold text-white">User Regions (Select All That Apply)</h4>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COMPLIANCE_REGIONS.map((region) => (
            <button
              key={region.id}
              onClick={() => handleRegionToggle(region.id)}
              className={`p-6 rounded-lg border-2 text-left transition-all duration-200 backdrop-blur-sm ${
                wizardData.complianceRegions.includes(region.id)
                  ? 'border-blue-400 bg-blue-500/20 shadow-lg'
                  : 'border-white/20 bg-white/5 hover:border-white/30 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">{region.flag}</span>
                <div className="font-semibold text-white text-lg">
                  {region.label}
                </div>
              </div>
              <div className="text-white/60 text-sm">
                {region.description}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Compliance Frameworks */}
      {availableFrameworks.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheckIcon className="w-5 h-5 text-white" />
            <h4 className="text-lg font-semibold text-white">Relevant Compliance Frameworks</h4>
          </div>
          
          <div className="bg-white/5 rounded-lg p-4 border border-white/10 backdrop-blur-sm">
            <p className="text-white/70 text-sm mb-4">
              Select the compliance frameworks that apply to your project across {selectedRegions.length > 0 ? selectedRegions.map(r => r.label).join(', ') : 'your selected regions'}:
            </p>
            
            <MultiSelectTags
              label=""
              options={availableFrameworks}
              selectedIds={wizardData.complianceFrameworks}
              onChange={handleFrameworksChange}
            />
          </div>
        </div>
      )}

      {/* Compliance Concerns */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-3">
          <DocumentTextIcon className="w-5 h-5 text-white" />
          <h4 className="text-lg font-semibold text-white">Compliance Concerns & Threats</h4>
        </div>
        
        <div className="bg-white/5 rounded-lg p-4 border border-white/10 backdrop-blur-sm">
          <p className="text-white/70 text-sm mb-4">
            Describe any specific compliance concerns, regulatory requirements, or security threats 
            that you're concerned with for this project:
          </p>
          
          <textarea
            value={wizardData.complianceConcerns}
            onChange={(e) => handleConcernsChange(e.target.value)}
            placeholder="e.g., GDPR compliance for EU users, data retention policies, HIPAA requirements for health data, security threats from external APIs, data breach prevention measures..."
            rows={6}
            className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200 resize-none"
          />
          
          <div className="flex justify-between items-center mt-2">
            <p className="text-white/50 text-xs">
              Describe scenarios, threats, or compliance requirements you're concerned with
            </p>
            <span className="text-white/50 text-xs">
              {wizardData.complianceConcerns.length}/1000 characters
            </span>
          </div>
        </div>
      </div>

      {/* Configuration Summary */}
      <div className="bg-white/5 rounded-lg p-4 border border-white/10 backdrop-blur-sm">
        <h4 className="text-sm font-medium text-white mb-3">Compliance Summary</h4>
        <div className="space-y-2 text-sm text-white/70">
          <div className="flex justify-between">
            <span>Regions:</span>
            <span className="text-white">
              {selectedRegions.length > 0 ? selectedRegions.map(r => `${r.flag} ${r.label}`).join(', ') : 'Not selected'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Frameworks:</span>
            <span className="text-white">
              {wizardData.complianceFrameworks.length > 0 ? `${wizardData.complianceFrameworks.length} selected` : 'None'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>Concerns:</span>
            <span className="text-white">
              {wizardData.complianceConcerns.length > 0 ? `${wizardData.complianceConcerns.length} characters` : 'None'}
            </span>
          </div>
        </div>
      </div>

      {/* Best Practices */}
      <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
        <div className="flex items-center space-x-2 mb-3">
          <span className="w-4 h-4 text-green-400">✓</span>
          <h5 className="text-green-400 text-sm font-medium">Compliance Best Practices</h5>
        </div>
        <div className="text-green-300/80 text-xs space-y-1 leading-relaxed">
          <p>• Select all regions where your users are located for comprehensive compliance coverage</p>
          <p>• Choose relevant compliance frameworks based on your industry and data types</p>
          <p>• Be specific about compliance concerns to help our team implement proper safeguards</p>
          <p>• Consider data residency, retention, and privacy requirements across all regions</p>
        </div>
      </div>
    </div>
  );
}
