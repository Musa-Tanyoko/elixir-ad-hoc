// @ts-ignore - Storybook types not available in build
import type { Meta, StoryObj } from '@storybook/react';
import { DeliverableCard } from './DeliverableCard';
import type { Deliverable } from '../types/deliverable';

const meta: Meta<typeof DeliverableCard> = {
    title: 'Components/DeliverableCard',
    component: DeliverableCard,
    tags: ['autodocs'],
};

export default meta;
type Story = StoryObj<typeof DeliverableCard>;

const mockDeliverable: Deliverable = {
    id: '1',
    title: 'Implement User Authentication',
    description: 'Set up user authentication flow with email and password',
    status: 'pending',
    version: 1,
    dueDate: new Date('2024-04-30'),
    createdAt: new Date('2024-03-15'),
    updatedAt: new Date('2024-03-15'),
    demoLink: {
        url: 'https://example.com/demo',
        description: 'Authentication Demo'
    }
};

export const Pending: Story = {
    args: {
        deliverable: mockDeliverable,
        onApprove: (id: string) => console.log('Approved:', id),
        onRequestChanges: (id: string, feedback: string) => console.log('Changes requested:', id, feedback),
        onRevert: (id: string) => console.log('Reverted:', id),
    },
};

export const Approved: Story = {
    args: {
        deliverable: {
            ...mockDeliverable,
            status: 'approved',
        },
        onApprove: (id: string) => console.log('Approved:', id),
        onRequestChanges: (id: string, feedback: string) => console.log('Changes requested:', id, feedback),
        onRevert: (id: string) => console.log('Reverted:', id),
    },
};

export const ChangesRequested: Story = {
    args: {
        deliverable: {
            ...mockDeliverable,
            status: 'changes_requested',
            feedback: [{
                id: '1',
                content: 'Please add more validation to the form',
                createdAt: new Date('2024-03-16'),
                updatedAt: new Date('2024-03-16')
            }]
        },
        onApprove: (id: string) => console.log('Approved:', id),
        onRequestChanges: (id: string, feedback: string) => console.log('Changes requested:', id, feedback),
        onRevert: (id: string) => console.log('Reverted:', id),
    },
}; 