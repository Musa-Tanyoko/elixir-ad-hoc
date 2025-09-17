import React, { useState, useEffect } from 'react';
import { useOutletContext } from '../WizardContext';
import { WizardData, UserStory } from '../../../types/wizard';
import { Alert, AlertDescription } from '../../../components/ui/alert';
// Icons removed as per design requirements - icons only for steps 2, 3, 4, 5

interface WizardContextType {
  wizardData: WizardData;
  updateWizardData: (updates: Partial<WizardData>) => void;
}

const STORY_TEMPLATES = [
  "As a [user type], I want to [perform an action], so that I can [achieve a goal].",
  "As a new user, I want to easily sign up for an account, so that I can start using the platform immediately.",
  "As a project manager, I want to track project progress, so that I can ensure deadlines are met.",
  "As a team member, I want to receive notifications about updates, so that I can stay informed about changes.",
  "As an admin, I want to manage user permissions, so that I can control access to sensitive information.",
  "As a customer, I want to view my order history, so that I can track my purchases and returns."
];

export function Step7UserStories() {
  const { wizardData, updateWizardData } = useOutletContext<WizardContextType>();
  const [currentStory, setCurrentStory] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  // User stories are optional, no validation required
  useEffect(() => {
    setValidationError(null);
  }, [wizardData.userStories]);

  const handleAddStory = () => {
    if (currentStory.trim()) {
      const newStory: UserStory = {
        id: `story-${Date.now()}`,
        content: currentStory.trim(),
        createdAt: new Date()
      };

      const updatedStories = [...wizardData.userStories, newStory];
      updateWizardData({ userStories: updatedStories });
      setCurrentStory('');
    }
  };

  const handleRemoveStory = (storyId: string) => {
    const updatedStories = wizardData.userStories.filter(story => story.id !== storyId);
    updateWizardData({ userStories: updatedStories });
  };

  const handleTemplateSelect = (template: string) => {
    setCurrentStory(template);
    setSelectedTemplate(template);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleAddStory();
    }
  };

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div className="space-y-8">
        {/* Step Info */}
        <div className="text-center">
          <h3 className="text-xl font-semibold text-white mb-2">User Stories</h3>
          <p className="text-white/70 text-sm max-w-2xl mx-auto">
            Define user stories to capture your project requirements from the user's perspective. 
            These help our development team understand what features to build and why. (Optional)
          </p>
        </div>

        {/* Validation Error Alert */}
        {validationError && (
          <Alert className="border-red-500/50 bg-red-500/10">
            <AlertDescription className="text-red-400">
              {validationError}
            </AlertDescription>
          </Alert>
        )}

        {/* Story Templates */}
        <div className="space-y-4">
          <div className="mb-4">
            <h4 className="text-lg font-semibold text-white">Story Templates</h4>
          </div>

          <div className="bg-yellow-500/10 border border-yellow-400/20 rounded-lg p-4">
            <p className="text-yellow-400 text-sm mb-3">
              💡 Click on any template below to use it as a starting point for your user story.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {STORY_TEMPLATES.map((template, index) => (
                <button
                  key={index}
                  onClick={() => handleTemplateSelect(template)}
                  className={`p-3 text-left text-sm rounded-lg border transition-all duration-200 ${
                    selectedTemplate === template
                      ? 'border-yellow-400 bg-yellow-500/20'
                      : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                  }`}
                >
                  <span className="text-white/80">{template}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Story Input */}
        <div className="space-y-4">
          <div className="mb-4">
            <h4 className="text-lg font-semibold text-white">Add User Story</h4>
          </div>

          <div className="space-y-3">
            <textarea
              value={currentStory}
              onChange={(e) => setCurrentStory(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="As a [user type], I want to [perform an action], so that I can [achieve a goal]."
              rows={6}
              minLength={20}
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent backdrop-blur-sm transition-all duration-200 resize-none"
            />
            
            <div className="flex justify-between items-center">
              <p className="text-white/50 text-xs">
                Tip: Press Cmd/Ctrl + Enter to add story quickly
              </p>
              
              <button
                onClick={handleAddStory}
                disabled={!currentStory.trim()}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  currentStory.trim()
                    ? 'bg-blue-500 hover:bg-blue-400 text-white shadow-lg hover:shadow-xl'
                    : 'bg-white/10 text-white/50 cursor-not-allowed'
                }`}
              >
                Add Story
              </button>
            </div>
          </div>
        </div>

        {/* User Stories List */}
        {wizardData.userStories.length > 0 && (
          <div className="space-y-4">
            <div className="mb-4">
              <h4 className="text-lg font-semibold text-white">
                Your User Stories ({wizardData.userStories.length})
              </h4>
            </div>

            <div className="space-y-3">
              {wizardData.userStories.map((story, index) => (
                <div
                  key={story.id}
                  className="bg-white/5 rounded-lg border border-white/10 backdrop-blur-sm p-4 group hover:bg-white/10 transition-all duration-200"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="px-2 py-1 bg-green-500/20 border border-green-400/30 rounded text-xs text-green-400 font-medium">
                          Story #{index + 1}
                        </span>
                        <div className="text-xs text-white/50">
                          {formatDate(story.createdAt)}
                        </div>
                      </div>
                      
                      <p className="text-white text-sm leading-relaxed">
                        {story.content}
                      </p>
                    </div>
                    
                    <button
                      onClick={() => handleRemoveStory(story.id)}
                      className="opacity-0 group-hover:opacity-100 px-2 py-1 hover:bg-red-500/20 rounded transition-all duration-200 text-xs text-red-400 hover:text-red-300 font-medium"
                      aria-label="Remove story"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {wizardData.userStories.length === 0 && (
          <div className="text-center py-8">
            <div className="mx-auto w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mb-4">
            </div>
            <h4 className="text-white font-medium mb-2">No User Stories Yet</h4>
            <p className="text-white/60 text-sm max-w-md mx-auto">
              Start by adding user stories to define what your users need from your project. 
              Use the templates above or write your own.
            </p>
          </div>
        )}

        {/* Story Guidelines */}
        <div className="bg-white/5 rounded-lg p-4 border border-white/10 backdrop-blur-sm">
          <h5 className="text-sm font-medium text-white mb-3">Writing Good User Stories</h5>
          <div className="space-y-2 text-sm text-white/70">
            <p className="flex items-start gap-2">
              <span className="text-blue-400 mt-1">•</span>
              <span><strong>User-focused:</strong> Start with "As a [user type]" to identify who benefits</span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-blue-400 mt-1">•</span>
              <span><strong>Action-oriented:</strong> Include "I want to [action]" to describe the desired functionality</span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-blue-400 mt-1">•</span>
              <span><strong>Value-driven:</strong> End with "so that I can [goal]" to explain the benefit</span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-blue-400 mt-1">•</span>
              <span><strong>Specific:</strong> Be clear and concise about what the user wants to accomplish</span>
            </p>
          </div>
        </div>
      </div>
  );
}
