import React, { useState, useRef, useCallback, useEffect } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { Database, FolderOpen, Cog, Play, Brain, User, CheckCircle, XCircle, Bot, AlertTriangle, Info } from 'lucide-react';

interface NodeType {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  shape: 'circle' | 'diamond' | 'rectangle';
  category: 'trigger' | 'data' | 'ai' | 'human' | 'control';
}

interface CanvasNode {
  id: string;
  type: string;
  x: number;
  y: number;
  text: string;
}

interface Connection {
  id: string;
  from: string;
  to: string;
  fromSide: 'top' | 'right' | 'bottom' | 'left';
  toSide: 'top' | 'right' | 'bottom' | 'left';
}

interface ConnectorPoint {
  nodeId: string;
  side: 'top' | 'right' | 'bottom' | 'left';
  x: number;
  y: number;
}

const NODE_TYPES: NodeType[] = [
  { id: 'trigger', name: 'Process Trigger', icon: Play, color: 'bg-purple-500/20 border-purple-400/30 text-purple-400', shape: 'circle', category: 'trigger' },
  { id: 'database', name: 'Data Source', icon: Database, color: 'bg-blue-500/20 border-blue-400/30 text-blue-400', shape: 'rectangle', category: 'data' },
  { id: 'storage', name: 'Data Storage', icon: FolderOpen, color: 'bg-blue-500/20 border-blue-400/30 text-blue-400', shape: 'rectangle', category: 'data' },
  { id: 'ai-action', name: 'AI Processing', icon: Brain, color: 'bg-indigo-500/20 border-indigo-400/30 text-indigo-400', shape: 'circle', category: 'ai' },
  { id: 'bot', name: 'AI Agent', icon: Bot, color: 'bg-cyan-500/20 border-cyan-400/30 text-cyan-400', shape: 'rectangle', category: 'ai' },
  { id: 'human-action', name: 'Human Task', icon: User, color: 'bg-gray-500/20 border-gray-400/30 text-gray-400', shape: 'circle', category: 'human' },
  { id: 'approval', name: 'Human Approval', icon: CheckCircle, color: 'bg-emerald-500/20 border-emerald-400/30 text-emerald-400', shape: 'diamond', category: 'human' },
  { id: 'service', name: 'External Service', icon: Cog, color: 'bg-orange-500/20 border-orange-400/30 text-orange-400', shape: 'rectangle', category: 'control' },
  { id: 'exit', name: 'Process End', icon: XCircle, color: 'bg-red-500/20 border-red-400/30 text-red-400', shape: 'circle', category: 'control' },
];

// Generate unique ID using timestamp and random number
const generateUniqueId = (prefix: string = '') => {
  return `${prefix}${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

interface DraggableNodeProps {
  nodeType: NodeType;
}

const DraggableNode: React.FC<DraggableNodeProps> = ({ nodeType }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'node',
    item: { nodeType },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  const Icon = nodeType.icon;

  return (
    <div
      ref={drag}
      className={`w-full p-2 lg:p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-white hover:bg-white/15 transition-all duration-300 cursor-move flex items-center space-x-2 lg:space-x-3 flex-shrink-0 touch-manipulation ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <Icon className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 flex-shrink-0" />
      <span className="text-xs sm:text-sm lg:text-base truncate">{nodeType.name}</span>
    </div>
  );
};

interface CanvasNodeComponentProps {
  node: CanvasNode;
  nodeType: NodeType;
  isSelected: boolean;
  isEditing: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onTextChange: (text: string) => void;
  onMove: (x: number, y: number) => void;
  onConnectionStart: (nodeId: string, side: 'top' | 'right' | 'bottom' | 'left') => void;
  onConnectionEnd: (nodeId: string, side: 'top' | 'right' | 'bottom' | 'left') => void;
  isConnecting: boolean;
  connectingFrom: string | null;
  nodes: CanvasNode[];
}

