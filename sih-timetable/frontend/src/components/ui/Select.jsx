import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check, Search } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export default function Select({
  options = [],
  value,
  onChange,
  placeholder = 'Select an option...',
  label,
  error,
  multiple = false,
  searchable = false,
  disabled = false,
  className = '',
  ...props
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  const filteredOptions = searchable && searchTerm
    ? options.filter(option => 
        option.label.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : options;

  const selectedOptions = multiple 
    ? (Array.isArray(value) ? value : [])
    : value ? [value] : [];

  const displayValue = () => {
    if (selectedOptions.length === 0) return placeholder;
    
    if (multiple) {
      if (selectedOptions.length === 1) {
        const option = options.find(opt => opt.value === selectedOptions[0]);
        return option?.label || selectedOptions[0];
      }
      return `${selectedOptions.length} selected`;
    }
    
    const option = options.find(opt => opt.value === selectedOptions[0]);
    return option?.label || selectedOptions[0];
  };

  const handleSelect = (optionValue) => {
    if (multiple) {
      const newValue = selectedOptions.includes(optionValue)
        ? selectedOptions.filter(v => v !== optionValue)
        : [...selectedOptions, optionValue];
      onChange?.(newValue);
    } else {
      onChange?.(optionValue);
      setIsOpen(false);
    }
  };

  const isSelected = (optionValue) => selectedOptions.includes(optionValue);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && searchable && searchRef.current) {
      searchRef.current.focus();
    }
  }, [isOpen, searchable]);

  return (
    <div className="relative w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      
      <div ref={dropdownRef} className="relative">
        <motion.button
          type="button"
          className={cn(
            'relative w-full bg-white border border-gray-300 rounded-lg shadow-sm',
            'pl-3 pr-10 py-2 text-left cursor-pointer',
            'focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500',
            'transition-all duration-200',
            disabled && 'bg-gray-50 cursor-not-allowed opacity-50',
            error && 'border-red-300 focus:border-red-500 focus:ring-red-500',
            className
          )}
          onClick={() => !disabled && setIsOpen(!isOpen)}
          whileTap={{ scale: disabled ? 1 : 0.99 }}
          disabled={disabled}
          {...props}
        >
          <span className={cn(
            'block truncate',
            selectedOptions.length === 0 && 'text-gray-500'
          )}>
            {displayValue()}
          </span>
          <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
            <ChevronDown
              className={cn(
                'h-4 w-4 text-gray-400 transition-transform duration-200',
                isOpen && 'transform rotate-180'
              )}
            />
          </span>
        </motion.button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              className="absolute z-10 mt-1 w-full bg-white shadow-lg max-h-60 rounded-lg border border-gray-200 overflow-hidden"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
            >
              {searchable && (
                <div className="p-2 border-b border-gray-200">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      ref={searchRef}
                      type="text"
                      placeholder="Search options..."
                      className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="max-h-48 overflow-auto py-1">
                {filteredOptions.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-gray-500 text-center">
                    No options found
                  </div>
                ) : (
                  filteredOptions.map((option) => (
                    <motion.div
                      key={option.value}
                      className={cn(
                        'relative cursor-pointer select-none py-2 pl-3 pr-9 hover:bg-blue-50',
                        isSelected(option.value) && 'bg-blue-100 text-blue-900'
                      )}
                      onClick={() => handleSelect(option.value)}
                      whileHover={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <div className="flex items-center">
                        <span className={cn(
                          'block truncate',
                          isSelected(option.value) && 'font-medium'
                        )}>
                          {option.label}
                        </span>
                        {option.description && (
                          <span className="ml-2 text-xs text-gray-500">
                            {option.description}
                          </span>
                        )}
                      </div>
                      {isSelected(option.value) && (
                        <span className="absolute inset-y-0 right-0 flex items-center pr-4">
                          <Check className="h-4 w-4 text-blue-600" />
                        </span>
                      )}
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {error && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1 text-sm text-red-600"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
}