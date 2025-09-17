import React, { useState } from 'react';
import { Check, LucideIcon, Info } from 'lucide-react';

interface SelectableCardProps {
  id: string;
  title: string;
  description: string;
  icon?: LucideIcon;
  iconColor?: string;
  isSelected: boolean;
  onToggle: (id: string) => void;
  disabled?: boolean;
  className?: string;
  compact?: boolean; // New prop for compact mode
}

export function SelectableCard({
  id,
  title,
  description,
  icon: Icon,
  iconColor = 'text-blue-400',
  isSelected,
  onToggle,
  disabled = false,
  className = '',
  compact = false
}: SelectableCardProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  const handleClick = () => {
    if (!disabled) {
      onToggle(id);
    }
  };

  const handleInfoClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card selection when clicking info
    setShowTooltip(!showTooltip);
  };

  if (compact) {
    return (
      <div className="relative">
        <button
          onClick={handleClick}
          disabled={disabled}
          className={`
            relative group w-full text-center p-4 rounded-xl border-2 transition-all duration-300 backdrop-blur-sm
            ${isSelected
              ? 'border-purple-400 bg-purple-600/20 shadow-lg scale-[1.02]'
              : disabled
                ? 'border-white/10 bg-white/5 opacity-50 cursor-not-allowed'
                : 'border-white/20 bg-white/5 hover:border-white/30 hover:bg-white/10 hover:scale-[1.01]'
            }
            ${className}
          `}
        >
          {/* Selection indicator */}
          {isSelected && (
            <div className="absolute -top-2 -right-2 w-6 h-6 bg-purple-600 rounded-full border-2 border-white/20 flex items-center justify-center z-10">
              <Check className="w-3 h-3 text-white" />
            </div>
          )}

          {/* Info button */}
          <div
            onClick={handleInfoClick}
            className="absolute top-2 right-2 p-1 rounded-full bg-white/10 hover:bg-white/20 transition-colors duration-200 z-10 cursor-pointer touch-manipulation"
            title="More information"
          >
            <Info className="w-3 h-3 text-white/70 hover:text-white" />
          </div>

          {/* Icon */}
          {Icon && (
            <div className="mb-3">
              <Icon className={`w-8 h-8 mx-auto ${isSelected ? 'text-purple-400' : iconColor} transition-colors duration-200`} />
            </div>
          )}

          {/* Title only */}
          <h3 className={`text-sm font-semibold transition-colors duration-200 ${
            isSelected ? 'text-white' : 'text-white/90 group-hover:text-white'
          }`}>
            {title}
          </h3>

          {/* Hover effect */}
          <div className={`
            absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300
            ${!disabled && 'group-hover:opacity-100'}
            bg-gradient-to-br from-white/5 to-transparent pointer-events-none
          `} />
        </button>

        {/* Tooltip */}
        {showTooltip && (
          <div className="absolute top-full left-0 right-0 mt-2 p-3 bg-black/90 backdrop-blur-md rounded-lg border border-white/20 text-white text-xs leading-relaxed z-20 shadow-xl">
            {description}
            {/* Arrow pointing up */}
            <div className="absolute -top-1 left-4 w-2 h-2 bg-black/90 border-t border-l border-white/20 transform rotate-45" />
          </div>
        )}
      </div>
    );
  }

  // Original full layout
  return (
    <button
      onClick={handleClick}
      disabled={disabled}
      className={`
        relative group w-full text-left p-6 rounded-xl border-2 transition-all duration-300 backdrop-blur-sm
        ${isSelected
          ? 'border-purple-400 bg-purple-600/20 shadow-lg scale-[1.02]'
          : disabled
            ? 'border-white/10 bg-white/5 opacity-50 cursor-not-allowed'
            : 'border-white/20 bg-white/5 hover:border-white/30 hover:bg-white/10 hover:scale-[1.01]'
        }
        ${className}
      `}
    >
      {/* Selection indicator */}
      {isSelected && (
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-purple-600 rounded-full border-2 border-white/20 flex items-center justify-center">
          <Check className="w-3 h-3 text-white" />
        </div>
      )}

      {/* Icon */}
      {Icon && (
        <div className="mb-4">
          <Icon className={`w-8 h-8 ${isSelected ? 'text-purple-400' : iconColor} transition-colors duration-200`} />
        </div>
      )}

      {/* Content */}
      <div className="space-y-2">
        <h3 className={`text-lg font-semibold transition-colors duration-200 ${
          isSelected ? 'text-white' : 'text-white/90 group-hover:text-white'
        }`}>
          {title}
        </h3>
        
        <p className={`text-sm leading-relaxed transition-colors duration-200 ${
          isSelected ? 'text-white/80' : 'text-white/70 group-hover:text-white/80'
        }`}>
          {description}
        </p>
      </div>

      {/* Hover effect */}
      <div className={`
        absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300
        ${!disabled && 'group-hover:opacity-100'}
        bg-gradient-to-br from-white/5 to-transparent pointer-events-none
      `} />
    </button>
  );
}
