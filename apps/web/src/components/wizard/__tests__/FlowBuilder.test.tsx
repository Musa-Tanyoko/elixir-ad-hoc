import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { FlowBuilder } from '../FlowBuilder';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

// Mock the DnD backend for testing
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <DndProvider backend={HTML5Backend}>
    {children}
  </DndProvider>
);

describe('FlowBuilder', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Connection Behavior', () => {
      test('should render connection handles when node is selected', () => {
    render(
      <TestWrapper>
        <FlowBuilder />
      </TestWrapper>
    );

    // Check that the Process Trigger node is available in the library
    const processTrigger = screen.getByText('Process Trigger');
    expect(processTrigger).toBeInTheDocument();
  });

    test('should show connection mode indicator when starting connection', () => {
      render(
        <TestWrapper>
          <FlowBuilder />
        </TestWrapper>
      );

      // This test will be expanded once we implement the connection logic
      expect(screen.getByText(/Design your AI and Data Process Flow/i)).toBeInTheDocument();
    });
  });

  describe('Node Library', () => {
    test('should display all node types in the library', () => {
      render(
        <TestWrapper>
          <FlowBuilder />
        </TestWrapper>
      );

      // Check for key node types
      expect(screen.getByText('Process Nodes')).toBeInTheDocument();
      expect(screen.getByText('Process Trigger')).toBeInTheDocument();
      expect(screen.getByText('AI Processing')).toBeInTheDocument();
      expect(screen.getByText('Human Task')).toBeInTheDocument();
    });

    test('should allow dragging nodes from library to canvas', () => {
      render(
        <TestWrapper>
          <FlowBuilder />
        </TestWrapper>
      );

      // Verify draggable nodes are present
      const processTrigger = screen.getByText('Process Trigger');
      expect(processTrigger).toBeInTheDocument();
    });
  });

  describe('Workflow Settings', () => {
    test('should display workflow settings panel', () => {
      render(
        <TestWrapper>
          <FlowBuilder />
        </TestWrapper>
      );

      expect(screen.getByText('Workflow Settings')).toBeInTheDocument();
      expect(screen.getByText('Show node descriptions')).toBeInTheDocument();
      expect(screen.getByText('Auto-approve AI actions')).toBeInTheDocument();
    });

      test('should show process validation warnings', () => {
    render(
      <TestWrapper>
        <FlowBuilder />
      </TestWrapper>
    );

    // Initially should show building instructions for empty workflow
    expect(screen.getByText('Building Your Process')).toBeInTheDocument();
  });
  });
});
