import type { Meta, StoryObj } from '@storybook/react';
import { WizardStep } from './WizardStep';

const meta: Meta<typeof WizardStep> = {
  title: 'Wizard/WizardStep',
  component: WizardStep,
  parameters: {
    layout: 'fullscreen',
  },
  tags: ['autodocs'],
  argTypes: {
    onNext: { action: 'next clicked' },
    onBack: { action: 'back clicked' },
    canGoNext: { control: 'boolean' },
    canGoBack: { control: 'boolean' },
    currentStep: { control: { type: 'number', min: 1, max: 8 } },
    totalSteps: { control: { type: 'number', min: 1, max: 10 } },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'Project Basics',
    description: 'Define your project fundamentals and success criteria',
    canGoNext: true,
    canGoBack: false,
    currentStep: 1,
    totalSteps: 8,
    children: (
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-white mb-2">
            Project Name
          </label>
          <input
            type="text"
            placeholder="Enter your project name"
            className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-white mb-2">
            Project Description
          </label>
          <textarea
            placeholder="Describe your project goals and vision"
            rows={4}
            className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
          />
        </div>
      </div>
    ),
  },
};

export const MiddleStep: Story = {
  args: {
    ...Default.args,
    title: 'Template Selection',
    description: 'Choose your starting templates and features',
    canGoNext: true,
    canGoBack: true,
    currentStep: 3,
    totalSteps: 8,
    children: (
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          {['SaaS Dashboard', 'E-commerce Store', 'Blog & CMS', 'Social Platform'].map((template) => (
            <div
              key={template}
              className="p-4 rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
            >
              <h4 className="text-white font-medium">{template}</h4>
              <p className="text-white/60 text-sm mt-1">Template description</p>
            </div>
          ))}
        </div>
      </div>
    ),
  },
};

export const LastStep: Story = {
  args: {
    ...Default.args,
    title: 'Review & Submit',
    description: 'Review your project configuration and submit',
    canGoNext: true,
    canGoBack: true,
    currentStep: 8,
    totalSteps: 8,
    children: (
      <div className="space-y-6">
        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <h4 className="text-white font-medium mb-2">Project Summary</h4>
          <div className="space-y-2 text-sm text-white/70">
            <div>Project Name: My Awesome Project</div>
            <div>Templates: SaaS Dashboard, E-commerce Store</div>
            <div>AI Features: Chatbot, Analytics</div>
          </div>
        </div>
      </div>
    ),
  },
};

export const DisabledNavigation: Story = {
  args: {
    ...Default.args,
    title: 'Step with Disabled Navigation',
    description: 'This step has disabled navigation buttons',
    canGoNext: false,
    canGoBack: false,
    currentStep: 2,
    totalSteps: 8,
    children: (
      <div className="space-y-6">
        <div className="bg-yellow-500/10 border border-yellow-400/20 rounded-lg p-4">
          <p className="text-yellow-400 text-sm">
            This step requires additional information before you can proceed.
          </p>
        </div>
      </div>
    ),
  },
};
