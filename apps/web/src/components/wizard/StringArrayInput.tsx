import React, { useState } from 'react';
import { Plus, X } from 'lucide-react';

interface StringArrayInputProps {
  label: string;
  description?: string;
  placeholder: string;
  values: string[];
  onChange: (values: string[]) => void;
  maxItems?: number;
  error?: string;
  warning?: string;
}

export function StringArrayInput({ 
  label, 
  description, 
  placeholder, 
  values, 
  onChange, 
  maxItems = 10,
  error,
  warning 
}: StringArrayInputProps) {
  const [inputValue, setInputValue] = useState('');

  const handleAdd = () => {
    const trimmedValue = inputValue.trim();
    if (trimmedValue && !values.includes(trimmedValue) && values.length < maxItems) {
      onChange([...values, trimmedValue]);
      setInputValue('');
    }
  };

  const handleRemove = (index: number) => {
    onChange(values.filter((_, i) => i !== index));
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  };

  const canAdd = inputValue.trim() && !values.includes(inputValue.trim()) && values.length < maxItems;

  return (
    <div>
      <label className="block text-sm font-medium text-white mb-2">
        {label} {values.length > 0 && <span className="text-white/60">({values.length}/{maxItems})</span>}
      </label>
      
      {description && (
        <p className="text-sm text-white/60 mb-3">{description}</p>
      )}

      {/* Input field */}
      <div className="flex gap-2 mb-3">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={placeholder}
          className={`flex-1 px-4 py-3 rounded-lg bg-white/10 border text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:border-transparent backdrop-blur-sm transition-all duration-200 ${
            error 
              ? 'border-red-400 focus:ring-red-500' 
              : 'border-white/20 focus:ring-blue-500'
          }`}
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={!canAdd}
          className={`px-4 py-3 rounded-lg border transition-all duration-200 ${
            canAdd
              ? 'bg-blue-500/20 border-blue-400/50 text-blue-400 hover:bg-blue-500/30'
              : 'bg-white/5 border-white/10 text-white/30 cursor-not-allowed'
          }`}
        >
          <Plus size={18} />
        </button>
      </div>

      {/* Error/Warning messages */}
      {error && (
        <div className="mb-3 text-red-400 text-sm">{error}</div>
      )}
      {warning && !error && (
        <div className="mb-3 text-yellow-400 text-sm">{warning}</div>
      )}

      {/* List of added items */}
      {values.length > 0 && (
        <div className="space-y-2">
          {values.map((value, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10"
            >
              <span className="text-white text-sm">{value}</span>
              <button
                type="button"
                onClick={() => handleRemove(index)}
                className="text-white/50 hover:text-red-400 transition-colors duration-200"
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {values.length === 0 && (
        <div className="p-4 bg-white/5 rounded-lg border border-dashed border-white/20 text-center">
          <p className="text-white/50 text-sm">No items added yet</p>
        </div>
      )}
    </div>
  );
}
