import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { WizardData } from '../types/wizard';
import { trpc } from '../lib/trpc';
import { useProjectContext } from '../context/ProjectContext';

export interface SubmissionResult {
  success: boolean;
  projectId?: string;
  error?: string;
  userStoryCount?: number;
}

export const useWizardSubmission = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSubmissionResult, setLastSubmissionResult] = useState<SubmissionResult | null>(null);
  const navigate = useNavigate();
  const { addWizardProject } = useProjectContext();
  
  // Use tRPC mutation hook
  // @ts-ignore
  const createProjectMutation = trpc.project.create.useMutation();

  const submitWizard = async (wizardData: WizardData): Promise<SubmissionResult> => {
    setIsSubmitting(true);
    setLastSubmissionResult(null);

    try {
      // Validate wizard data before submission
      if (!wizardData.projectName?.trim()) {
        throw new Error('Project name is required');
      }

      if (!wizardData.projectDescription?.trim()) {
        throw new Error('Project description is required');
      }

      if (wizardData.userStories.length === 0) {
        throw new Error('At least one user story is required');
      }

      // Call tRPC mutation to create project
      const result = await createProjectMutation.mutateAsync({
        ...wizardData,
        selectedAIFeatures: Array.isArray(wizardData.selectedAIFeatures) 
          ? wizardData.selectedAIFeatures.join(', ')
          : wizardData.selectedAIFeatures || ''
      });

      // Add the new project to the ProjectContext
      addWizardProject({
        name: wizardData.projectName,
        description: wizardData.projectDescription,
        status: 'Submitted',
        statusColor: 'bg-blue-500',
        image: '🚀',
        deliverables: [],
        owner: {
          name: 'Current User', // This could be enhanced with actual user data
          role: 'Project Owner'
        },
        development: {
          startDate: new Date().toISOString().split('T')[0],
          endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 90 days from now
          progress: 0,
          stack: ['Wizard Generated']
        },
        timelines: [
          {
            date: new Date().toISOString().split('T')[0],
            event: 'Project Submitted',
            status: 'completed'
          }
        ]
      });

      const submissionResult: SubmissionResult = {
        success: true,
        projectId: result.projectId,
        userStoryCount: result.userStoryCount,
      };

      setLastSubmissionResult(submissionResult);
      setIsSubmitting(false);

      // Redirect to dashboard on success
      navigate('/dashboard');

      return submissionResult;

    } catch (error) {
      let errorMessage = 'An unexpected error occurred';
      
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      const submissionResult: SubmissionResult = {
        success: false,
        error: errorMessage,
      };

      setLastSubmissionResult(submissionResult);
      setIsSubmitting(false);
      
      return submissionResult;
    }
  };

  return {
    submitWizard,
    isSubmitting,
    lastSubmissionResult,
  };
};