const CanvasNodeComponent: React.FC<CanvasNodeComponentProps> = ({
  node,
  nodeType,
  isSelected,
  isEditing,
  onSelect,
  onEdit,
  onTextChange,
  onMove,
  onConnectionStart,
  onConnectionEnd,
  isConnecting,
  connectingFrom,
  nodes,
}) => {
  // Regular drag for moving nodes
  const [{ isDragging }, dragMove] = useDrag(() => ({
    type: 'canvas-node',
    item: { id: node.id, x: node.x, y: node.y },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));



  // Drop target for receiving connections
  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'connection',
    drop: (item: { fromNodeId: string }) => {
      if (item.fromNodeId !== node.id) {
        onConnectionEnd(node.id, 'right'); // Default to right side for now
      }
    },
    collect: (monitor) => ({
      isOver: monitor.isOver(),
    }),
  }));

  // Determine if this node is a valid drop target for the current connection
  const isValidDropTarget = () => {
    if (!connectingFrom || connectingFrom === node.id) return false;
    
    const sourceNode = nodes.find(n => n.id === connectingFrom);
    if (!sourceNode) return false;
    
    const sourceNodeType = NODE_TYPES.find(nt => nt.id === sourceNode.type);
    const targetNodeType = NODE_TYPES.find(nt => nt.id === node.type);
    
    // Validation rules:
    // - Process Start nodes can only have outgoing connections
    // - Process End nodes can only have incoming connections
    if (sourceNodeType?.id === 'exit') return false; // Exit nodes can't have outgoing
    if (targetNodeType?.id === 'trigger') return false; // Trigger nodes can't have incoming
    
    return true;
  };

  const Icon = nodeType.icon;
  
  const getShapeClasses = () => {
    const baseClasses = `absolute backdrop-blur-md border-2 transition-all duration-300 cursor-pointer flex flex-col items-center justify-center shadow-lg hover:shadow-xl ${nodeType.color}`;
    const selectedClasses = isSelected ? 'ring-2 ring-white shadow-[0_0_20px_rgba(255,255,255,0.4)] scale-105' : '';
    
    // Visual feedback for connection mode
    let dropTargetClasses = '';
    if (isOver && connectingFrom) {
      if (isValidDropTarget()) {
        // Valid drop target - green highlight
        dropTargetClasses = 'ring-2 ring-green-400 shadow-[0_0_20px_rgba(34,197,94,0.6)] scale-105';
      } else {
        // Invalid drop target - red highlight
        dropTargetClasses = 'ring-2 ring-red-400 shadow-[0_0_20px_rgba(239,68,68,0.6)] scale-105';
      }
    }
    
    switch (nodeType.shape) {
      case 'circle':
        return `${baseClasses} ${selectedClasses} ${dropTargetClasses} rounded-full w-14 h-14 lg:w-20 lg:h-20`;
      case 'diamond':
        return `${baseClasses} ${selectedClasses} ${dropTargetClasses} w-14 h-14 lg:w-20 lg:h-20 transform rotate-45`;
      case 'rectangle':
        return `${baseClasses} ${selectedClasses} ${dropTargetClasses} rounded-xl w-20 h-14 lg:w-24 lg:h-20`;
      default:
        return `${baseClasses} ${selectedClasses} ${dropTargetClasses} rounded-xl w-14 h-14 lg:w-20 lg:h-20`;
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isConnecting) {
      onConnectionEnd(node.id, 'right'); // Default to right side for now
    } else if (e.shiftKey) {
              onConnectionStart(node.id, 'right'); // Default to right side for now
    } else {
      onSelect();
    }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit();
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    // Let handleClick handle shift+click logic to avoid conflicts
    if (e.shiftKey) {
      e.preventDefault();
    }
  };

  const handleConnectorMouseDown = (e: React.MouseEvent, side: 'top' | 'right' | 'bottom' | 'left') => {
    e.preventDefault();
    e.stopPropagation();
    onConnectionStart(node.id, side);
  };

  const handleConnectorMouseUp = (e: React.MouseEvent, side: 'top' | 'right' | 'bottom' | 'left') => {
    e.preventDefault();
    e.stopPropagation();
    if (isConnecting) {
      onConnectionEnd(node.id, side);
    }
  };

  return (
    <div
      ref={(el) => {
        dragMove(el);
        drop(el);
      }}
      className={getShapeClasses()}
      style={{ 
        left: node.x, 
        top: node.y,
        opacity: isDragging ? 0.5 : 1,
      }}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
      onMouseDown={handleMouseDown}
    >
      <div className={`${nodeType.shape === 'diamond' ? 'transform -rotate-45' : ''} flex flex-col items-center justify-center overflow-hidden w-full h-full p-1`}>
        <Icon className="w-3 h-3 lg:w-4 lg:h-4 mb-1 text-white drop-shadow-sm flex-shrink-0" />
        {isEditing ? (
          <input
            type="text"
            value={node.text}
            onChange={(e) => onTextChange(e.target.value)}
            onBlur={() => onEdit()}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onEdit();
              e.stopPropagation();
            }}
            className="w-8 lg:w-10 text-xs text-center bg-transparent border-none outline-none text-white font-medium"
            autoFocus
            onClick={(e) => e.stopPropagation()}
          />
        ) : (
          <span className={`text-white font-medium drop-shadow-sm text-center leading-tight overflow-hidden ${
            nodeType.shape === 'circle' 
              ? 'text-xs max-w-8 lg:max-w-12' 
              : nodeType.shape === 'rectangle'
                ? 'text-xs max-w-12 lg:max-w-16'
                : 'text-xs max-w-8 lg:max-w-10'
          }`}>
            {node.text}
          </span>
        )}
      </div>
      
      {nodeType.shape === 'diamond' ? (
        // Diamond shape: position at the four vertices (corners)
        <>
          <div
            className="connector-point absolute -top-1.5 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-white/70 border-2 border-white/90 rounded-full cursor-crosshair transition-all duration-200 hover:scale-150 hover:bg-white/90 z-10"
            onMouseDown={(e) => handleConnectorMouseDown(e, 'top')}
            onMouseUp={(e) => handleConnectorMouseUp(e, 'top')}
          />
          <div
            className="connector-point absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white/70 border-2 border-white/90 rounded-full cursor-crosshair transition-all duration-200 hover:scale-150 hover:bg-white/90 z-10"
            onMouseDown={(e) => handleConnectorMouseDown(e, 'right')}
            onMouseUp={(e) => handleConnectorMouseUp(e, 'right')}
          />
          <div
            className="connector-point absolute -bottom-1.5 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-white/70 border-2 border-white/90 rounded-full cursor-crosshair transition-all duration-200 hover:scale-150 hover:bg-white/90 z-10"
            onMouseDown={(e) => handleConnectorMouseDown(e, 'bottom')}
            onMouseUp={(e) => handleConnectorMouseUp(e, 'bottom')}
          />
          <div
            className="connector-point absolute -left-1.5 top-1/2 transform -translate-y-1/2 w-3 h-3 bg-white/70 border-2 border-white/90 rounded-full cursor-crosshair transition-all duration-200 hover:scale-150 hover:bg-white/90 z-10"
            onMouseDown={(e) => handleConnectorMouseDown(e, 'left')}
            onMouseUp={(e) => handleConnectorMouseUp(e, 'left')}
          />
        </>
      ) : (
        // Rectangle and Circle shapes: position slightly outside node boundaries
        <>
          <div
            className="connector-point absolute -top-1.5 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-white/70 border-2 border-white/90 rounded-full cursor-crosshair transition-all duration-200 hover:scale-150 hover:bg-white/90 z-10"
            onMouseDown={(e) => handleConnectorMouseDown(e, 'top')}
            onMouseUp={(e) => handleConnectorMouseUp(e, 'top')}
          />
          <div
            className="connector-point absolute -right-1.5 top-1/2 transform -translate-y-1/2 w-3 h-3 bg-white/70 border-2 border-white/90 rounded-full cursor-crosshair transition-all duration-200 hover:scale-150 hover:bg-white/90 z-10"
            onMouseDown={(e) => handleConnectorMouseDown(e, 'right')}
            onMouseUp={(e) => handleConnectorMouseUp(e, 'right')}
          />
          <div
            className="connector-point absolute -bottom-1.5 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-white/70 border-2 border-white/90 rounded-full cursor-crosshair transition-all duration-200 hover:scale-150 hover:bg-white/90 z-10"
            onMouseDown={(e) => handleConnectorMouseDown(e, 'bottom')}
            onMouseUp={(e) => handleConnectorMouseUp(e, 'bottom')}
          />
          <div
            className="connector-point absolute -left-1.5 top-1/2 transform -translate-y-1/2 w-3 h-3 bg-white/70 border-2 border-white/90 rounded-full cursor-crosshair transition-all duration-200 hover:scale-150 hover:bg-white/90 z-10"
            onMouseDown={(e) => handleConnectorMouseDown(e, 'left')}
            onMouseUp={(e) => handleConnectorMouseUp(e, 'left')}
          />
        </>
      )}
    </div>
  );
};



