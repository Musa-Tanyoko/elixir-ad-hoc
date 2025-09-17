import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { WizardLayout } from './WizardLayout';
import { Step1ProjectBasics } from './steps/Step1ProjectBasics';
import { Step2TemplateSelection } from './steps/Step2TemplateSelection';
import { Step3AIFeatureSelection } from './steps/Step3AIFeatureSelection';
import { Step4AIPolicyBuilder } from './steps/Step4AIPolicyBuilder';
import { Step5ComplianceGovernance } from './steps/Step5ComplianceGovernance';
import { Step6WorkflowBuilder } from './steps/Step6WorkflowBuilder';
import { Step7UserStories } from './steps/Step7UserStories';
import { Step8ReviewSubmit } from './steps/Step8ReviewSubmit';

export function WizardRouter() {
  return (
    <Routes>
      <Route path=":step" element={<WizardLayout />} />
      <Route index element={<Navigate to="/wizard/1" replace />} />
      {/* Fallback to step 1 for invalid step numbers */}
      <Route path="*" element={<Navigate to="/wizard/1" replace />} />
    </Routes>
  );
}
