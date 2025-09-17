import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Resizable } from 're-resizable';
import { X, Minus, Maximize2, Minimize2 } from 'lucide-react';

interface DraggableModalProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  onClose?: () => void;
  initialWidth?: number;
  initialHeight?: number;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
}

export const DraggableModal: React.FC<DraggableModalProps> = ({
  title,
  subtitle,
  children,
  onClose,
  initialWidth = 1000,
  initialHeight = 700,
  minWidth = 400,
  minHeight = 300,
  maxWidth,
  maxHeight,
}) => {
  // Check if mobile
  const [isMobile, setIsMobile] = useState(false);
  
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Calculate sidebar offset by checking if LeftNavigation exists
  const getSidebarOffset = () => {
    if (isMobile) return 0;
    
    // Check if there's a sidebar by looking for the LeftNavigation component
    const sidebar = document.querySelector('[class*="w-20"], [class*="w-80"]');
    if (sidebar) {
      const sidebarWidth = sidebar.classList.contains('w-80') ? 320 : 80;
      return sidebarWidth;
    }
    return 0;
  };

  // Calculate initial centered position accounting for sidebar
  const getInitialPosition = () => {
    if (isMobile) return { x: 0, y: 0 };
    
    const sidebarOffset = getSidebarOffset();
    const availableWidth = window.innerWidth - sidebarOffset;
    const x = Math.max(sidebarOffset, sidebarOffset + (availableWidth - initialWidth) / 2);
    const y = Math.max(0, (window.innerHeight - initialHeight) / 2);
    return { x, y };
  };

  const [position, setPosition] = useState(getInitialPosition());
  const [size, setSize] = useState(() => 
    isMobile 
      ? { width: window.innerWidth, height: window.innerHeight }
      : { width: initialWidth, height: initialHeight }
  );
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMaximized, setIsMaximized] = useState(isMobile); // Auto-maximize on mobile
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [positionBeforeMaximize, setPositionBeforeMaximize] = useState(getInitialPosition());
  const [sizeBeforeMaximize, setSizeBeforeMaximize] = useState({ width: initialWidth, height: initialHeight });

  const modalRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  // Update position on window resize to keep modal visible
  useEffect(() => {
    const handleResize = () => {
      if (!isMaximized) {
        const sidebarOffset = getSidebarOffset();
        
        // Ensure modal doesn't go behind sidebar or off-screen
        setPosition(prev => ({
          x: Math.max(sidebarOffset, Math.min(prev.x, window.innerWidth - size.width)),
          y: Math.max(0, Math.min(prev.y, window.innerHeight - size.height))
        }));
      }
    };

    window.addEventListener('resize', handleResize);
    
    // Also listen for navigation changes that might affect sidebar
    const observer = new MutationObserver(() => {
      if (!isMaximized) {
        handleResize();
      }
    });
    
    // Observe changes to the document body for sidebar state changes
    observer.observe(document.body, { 
      childList: true, 
      subtree: true, 
      attributes: true, 
      attributeFilter: ['class'] 
    });
    
    return () => {
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
    };
  }, [size, isMaximized]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (isMaximized) return;
    
    // Only start dragging if clicking on the header, not on buttons
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    
    e.preventDefault();
    setIsDragging(true);
    
    // Calculate offset from mouse position to modal top-left corner
    setDragOffset({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  }, [position, isMaximized]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || isMaximized) return;

    e.preventDefault();
    
    // Calculate new position based on mouse position and offset
    const newX = e.clientX - dragOffset.x;
    const newY = e.clientY - dragOffset.y;

    // Constrain to viewport with some padding, accounting for sidebar
    const padding = 20;
    const sidebarOffset = getSidebarOffset();
    const maxX = window.innerWidth - Math.min(size.width, window.innerWidth - padding);
    const maxY = window.innerHeight - Math.min(size.height, window.innerHeight - padding);
    const minX = Math.max(sidebarOffset, -size.width + padding);
    const minY = 0;

    setPosition({
      x: Math.max(minX, Math.min(newX, maxX)),
      y: Math.max(minY, Math.min(newY, maxY)),
    });
  }, [isDragging, dragOffset, size, isMaximized]);

  const handleMouseUp = useCallback((e: MouseEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  // Handle mouse events for dragging
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'grabbing';
      document.body.style.userSelect = 'none';

      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  const handleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  const handleMaximize = () => {
    if (isMaximized) {
      // Restore
      setIsMaximized(false);
      setIsMinimized(false);
      setPosition(positionBeforeMaximize);
      setSize(sizeBeforeMaximize);
    } else {
      // Maximize - but respect sidebar space
      setPositionBeforeMaximize(position);
      setSizeBeforeMaximize(size);
      setIsMaximized(true);
      setIsMinimized(false);
      
      const sidebarOffset = getSidebarOffset();
      setPosition({ x: sidebarOffset, y: 0 }); // Start after sidebar
      setSize({ 
        width: window.innerWidth - sidebarOffset,  // Available width after sidebar
        height: window.innerHeight 
      });
    }
  };

  const handleResize = (e: any, direction: any, ref: any, delta: any) => {
    if (isMaximized) return;
    
    const newSize = {
      width: ref.offsetWidth,
      height: ref.offsetHeight,
    };
    
    setSize(newSize);
    
    // Adjust position if modal goes out of bounds during resize, accounting for sidebar
    const sidebarOffset = getSidebarOffset();
    setPosition(prev => ({
      x: Math.max(sidebarOffset, Math.min(prev.x, window.innerWidth - newSize.width)),
      y: Math.max(0, Math.min(prev.y, window.innerHeight - newSize.height))
    }));
  };

  const getModalStyles = () => {
    if (isMaximized) {
      const sidebarOffset = getSidebarOffset();
      return {
        position: 'fixed' as const,
        top: 0,
        left: sidebarOffset,  // Start after sidebar, not at 0
        width: `${window.innerWidth - sidebarOffset}px`,  // Available width after sidebar
        height: '100vh',
        zIndex: 1000,
        transform: 'none',
      };
    }

    return {
      position: 'fixed' as const,
      top: position.y,
      left: position.x,
      zIndex: 1000,
      transform: 'none',
    };
  };

  const getContentHeight = () => {
    if (isMinimized) return 0;
    if (isMaximized) return 'calc(100vh - 85px)';
    return size.height - 85; // Subtract header height
  };

  return (
    <div style={getModalStyles()}>
      <Resizable
        size={isMaximized || isMobile 
          ? { 
              width: isMobile ? '100vw' : `${window.innerWidth - getSidebarOffset()}px`,
              height: '100vh' 
            } 
          : size
        }
        onResize={handleResize}
        minWidth={isMobile ? window.innerWidth : minWidth}
        minHeight={isMobile ? window.innerHeight : minHeight}
        maxWidth={maxWidth || window.innerWidth}
        maxHeight={maxHeight || window.innerHeight}
        enable={{
          top: !isMaximized && !isMobile,
          right: !isMaximized && !isMobile,
          bottom: !isMaximized && !isMobile,
          left: !isMaximized && !isMobile,
          topRight: !isMaximized && !isMobile,
          bottomRight: !isMaximized && !isMobile,
          bottomLeft: !isMaximized && !isMobile,
          topLeft: !isMaximized && !isMobile,
        }}
        className={`bg-white/10 backdrop-blur-xl border border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.3)] overflow-hidden transition-all duration-200 ${
          isMaximized || isMobile ? 'rounded-none' : 'rounded-3xl'
        } ${isDragging ? 'shadow-[0_16px_64px_rgba(0,0,0,0.4)]' : ''}`}
      >
        {/* Header - This is the draggable area */}
        <div
          ref={headerRef}
          onMouseDown={isMobile ? undefined : handleMouseDown}
          className={`flex justify-between items-center p-4 md:p-6 border-b border-white/20 select-none transition-all duration-200 ${
            isMaximized || isMobile ? 'cursor-default' : isDragging ? 'cursor-grabbing' : 'cursor-grab'
          } ${isDragging ? 'bg-white/15' : 'bg-transparent'}`}
        >
          <div className="flex-1 pointer-events-none">
            {subtitle && (
              <p className="text-white/70 text-xs md:text-sm mb-1">{subtitle}</p>
            )}
            <h1 className="text-white text-lg md:text-2xl lg:text-3xl font-medium">{title}</h1>
          </div>
          
          {/* Window Controls */}
          <div className="flex items-center space-x-1 md:space-x-2 pointer-events-auto">
            {!isMobile && (
              <button
                onClick={handleMinimize}
                className="p-2 md:p-3 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-300 flex-shrink-0 touch-manipulation"
                title="Minimize"
              >
                <Minus className="w-4 h-4 md:w-5 md:h-5" />
              </button>
            )}
            {!isMobile && (
              <button
                onClick={handleMaximize}
                className="p-2 md:p-3 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-300 flex-shrink-0 touch-manipulation"
                title={isMaximized ? "Restore" : "Maximize"}
              >
                {isMaximized ? (
                  <Minimize2 className="w-4 h-4 md:w-5 md:h-5" />
                ) : (
                  <Maximize2 className="w-4 h-4 md:w-5 md:h-5" />
                )}
              </button>
            )}
            {onClose && (
              <button
                onClick={onClose}
                className="p-2 md:p-3 text-white/70 hover:text-white hover:bg-red-500/20 rounded-lg transition-all duration-300 flex-shrink-0 touch-manipulation"
                title="Close"
              >
                <X className="w-4 h-4 md:w-5 md:h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Content - This div is not draggable, only the header above is */}
        <div
          className="overflow-auto custom-scrollbar"
          style={{
            height: getContentHeight(),
            display: isMinimized ? 'none' : 'block',
          }}
        >
          <div className="p-3 sm:p-4 md:p-6 lg:p-8">
            {children}
          </div>
        </div>
      </Resizable>
    </div>
  );
};