const ConnectionSVG: React.FC<{ 
  connections: Connection[];
  nodes: CanvasNode[];
  tempConnection?: { from: ConnectorPoint; to: { x: number; y: number } };
}> = ({ connections, nodes, tempConnection }) => {
  
  const getNodeConnectionPoint = (nodeId: string, side: 'top' | 'right' | 'bottom' | 'left') => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return { x: 0, y: 0 };
    
    const nodeType = NODE_TYPES.find(nt => nt.id === node.type);
    
    // Use actual Tailwind dimensions that match the UI
    let nodeWidth: number;
    let nodeHeight: number;
    
    switch (nodeType?.shape) {
      case 'circle':
        // w-14 h-14 (56px) on mobile, w-20 h-20 (80px) on desktop
        nodeWidth = 80; // Use desktop size for consistency
        nodeHeight = 80;
        break;
      case 'diamond':
        // w-14 h-14 (56px) on mobile, w-20 h-20 (80px) on desktop
        nodeWidth = 80;
        nodeHeight = 80;
        break;
      case 'rectangle':
        // w-20 h-14 (80px x 56px) on mobile, w-24 h-20 (96px x 80px) on desktop
        nodeWidth = 96; // Use desktop size for consistency
        nodeHeight = 80;
        break;
      default:
        nodeWidth = 80;
        nodeHeight = 80;
    }
    
    const centerX = node.x + nodeWidth / 2;
    const centerY = node.y + nodeHeight / 2;
    
    switch (side) {
      case 'top':
        // Connection point is positioned at -top-1.5 (-6px) from node top
        return { x: centerX, y: node.y - 6 };
      case 'right':
        // Connection point is positioned at -right-1.5 (-6px) from node right
        return { x: node.x + nodeWidth + 6, y: centerY };
      case 'bottom':
        // Connection point is positioned at -bottom-1.5 (-6px) from node bottom
        return { x: centerX, y: node.y + nodeHeight + 6 };
      case 'left':
        // Connection point is positioned at -left-1.5 (-6px) from node left
        return { x: node.x - 6, y: centerY };
      default:
        return { x: centerX, y: centerY };
    }
  };

  const createSmoothPath = (x1: number, y1: number, x2: number, y2: number) => {
    const curveFactor = Math.abs(x2 - x1) * 0.4;
    return `M ${x1},${y1} C ${x1 + curveFactor},${y1} ${x2 - curveFactor},${y2} ${x2},${y2}`;
  };

  return (
    <svg className="absolute inset-0 pointer-events-none z-0" style={{ width: '100%', height: '100%' }}>
      {connections.map((connection) => {
        const fromPoint = getNodeConnectionPoint(connection.from, connection.fromSide);
        const toPoint = getNodeConnectionPoint(connection.to, connection.toSide);
        
        return (
          <path
            key={connection.id}
            d={createSmoothPath(fromPoint.x, fromPoint.y, toPoint.x, toPoint.y)}
            stroke="rgba(255,255,255,0.7)"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        );
      })}
      
      {tempConnection && (
        <path
          d={createSmoothPath(
            tempConnection.from.x,
            tempConnection.from.y,
            tempConnection.to.x,
            tempConnection.to.y
          )}
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="2"
          fill="none"
          strokeDasharray="5,5"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
};

const Canvas: React.FC<{
  nodes: CanvasNode[];
  connections: Connection[];
  selectedNode: string | null;
  editingNode: string | null;
  connectingFrom: string | null;
  tempConnection: { from: ConnectorPoint; to: { x: number; y: number } } | null;
  connectionStart: ConnectorPoint | null;
  onNodeAdd: (nodeType: NodeType, x: number, y: number) => void;
  onNodeSelect: (nodeId: string) => void;
  onNodeEdit: (nodeId: string) => void;
  onNodeTextChange: (nodeId: string, text: string) => void;
  onNodeMove: (nodeId: string, x: number, y: number) => void;
  onConnectionStart: (nodeId: string, side: 'top' | 'right' | 'bottom' | 'left') => void;
  onConnectionEnd: (nodeId: string, side: 'top' | 'right' | 'bottom' | 'left') => void;
  onCanvasClick: (e: React.MouseEvent) => void;
  onCanvasMouseMove: (e: React.MouseEvent) => void;
}> = ({
  nodes,
  connections,
  selectedNode,
  editingNode,
  connectingFrom,
  tempConnection,
  connectionStart,
  onNodeAdd,
  onNodeSelect,
  onNodeEdit,
  onNodeTextChange,
  onNodeMove,
  onConnectionStart,
  onConnectionEnd,
  onCanvasClick,
  onCanvasMouseMove,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);


  const [, drop] = useDrop(() => ({
    accept: ['node', 'connection', 'canvas-node'],
    drop: (item: { nodeType?: NodeType; fromNodeId?: string; id?: string; x?: number; y?: number }, monitor) => {
      if (item.nodeType) {
        // Dropping a new node from the library
        const canvasRect = canvasRef.current?.getBoundingClientRect();
        if (canvasRect && monitor.getClientOffset()) {
          const clientOffset = monitor.getClientOffset()!;
          const x = clientOffset.x - canvasRect.left - 40;
          const y = clientOffset.y - canvasRect.top - 32;
          onNodeAdd(item.nodeType, Math.max(0, x), Math.max(0, y));
        }
      } else if (item.id && item.x !== undefined && item.y !== undefined) {
        // Dropping an existing node (moving it)
        const canvasRect = canvasRef.current?.getBoundingClientRect();
        if (canvasRect && monitor.getClientOffset()) {
          const clientOffset = monitor.getClientOffset()!;
          const x = clientOffset.x - canvasRect.left - 40;
          const y = clientOffset.y - canvasRect.top - 32;
          onNodeMove(item.id, Math.max(0, x), Math.max(0, y));
        }
        return { moved: true }; // Return drop result
      }
      // Connection drops are handled by individual nodes
    },
  }));

  return (
            <div
          ref={(node) => {
            drop(node);
            if (canvasRef) {
              (canvasRef as any).current = node;
            }
          }}
          className="relative w-full h-full bg-white/5 backdrop-blur-md border border-white/20 rounded-2xl overflow-hidden"
          onClick={(e) => onCanvasClick(e)}
          onMouseMove={onCanvasMouseMove}
        >
      {/* Connection mode indicator */}
      {connectingFrom && (
        <div className="absolute top-4 left-4 z-10 px-4 py-3 bg-blue-500/90 backdrop-blur-sm rounded-lg border border-blue-400/30 shadow-lg">
          <p className="text-white text-sm font-medium flex items-center gap-2 mb-1">
            <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
            Connection Mode Active
          </p>
          <p className="text-white/80 text-xs">
            Click another node to connect • Press ESC to cancel
          </p>
        </div>
      )}

      {/* Render connections using SVG */}
      <ConnectionSVG 
        connections={connections} 
        nodes={nodes} 
        tempConnection={tempConnection || undefined}
      />

      {/* Render nodes */}
      {nodes.map((node) => {
        const nodeType = NODE_TYPES.find(nt => nt.id === node.type);
        if (!nodeType) return null;
        
        return (
          <CanvasNodeComponent
            key={node.id}
            node={node}
            nodeType={nodeType}
            isSelected={selectedNode === node.id}
            isEditing={editingNode === node.id}
            onSelect={() => onNodeSelect(node.id)}
            onEdit={() => onNodeEdit(node.id)}
            onTextChange={(text) => onNodeTextChange(node.id, text)}
            onMove={(x, y) => onNodeMove(node.id, x, y)}
            onConnectionStart={onConnectionStart}
            onConnectionEnd={onConnectionEnd}
            isConnecting={!!connectionStart}
            connectingFrom={connectingFrom}
            nodes={nodes}
          />
        );
      })}

      {/* Instructions overlay */}
      {nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center p-4">
          <div className="text-center text-white/50 max-w-sm">
            <div className="mb-4">
              <Info className="w-8 h-8 mx-auto mb-2 text-white/40" />
              <p className="mb-3 text-sm lg:text-base">Design your AI and Data Process Flow</p>
            </div>
            <div className="text-xs lg:text-sm space-y-2 text-left">
              <p className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-purple-400 rounded-full flex-shrink-0"></span>
                <span>Drag components from Data Sources to canvas</span>
              </p>
              <p className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-blue-400 rounded-full flex-shrink-0"></span>
                <span>Double-click nodes to edit text</span>
              </p>
              <p className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-indigo-400 rounded-full flex-shrink-0"></span>
                <span>Click node to select and show connection handles</span>
              </p>
              <p className="flex items-center space-x-2">
                <span className="w-2 h-2 bg-emerald-400 rounded-full flex-shrink-0"></span>
                <span>Drag blue handles to another node to connect</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const NodeLibrary: React.FC = () => {
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (isMobile) {
    return (
      <div className="space-y-2">
        <h4 className="text-white text-sm font-medium">Process Nodes</h4>
        <div className="flex overflow-x-auto space-x-2 pb-2 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
          {NODE_TYPES.map((nodeType) => (
            <div key={nodeType.id} className="flex-shrink-0 w-20">
              <DraggableNode nodeType={nodeType} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2 lg:space-y-4 h-full flex flex-col min-h-0">
      <h4 className="text-white text-sm lg:text-lg font-medium flex-shrink-0">Process Nodes</h4>
      
      {/* Node list with native scrolling */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
        <div className="space-y-1 lg:space-y-2">
          {NODE_TYPES.map((nodeType) => (
            <DraggableNode key={nodeType.id} nodeType={nodeType} />
          ))}
        </div>
      </div>
    </div>
  );
};

interface FlowBuilderProps {
  onWorkflowUpdate?: (workflowData: { nodes: CanvasNode[]; connections: Connection[] }) => void;
}

export const FlowBuilder: React.FC<FlowBuilderProps> = ({ onWorkflowUpdate }) => {
  const [nodes, setNodes] = useState<CanvasNode[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [editingNode, setEditingNode] = useState<string | null>(null);
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null);
  const [tempConnection, setTempConnection] = useState<{ from: ConnectorPoint; to: { x: number; y: number } } | null>(null);
  const [connectionStart, setConnectionStart] = useState<ConnectorPoint | null>(null);

  const handleNodeAdd = useCallback((nodeType: NodeType, x: number, y: number) => {
    const newNode: CanvasNode = {
      id: generateUniqueId('node-'),
      type: nodeType.id,
      x,
      y,
      text: nodeType.name,
    };
    setNodes(prev => [...prev, newNode]);
  }, []);

  const handleNodeSelect = useCallback((nodeId: string) => {
    setSelectedNode(nodeId);
    setEditingNode(null);
  }, []);

  const handleNodeEdit = useCallback((nodeId: string) => {
    if (editingNode === nodeId) {
      setEditingNode(null);
    } else {
      setEditingNode(nodeId);
      setSelectedNode(nodeId);
    }
  }, [editingNode]);

  const handleNodeTextChange = useCallback((nodeId: string, text: string) => {
    setNodes(prev => prev.map(node => 
      node.id === nodeId ? { ...node, text } : node
    ));
  }, []);

  const handleNodeMove = useCallback((nodeId: string, x: number, y: number) => {
    setNodes(prev => prev.map(node => 
      node.id === nodeId ? { ...node, x, y } : node
    ));
  }, []);

  const handleConnectionStart = useCallback((nodeId: string, side: 'top' | 'right' | 'bottom' | 'left') => {
    setConnectingFrom(nodeId);
    
    // Calculate connection start point for preview using the same logic as getNodeConnectionPoint
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      const nodeType = NODE_TYPES.find(nt => nt.id === node.type);
      
      // Use the same dimension logic as getNodeConnectionPoint
      let nodeWidth: number;
      let nodeHeight: number;
      
      switch (nodeType?.shape) {
        case 'circle':
          nodeWidth = 80; // w-20
          nodeHeight = 80; // h-20
          break;
        case 'diamond':
          nodeWidth = 80; // w-20
          nodeHeight = 80; // h-20
          break;
        case 'rectangle':
          nodeWidth = 96; // w-24
          nodeHeight = 80; // h-20
          break;
        default:
          nodeWidth = 80;
          nodeHeight = 80;
      }
      
      const centerX = node.x + nodeWidth / 2;
      const centerY = node.y + nodeHeight / 2;

      let x, y;
      switch (side) {
        case 'top':
          x = centerX;
          y = node.y - 6; // Account for -top-1.5 positioning
          break;
        case 'right':
          x = node.x + nodeWidth + 6; // Account for -right-1.5 positioning
          y = centerY;
          break;
        case 'bottom':
          x = centerX;
          y = node.y + nodeHeight + 6; // Account for -bottom-1.5 positioning
          break;
        case 'left':
          x = node.x - 6; // Account for -left-1.5 positioning
          y = centerY;
          break;
        default:
          x = centerX;
          y = centerY;
      }

      // Set connection start point for preview
      setConnectionStart({
        nodeId,
        side,
        x,
        y
      });
    }
  }, [nodes]);

  const handleConnectionEnd = useCallback((nodeId: string, side: 'top' | 'right' | 'bottom' | 'left') => {
    if (!connectingFrom) return;
    
    // Validate connection rules
    const sourceNode = nodes.find(n => n.id === connectingFrom);
    const targetNode = nodes.find(n => n.id === nodeId);
    
    if (!sourceNode || !targetNode) {
      setConnectingFrom(null);
      setConnectionStart(null);
      setTempConnection(null);
      return;
    }
    
    // Get node types for validation
    const sourceNodeType = NODE_TYPES.find(nt => nt.id === sourceNode.type);
    const targetNodeType = NODE_TYPES.find(nt => nt.id === targetNode.type);
    
    // Validation rules:
    // - Process Start nodes can only have outgoing connections
    // - Process End nodes can only have incoming connections
    let isValidConnection = true;
    
    if (sourceNodeType?.id === 'exit') {
      // Process End nodes cannot have outgoing connections
      isValidConnection = false;
    }
    
    if (targetNodeType?.id === 'trigger') {
      // Process Start nodes cannot have incoming connections
      isValidConnection = false;
    }
    
    if (!isValidConnection) {
      setConnectingFrom(null);
      setConnectionStart(null);
      setTempConnection(null);
      return;
    }
    
    // Check if connection already exists to prevent duplicates
    const connectionExists = connections.some(
      conn => conn.from === connectingFrom && conn.to === nodeId
    );
    
    if (!connectionExists) {
      // Determine the side for the source node based on the target position
      const sourceNodeType = NODE_TYPES.find(nt => nt.id === sourceNode.type);
      const targetNodeType = NODE_TYPES.find(nt => nt.id === targetNode.type);
      
      // Use the same dimension logic as getNodeConnectionPoint
      const getNodeDimensions = (nodeType: NodeType | undefined) => {
        switch (nodeType?.shape) {
          case 'circle':
            return { width: 80, height: 80 }; // w-20 h-20
          case 'diamond':
            return { width: 80, height: 80 }; // w-20 h-20
          case 'rectangle':
            return { width: 96, height: 80 }; // w-24 h-20
          default:
            return { width: 80, height: 80 };
        }
      };
      
      const sourceDimensions = getNodeDimensions(sourceNodeType);
      const targetDimensions = getNodeDimensions(targetNodeType);
      
      const sourceCenterX = sourceNode.x + sourceDimensions.width / 2;
      const sourceCenterY = sourceNode.y + sourceDimensions.height / 2;
      const targetCenterX = targetNode.x + targetDimensions.width / 2;
      const targetCenterY = targetNode.y + targetDimensions.height / 2;
      
      // Calculate which side of the source node should connect to the target
      const dx = targetCenterX - sourceCenterX;
      const dy = targetCenterY - sourceCenterY;
      
      let fromSide: 'top' | 'right' | 'bottom' | 'left';
      if (Math.abs(dx) > Math.abs(dy)) {
        fromSide = dx > 0 ? 'right' : 'left';
      } else {
        fromSide = dy > 0 ? 'bottom' : 'top';
      }
      
      const newConnection: Connection = {
        id: generateUniqueId('connection-'),
        from: connectingFrom,
        to: nodeId,
        fromSide,
        toSide: side,
      };
      setConnections(prev => [...prev, newConnection]);
    }
    
    // Keep the source node selected to allow for multiple connections
    setSelectedNode(connectingFrom);
    // Clear connection mode to allow for new connection attempts
    setConnectingFrom(null);
    setConnectionStart(null);
    setTempConnection(null);
  }, [connectingFrom, connections, nodes]);

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    // Only cancel connection mode if not shift+clicking
    if (!e.shiftKey) {
      setSelectedNode(null);
      setEditingNode(null);
      setConnectingFrom(null);
      // Clear temporary connection when clicking canvas
      setTempConnection(null);
      setConnectionStart(null);
    }
  }, []);













  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Delete' && selectedNode) {
      setNodes(prev => prev.filter(node => node.id !== selectedNode));
      setConnections(prev => prev.filter(conn => 
        conn.from !== selectedNode && conn.to !== selectedNode
      ));
      setSelectedNode(null);
      setEditingNode(null);
    } else if (e.key === 'Escape') {
      setConnectingFrom(null);
      setSelectedNode(null);
      setEditingNode(null);
    }
  }, [selectedNode]);

  // Update parent component when workflow changes (debounced to prevent infinite loops)
  const lastWorkflowUpdate = useRef<{ nodes: CanvasNode[]; connections: Connection[] } | null>(null);
  
  React.useEffect(() => {
    if (onWorkflowUpdate) {
      const currentWorkflow = { nodes, connections };
      
      // Only update if there are actual changes to prevent infinite loops
      if (!lastWorkflowUpdate.current || 
          JSON.stringify(lastWorkflowUpdate.current) !== JSON.stringify(currentWorkflow)) {
        lastWorkflowUpdate.current = currentWorkflow;
        onWorkflowUpdate(currentWorkflow);
      }
    }
  }, [nodes, connections, onWorkflowUpdate]);

  // Handle mouse move for connection preview
  const handleCanvasMouseMove = useCallback((e: React.MouseEvent) => {
    if (connectionStart) {
      const canvasElement = e.currentTarget as HTMLElement;
      const canvasRect = canvasElement.getBoundingClientRect();
      
      const mouseX = e.clientX - canvasRect.left;
      const mouseY = e.clientY - canvasRect.top;

      setTempConnection({
        from: connectionStart,
        to: { x: mouseX, y: mouseY }
      });
    }
  }, [connectionStart]);

  React.useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Process validation
  const getProcessValidation = () => {
    const hasTrigger = nodes.some(node => node.type === 'trigger');
    const hasEnd = nodes.some(node => node.type === 'exit');
    const hasAI = nodes.some(node => NODE_TYPES.find(nt => nt.id === node.type)?.category === 'ai');
    
    const warnings = [];
    if (!hasTrigger && nodes.length > 0) warnings.push('Add a Process Trigger to start your workflow');
    if (!hasEnd && nodes.length > 1) warnings.push('Consider adding a Process End node');
    if (!hasAI && nodes.length > 2) warnings.push('Include AI Processing for intelligent automation');
    
    return warnings;
  };

  const processWarnings = getProcessValidation();

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-2 lg:gap-6 h-full">
        {/* Process Components Library */}
        <div className="lg:col-span-3 min-h-0 max-h-32 lg:max-h-none overflow-hidden lg:overflow-visible">
          <NodeLibrary />
        </div>

        {/* Canvas */}
        <div className="lg:col-span-6 relative min-h-0 flex-1 lg:flex-none">
                  <Canvas
          nodes={nodes}
          connections={connections}
          selectedNode={selectedNode}
          editingNode={editingNode}
          connectingFrom={connectingFrom}
          tempConnection={tempConnection}
          connectionStart={connectionStart}
          onNodeAdd={handleNodeAdd}
          onNodeSelect={handleNodeSelect}
          onNodeEdit={handleNodeEdit}
          onNodeTextChange={handleNodeTextChange}
          onNodeMove={handleNodeMove}
          onConnectionStart={handleConnectionStart}
          onConnectionEnd={handleConnectionEnd}
          onCanvasClick={handleCanvasClick}
          onCanvasMouseMove={handleCanvasMouseMove}
        />
        </div>

        {/* Workflow Settings */}
        <div className="lg:col-span-3 space-y-2 lg:space-y-4 min-h-0 max-h-40 lg:max-h-none overflow-y-auto">
          <h4 className="text-white text-sm lg:text-lg font-medium">Workflow Settings</h4>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 lg:gap-3">
            <label className="flex items-center space-x-2 lg:space-x-3 text-white touch-manipulation">
              <input
                type="checkbox"
                defaultChecked
                className="w-4 h-4 lg:w-5 lg:h-5 bg-white/10 border border-white/30 rounded flex-shrink-0"
              />
              <span className="text-xs lg:text-sm">Show node descriptions</span>
            </label>
            <label className="flex items-center space-x-2 lg:space-x-3 text-white touch-manipulation">
              <input
                type="checkbox"
                defaultChecked
                className="w-4 h-4 lg:w-5 lg:h-5 bg-white/10 border border-white/30 rounded flex-shrink-0"
              />
              <span className="text-xs lg:text-sm">Auto-approve AI actions</span>
            </label>
          </div>

          {/* Process Validation */}
          {processWarnings.length > 0 && (
            <div className="mt-4 lg:mt-6 p-2 lg:p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
              <div className="flex items-center space-x-2 mb-2">
                <AlertTriangle className="w-3 h-3 lg:w-4 lg:h-4 text-amber-400" />
                <h5 className="text-amber-400 text-xs lg:text-sm">Process Suggestions</h5>
              </div>
              <div className="text-amber-300/80 text-xs space-y-1">
                {processWarnings.map((warning, index) => (
                  <p key={index}>• {warning}</p>
                ))}
              </div>
            </div>
          )}
          
          {/* Enhanced Instructions */}
          <div className="mt-4 lg:mt-6 p-2 lg:p-4 bg-white/5 rounded-xl">
            <h5 className="text-white text-xs lg:text-sm mb-2">Building Your Process</h5>
            <div className="text-white/70 text-xs space-y-1">
              <p>• <strong>Drag components</strong> from Process Nodes to canvas</p>
              <p>• <strong>Double-click</strong> to customize component names</p>
              <p>• <strong>Click node</strong> to select and show connection handles</p>
              <p>• <strong>Drag blue handle</strong> to another node to connect</p>
              <p>• <strong>Multiple connections</strong> allowed per node</p>
              <p>• <strong>Green highlight</strong> shows valid drop targets</p>
              <p>• <strong>Delete key</strong> removes selected components</p>
            </div>
          </div>


        </div>
      </div>
    </DndProvider>
  );
};
