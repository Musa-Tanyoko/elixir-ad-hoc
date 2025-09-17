import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Step7UserStories } from './Step7UserStories';
import { WizardData, UserStory } from '../../../types/wizard';
import React from 'react';

// Mock the WizardContext
const mockUpdateWizardData = vi.fn();
const mockWizardData: WizardData = {
  projectName: 'Test Project',
  projectDescription: 'Test Description',
  logo: undefined,
  siteExamples: [],
  clientName: '',
  clientId: '',
  priority: 'medium',
  requirements: [],
  deliverables: [],
  estimatedStart: new Date(),
  estimatedEnd: new Date(),
  successMetrics: [],
  selectedTemplates: [],
  selectedAIFeatures: [],
  dataAccess: [],
  externalServices: [],
  rateLimit: '100 actions/hour',
  complianceRegions: [],
  complianceFrameworks: [],
  complianceConcerns: '',
  workflowData: null,
  userStories: [],
  currentStep: 7,
  completedSteps: [],
  lastUpdated: new Date(),
  version: 4
};

// Mock useOutletContext
vi.mock('../WizardContext', () => ({
  useOutletContext: () => ({
    wizardData: mockWizardData,
    updateWizardData: mockUpdateWizardData
  })
}));

describe('Step7UserStories', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockWizardData.userStories = [];
  });

  it('should render the component with all sections', () => {
    render(<Step7UserStories />);

    expect(screen.getByText('User Stories')).toBeInTheDocument();
    expect(screen.getByText('Story Templates')).toBeInTheDocument();
    expect(screen.getByText('Add User Story')).toBeInTheDocument();
    expect(screen.getByText('No User Stories Yet')).toBeInTheDocument();
  });

  it('should display story templates', () => {
    render(<Step7UserStories />);

    const templates = [
      'As a [user type], I want to [perform an action], so that I can [achieve a goal].',
      'As a new user, I want to easily sign up for an account, so that I can start using the platform immediately.',
      'As a project manager, I want to track project progress, so that I can ensure deadlines are met.'
    ];

    templates.forEach(template => {
      expect(screen.getByText(template)).toBeInTheDocument();
    });
  });

  it('should allow selecting a template', () => {
    render(<Step7UserStories />);

    const templateButton = screen.getByText('As a new user, I want to easily sign up for an account, so that I can start using the platform immediately.');
    fireEvent.click(templateButton);

    const textarea = screen.getByPlaceholderText('As a [user type], I want to [perform an action], so that I can [achieve a goal].');
    expect(textarea).toHaveValue('As a new user, I want to easily sign up for an account, so that I can start using the platform immediately.');
  });

  it('should allow typing in the textarea', () => {
    render(<Step7UserStories />);

    const textarea = screen.getByPlaceholderText('As a [user type], I want to [perform an action], so that I can [achieve a goal].');
    fireEvent.change(textarea, { target: { value: 'As a user, I want to test the system' } });

    expect(textarea).toHaveValue('As a user, I want to test the system');
  });

  it('should disable Add Story button when textarea is empty', () => {
    render(<Step7UserStories />);

    const addButton = screen.getByText('Add Story');
    expect(addButton).toBeDisabled();
  });

  it('should enable Add Story button when textarea has content', () => {
    render(<Step7UserStories />);

    const textarea = screen.getByPlaceholderText('As a [user type], I want to [perform an action], so that I can [achieve a goal].');
    fireEvent.change(textarea, { target: { value: 'As a user, I want to test the system' } });

    const addButton = screen.getByText('Add Story');
    expect(addButton).toBeEnabled();
  });

  it('should add a user story when Add Story button is clicked', () => {
    render(<Step7UserStories />);

    const textarea = screen.getByPlaceholderText('As a [user type], I want to [perform an action], so that I can [achieve a goal].');
    fireEvent.change(textarea, { target: { value: 'As a user, I want to test the system' } });

    const addButton = screen.getByText('Add Story');
    fireEvent.click(addButton);

    expect(mockUpdateWizardData).toHaveBeenCalledWith({
      userStories: expect.arrayContaining([
        expect.objectContaining({
          content: 'As a user, I want to test the system',
          id: expect.any(String),
          createdAt: expect.any(Date)
        })
      ])
    });
  });

  it('should clear textarea after adding a story', () => {
    render(<Step7UserStories />);

    const textarea = screen.getByPlaceholderText('As a [user type], I want to [perform an action], so that I can [achieve a goal].');
    fireEvent.change(textarea, { target: { value: 'As a user, I want to test the system' } });

    const addButton = screen.getByText('Add Story');
    fireEvent.click(addButton);

    expect(textarea).toHaveValue('');
  });

  it('should not add empty or whitespace-only stories', () => {
    render(<Step7UserStories />);

    const textarea = screen.getByPlaceholderText('As a [user type], I want to [perform an action], so that I can [achieve a goal].');
    
    // Test empty string
    fireEvent.change(textarea, { target: { value: '' } });
    const addButton = screen.getByText('Add Story');
    fireEvent.click(addButton);
    expect(mockUpdateWizardData).not.toHaveBeenCalled();

    // Test whitespace only
    fireEvent.change(textarea, { target: { value: '   ' } });
    fireEvent.click(addButton);
    expect(mockUpdateWizardData).not.toHaveBeenCalled();
  });

  it('should add story with Ctrl+Enter keyboard shortcut', () => {
    render(<Step7UserStories />);

    const textarea = screen.getByPlaceholderText('As a [user type], I want to [perform an action], so that I can [achieve a goal].');
    fireEvent.change(textarea, { target: { value: 'As a user, I want to test the system' } });
    fireEvent.keyDown(textarea, { key: 'Enter', ctrlKey: true });

    expect(mockUpdateWizardData).toHaveBeenCalledWith({
      userStories: expect.arrayContaining([
        expect.objectContaining({
          content: 'As a user, I want to test the system'
        })
      ])
    });
  });

  it('should add story with Cmd+Enter keyboard shortcut on Mac', () => {
    render(<Step7UserStories />);

    const textarea = screen.getByPlaceholderText('As a [user type], I want to [perform an action], so that I can [achieve a goal].');
    fireEvent.change(textarea, { target: { value: 'As a user, I want to test the system' } });
    fireEvent.keyDown(textarea, { key: 'Enter', metaKey: true });

    expect(mockUpdateWizardData).toHaveBeenCalledWith({
      userStories: expect.arrayContaining([
        expect.objectContaining({
          content: 'As a user, I want to test the system'
        })
      ])
    });
  });

  it('should display existing user stories', () => {
    const existingStories: UserStory[] = [
      {
        id: 'story-1',
        content: 'As a user, I want to test the system',
        createdAt: new Date('2024-01-01T10:00:00Z')
      },
      {
        id: 'story-2',
        content: 'As an admin, I want to manage users',
        createdAt: new Date('2024-01-01T11:00:00Z')
      }
    ];

    mockWizardData.userStories = existingStories;
    render(<Step7UserStories />);

    expect(screen.getByText('Your User Stories (2)')).toBeInTheDocument();
    expect(screen.getByText('As a user, I want to test the system')).toBeInTheDocument();
    expect(screen.getByText('As an admin, I want to manage users')).toBeInTheDocument();
  });

  it('should allow removing user stories', () => {
    const existingStories: UserStory[] = [
      {
        id: 'story-1',
        content: 'As a user, I want to test the system',
        createdAt: new Date('2024-01-01T10:00:00Z')
      }
    ];

    mockWizardData.userStories = existingStories;
    render(<Step7UserStories />);

    const removeButton = screen.getByText('Remove');
    fireEvent.click(removeButton);

    expect(mockUpdateWizardData).toHaveBeenCalledWith({
      userStories: []
    });
  });

  it('should show empty state when no stories exist', () => {
    render(<Step7UserStories />);

    expect(screen.getByText('No User Stories Yet')).toBeInTheDocument();
    expect(screen.getByText('Start by adding user stories to define what your users need from your project. Use the templates above or write your own.')).toBeInTheDocument();
  });

  it('should hide empty state when stories exist', () => {
    const existingStories: UserStory[] = [
      {
        id: 'story-1',
        content: 'As a user, I want to test the system',
        createdAt: new Date('2024-01-01T10:00:00Z')
      }
    ];

    mockWizardData.userStories = existingStories;
    render(<Step7UserStories />);

    expect(screen.queryByText('No User Stories Yet')).not.toBeInTheDocument();
  });

  it('should display story guidelines', () => {
    render(<Step7UserStories />);

    expect(screen.getByText('Writing Good User Stories')).toBeInTheDocument();
    expect(screen.getByText(/User-focused:/)).toBeInTheDocument();
    expect(screen.getByText(/Action-oriented:/)).toBeInTheDocument();
    expect(screen.getByText(/Value-driven:/)).toBeInTheDocument();
    expect(screen.getByText(/Specific:/)).toBeInTheDocument();
  });

  describe('edge cases and error handling', () => {
    it('should handle very long user story content', () => {
      const longContent = 'As a user, I want to test the system with a very long user story that contains many details about what the user wants to accomplish and why they want to accomplish it, including all the specific requirements and acceptance criteria that would make this user story complete and comprehensive for the development team to understand and implement correctly.';

      render(<Step7UserStories />);

      const textarea = screen.getByPlaceholderText('As a [user type], I want to [perform an action], so that I can [achieve a goal].');
      fireEvent.change(textarea, { target: { value: longContent } });

      const addButton = screen.getByText('Add Story');
      fireEvent.click(addButton);

      expect(mockUpdateWizardData).toHaveBeenCalledWith({
        userStories: expect.arrayContaining([
          expect.objectContaining({
            content: longContent
          })
        ])
      });
    });

    it('should handle special characters in user stories', () => {
      const specialContent = 'As a user, I want to test the system with special chars: !@#$%^&*()_+-=[]{}|;:,.<>?';

      render(<Step7UserStories />);

      const textarea = screen.getByPlaceholderText('As a [user type], I want to [perform an action], so that I can [achieve a goal].');
      fireEvent.change(textarea, { target: { value: specialContent } });

      const addButton = screen.getByText('Add Story');
      fireEvent.click(addButton);

      expect(mockUpdateWizardData).toHaveBeenCalledWith({
        userStories: expect.arrayContaining([
          expect.objectContaining({
            content: specialContent
          })
        ])
      });
    });

    it('should handle rapid template selection changes', () => {
      render(<Step7UserStories />);

      const template1 = screen.getByText('As a new user, I want to easily sign up for an account, so that I can start using the platform immediately.');
      const template2 = screen.getByText('As a project manager, I want to track project progress, so that I can ensure deadlines are met.');

      fireEvent.click(template1);
      fireEvent.click(template2);

      const textarea = screen.getByPlaceholderText('As a [user type], I want to [perform an action], so that I can [achieve a goal].');
      expect(textarea).toHaveValue('As a project manager, I want to track project progress, so that I can ensure deadlines are met.');
    });

    it('should handle multiple rapid story additions', () => {
      render(<Step7UserStories />);

      const textarea = screen.getByPlaceholderText('As a [user type], I want to [perform an action], so that I can [achieve a goal].');
      const addButton = screen.getByText('Add Story');

      // Add first story
      fireEvent.change(textarea, { target: { value: 'As a user, I want to test the system' } });
      fireEvent.click(addButton);

      // Add second story immediately
      fireEvent.change(textarea, { target: { value: 'As an admin, I want to manage users' } });
      fireEvent.click(addButton);

      expect(mockUpdateWizardData).toHaveBeenCalledTimes(2);
    });
  });
});
