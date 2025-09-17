import React, { useState, useRef } from 'react';
import { WizardData } from '../../types/wizard';
import { 
  exportWizardData, 
  exportWizardSummary, 
  importWizardData 
} from '../../utils/wizardExport';
import { 
  ArrowDownTrayIcon, 
  ArrowUpTrayIcon, 
  DocumentTextIcon, 
  CogIcon, 
  XMarkIcon, 
  ExclamationCircleIcon, 
  CheckCircleIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

interface DataManagementProps {
  isOpen: boolean;
  onClose: () => void;
  wizardData: WizardData;
  onImportData: (data: WizardData) => void;
  onClearData: () => void;
}

export function DataManagement({ 
  isOpen, 
  onClose, 
  wizardData, 
  onImportData, 
  onClearData 
}: DataManagementProps) {
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [importMessage, setImportMessage] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle keyboard navigation
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;
      
      if (event.key === 'Escape') {
        if (showClearConfirm) {
          setShowClearConfirm(false);
        } else {
          onClose();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, showClearConfirm, onClose]);

  const handleExportConfig = () => {
    try {
      exportWizardData(wizardData);
      setImportStatus('success');
      setImportMessage('Configuration exported successfully!');
      setTimeout(() => setImportStatus('idle'), 3000);
    } catch (error) {
      setImportStatus('error');
      setImportMessage('Failed to export configuration');
      setTimeout(() => setImportStatus('idle'), 3000);
    }
  };

  const handleExportSummary = () => {
    try {
      exportWizardSummary(wizardData);
      setImportStatus('success');
      setImportMessage('Summary exported successfully!');
      setTimeout(() => setImportStatus('idle'), 3000);
    } catch (error) {
      setImportStatus('error');
      setImportMessage('Failed to export summary');
      setTimeout(() => setImportStatus('idle'), 3000);
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const importedData = await importWizardData(file);
      onImportData(importedData);
      setImportStatus('success');
      setImportMessage('Configuration imported successfully!');
      setTimeout(() => setImportStatus('idle'), 3000);
    } catch (error) {
      setImportStatus('error');
      setImportMessage(error instanceof Error ? error.message : 'Failed to import configuration');
      setTimeout(() => setImportStatus('idle'), 5000);
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClearData = () => {
    onClearData();
    setShowClearConfirm(false);
    setImportStatus('success');
    setImportMessage('All wizard data cleared successfully!');
    setTimeout(() => setImportStatus('idle'), 3000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 max-w-md w-full shadow-2xl">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <CogIcon className="w-5 h-5 text-blue-400" />
            <h3 className="text-xl font-semibold text-white">Data Management</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/10 rounded-lg transition-colors duration-200"
          >
            <XMarkIcon className="w-5 h-5 text-white/70" />
          </button>
        </div>

        {/* Status Message */}
        {importStatus !== 'idle' && (
          <div className={`mb-4 p-3 rounded-lg border ${
            importStatus === 'success' 
              ? 'bg-green-500/10 border-green-400/20 text-green-400' 
              : 'bg-red-500/10 border-red-400/20 text-red-400'
          }`}>
            <div className="flex items-center gap-2 text-sm">
              {importStatus === 'success' ? (
                <CheckCircleIcon className="w-4 h-4" />
              ) : (
                <ExclamationCircleIcon className="w-4 h-4" />
              )}
              {importMessage}
            </div>
          </div>
        )}

        {/* Export Section */}
        <div className="mb-6">
          <h4 className="text-white font-medium mb-3">Export Data</h4>
          <div className="space-y-2">
            <button
              onClick={handleExportConfig}
              className="w-full flex items-center gap-3 p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all duration-200"
            >
              <ArrowDownTrayIcon className="w-4 h-4 text-blue-400" />
              <div className="text-left">
                <div className="text-white text-sm font-medium">Export Configuration</div>
                <div className="text-white/60 text-xs">Save your wizard settings as JSON</div>
              </div>
            </button>
            
            <button
              onClick={handleExportSummary}
              className="w-full flex items-center gap-3 p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all duration-200"
            >
              <DocumentTextIcon className="w-4 h-4 text-green-400" />
              <div className="text-left">
                <div className="text-white text-sm font-medium">Export Summary</div>
                <div className="text-white/60 text-xs">Generate readable project summary</div>
              </div>
            </button>
          </div>
        </div>

        {/* Import Section */}
        <div className="mb-6">
          <h4 className="text-white font-medium mb-3">Import Data</h4>
          <button
            onClick={handleImportClick}
            className="w-full flex items-center gap-3 p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-all duration-200"
          >
            <ArrowUpTrayIcon className="w-4 h-4 text-purple-400" />
            <div className="text-left">
              <div className="text-white text-sm font-medium">Import Configuration</div>
              <div className="text-white/60 text-xs">Load wizard settings from JSON file</div>
            </div>
          </button>
          
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>

        {/* Clear Data Section */}
        <div className="mb-6">
          <h4 className="text-white font-medium mb-3">Reset Wizard</h4>
          {!showClearConfirm ? (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="w-full flex items-center gap-3 p-3 bg-red-500/10 hover:bg-red-500/20 border border-red-400/20 rounded-lg transition-all duration-200"
            >
              <TrashIcon className="w-4 h-4 text-red-400" />
              <div className="text-left">
                <div className="text-red-400 text-sm font-medium">Clear All Data</div>
                <div className="text-red-400/70 text-xs">Reset wizard to initial state</div>
              </div>
            </button>
          ) : (
            <div className="bg-red-500/10 border border-red-400/20 rounded-lg p-3">
              <div className="text-red-400 text-sm font-medium mb-2">Are you sure?</div>
              <div className="text-red-400/70 text-xs mb-3">
                This will permanently delete all your wizard data. This action cannot be undone.
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleClearData}
                  className="flex-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded transition-colors duration-200"
                >
                  Yes, Clear All
                </button>
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 px-3 py-2 border border-white/20 text-white/80 hover:text-white hover:bg-white/10 text-sm font-medium rounded transition-all duration-200"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="bg-blue-500/10 border border-blue-400/20 rounded-lg p-3">
          <div className="text-blue-400 text-xs">
            <strong>Tip:</strong> Export your configuration before making major changes or switching devices. 
            Imported configurations will override your current wizard data.
          </div>
        </div>
      </div>
    </div>
  );
}
