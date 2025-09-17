import type { Meta, StoryObj } from '@storybook/react';
import { MultiSelectTags } from './MultiSelectTags';

const meta: Meta<typeof MultiSelectTags> = {
  title: 'Wizard/MultiSelectTags',
  component: MultiSelectTags,
  parameters: {
    layout: 'centered',
    backgrounds: {
      default: 'dark',
      values: [
        {
          name: 'dark',
          value: '#11072a',
        },
      ],
    },
  },
  tags: ['autodocs'],
  argTypes: {
    onChange: { action: 'selection changed' },
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

const successMetrics = [
  { id: 'revenue-growth', label: 'Revenue Growth', description: 'Increase in monthly recurring revenue' },
  { id: 'user-engagement', label: 'User Engagement', description: 'Daily active users and session duration' },
  { id: 'conversion-rate', label: 'Conversion Rate', description: 'Percentage of visitors who become customers' },
  { id: 'customer-satisfaction', label: 'Customer Satisfaction', description: 'Net Promoter Score and feedback ratings' },
  { id: 'time-to-market', label: 'Time to Market', description: 'Speed of feature delivery and deployment' },
  { id: 'cost-reduction', label: 'Cost Reduction', description: 'Decrease in operational and development costs' },
];

export const Default: Story = {
  args: {
    label: 'Success Metrics',
    options: successMetrics,
    selectedIds: [],
  },
};

export const WithSelections: Story = {
  args: {
    label: 'Success Metrics',
    options: successMetrics,
    selectedIds: ['revenue-growth', 'user-engagement'],
  },
};

export const AllSelected: Story = {
  args: {
    label: 'Success Metrics',
    options: successMetrics,
    selectedIds: successMetrics.map(metric => metric.id),
  },
};

const dataAccessPermissions = [
  { id: 'projects', label: 'Projects', description: 'Access to project data and configurations' },
  { id: 'user-stories', label: 'User Stories', description: 'Read and analyze user stories and requirements' },
  { id: 'project-assets', label: 'Project Assets', description: 'Access to uploaded files, images, and documents' },
  { id: 'users', label: 'Users', description: 'Access to user profiles and account information' },
  { id: 'analytics', label: 'Analytics', description: 'Access to usage analytics and performance metrics' },
  { id: 'settings', label: 'Settings', description: 'Read project and system configuration settings' },
];

export const DataAccessPermissions: Story = {
  args: {
    label: 'Data Access Permissions',
    options: dataAccessPermissions,
    selectedIds: ['projects', 'analytics'],
  },
};
