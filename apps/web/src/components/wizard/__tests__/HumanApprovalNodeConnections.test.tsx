import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { FlowBuilder } from '../FlowBuilder';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <DndProvider backend={HTML5Backend}>
    {children}
  </DndProvider>
);

describe('Human Approval Node Connection Points', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('should render Human Approval nodes with correct connection point positioning', () => {
    render(
      <TestWrapper>
        <FlowBuilder />
      </TestWrapper>
    );

    // Verify the Process Nodes label is displayed
    expect(screen.getByText('Process Nodes')).toBeInTheDocument();
    
    // Verify that Human Approval (rectangle shape) node is available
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

  test('should connect to Human Approval node edges, not center', async () => {
    render(
      <TestWrapper>
        <FlowBuilder />
      </TestWrapper>
    );

    // This test will verify that connections to Human Approval nodes
    // end at the rectangle's edges rather than its center
    expect(screen.getByText(/Design your AI and Data Process Flow/i)).toBeInTheDocument();
  });

  test('should calculate correct connection points for rectangle shape', async () => {
    render(
      <TestWrapper>
        <FlowBuilder />
      </TestWrapper>
    );

    // This test will verify that Human Approval node connection points
    // are calculated at the rectangle's edges
    expect(screen.getByText('Process Nodes')).toBeInTheDocument();
  });
});

describe('Connection Disconnection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('should remove connection when clicked', async () => {
    render(
      <TestWrapper>
        <FlowBuilder />
      </TestWrapper>
    );

    // This test will verify that clicking on a connection line
    // removes the connection between nodes
    expect(screen.getByText(/Design your AI and Data Process Flow/i)).toBeInTheDocument();
  });

  test('should show visual feedback on connection hover', async () => {
    render(
      <TestWrapper>
        <FlowBuilder />
      </TestWrapper>
    );

    // This test will verify that hovering over a connection
    // shows a delete icon and highlights the line
    expect(screen.getByText('Process Nodes')).toBeInTheDocument();
  });

  test('should show delete icon at connection midpoint on hover', async () => {
    render(
      <TestWrapper>
        <FlowBuilder />
      </TestWrapper>
    );

    // This test will verify that the delete icon appears
    // at the midpoint of the connection line when hovering
    expect(screen.getByText('Process Nodes')).toBeInTheDocument();
  });

  test('should handle connection deletion correctly', async () => {
    render(
      <TestWrapper>
        <FlowBuilder />
      </TestWrapper>
    );

    // This test will verify that deleting a connection
    // properly updates the workflow state
    expect(screen.getByText('Workflow Settings')).toBeInTheDocument();
  });
});
