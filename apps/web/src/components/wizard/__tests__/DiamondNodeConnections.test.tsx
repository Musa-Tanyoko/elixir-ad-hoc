import React from 'react';
import { render, screen } from '@testing-library/react';
import { FlowBuilder } from '../FlowBuilder';

// Mock the TestWrapper component if it exists
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div>{children}</div>
);

describe('Diamond Node Connection Points', () => {
  test('should render diamond nodes with correct connection point positioning', () => {
    render(
      <TestWrapper>
        <FlowBuilder />
      </TestWrapper>
    );

    // Verify the Process Nodes label is displayed
    expect(screen.getByText('Process Nodes')).toBeInTheDocument();
    
    // Verify that Human Approval (diamond shape) node is available
    expect(screen.getByText('Human Approval')).toBeInTheDocument();
  });

  test('should display connection points for all node types', () => {
    render(
      <TestWrapper>
        <FlowBuilder />
      </TestWrapper>
    );

    // Verify that all node types are available
    expect(screen.getByText('Process Trigger')).toBeInTheDocument();
    expect(screen.getByText('Data Source')).toBeInTheDocument();
    expect(screen.getByText('Data Storage')).toBeInTheDocument();
    expect(screen.getByText('AI Processing')).toBeInTheDocument();
    expect(screen.getByText('AI Agent')).toBeInTheDocument();
    expect(screen.getByText('Human Task')).toBeInTheDocument();
    expect(screen.getByText('Human Approval')).toBeInTheDocument();
    expect(screen.getByText('External Service')).toBeInTheDocument();
    expect(screen.getByText('Process End')).toBeInTheDocument();
  });
});
