import React from 'react';
import { Check } from 'lucide-react';

interface MultiSelectOption {
  id: string;
  label: string;
  description?: string;
}

interface MultiSelectTagsProps {
  label: string;
  options: MultiSelectOption[];
  selectedIds: string[];
  onChange: (selectedIds: string[]) => void;
  className?: string;
}

export function MultiSelectTags({
  label,
  options,
  selectedIds,
  onChange,
  className = ""
}: MultiSelectTagsProps) {
  const handleToggle = (optionId: string) => {
    const newSelection = selectedIds.includes(optionId)
      ? selectedIds.filter(id => id !== optionId)
      : [...selectedIds, optionId];
    
    onChange(newSelection);
  };

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-white mb-3">
        {label}
      </label>
      
      <div className="flex flex-wrap gap-3">
        {options.map((option) => {
          const isSelected = selectedIds.includes(option.id);
          
          return (
            <button
              key={option.id}
              onClick={() => handleToggle(option.id)}
              className={`
                relative px-4 py-3 rounded-lg font-medium text-sm transition-all duration-200
                border backdrop-blur-sm group
                ${isSelected
                  ? 'bg-purple-500/20 border-purple-400 text-white shadow-lg'
                  : 'bg-white/5 border-white/20 text-white/80 hover:bg-white/10 hover:border-white/30 hover:text-white'
                }
              `}
              title={option.description}
            >
              <div className="flex items-center gap-2">
                {isSelected && (
                  <Check className="w-4 h-4 text-purple-400" />
                )}
                <span>{option.label}</span>
              </div>
              
              {/* Selection indicator */}
              {isSelected && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-purple-400 rounded-full border-2 border-white/20" />
              )}
            </button>
          );
        })}
      </div>
      
      {selectedIds.length > 0 && (
        <div className="mt-3 text-sm text-white/60">
          {selectedIds.length} metric{selectedIds.length !== 1 ? 's' : ''} selected
        </div>
      )}
    </div>
  );
}
