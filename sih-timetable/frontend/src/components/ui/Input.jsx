import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn.js';

const Input = React.forwardRef(({
  className = '',
  type = 'text',
  label,
  error,
  helperText,
  icon: Icon,
  animate = true,
  ...props
}, ref) => {
  const Component = animate ? motion.input : 'input';
  
  const animationProps = animate ? {
    whileFocus: { scale: 1.01 },
    transition: { type: 'spring', stiffness: 400, damping: 17 }
  } : {};

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Icon className="h-5 w-5 text-gray-400" />
          </div>
        )}
        <Component
          type={type}
          className={cn(
            'block w-full rounded-lg border-gray-300 shadow-sm',
            'focus:border-blue-500 focus:ring-blue-500 focus:ring-1',
            'transition-all duration-200',
            'disabled:bg-gray-50 disabled:text-gray-500',
            Icon && 'pl-10',
            error && 'border-red-300 focus:border-red-500 focus:ring-red-500',
            className
          )}
          ref={ref}
          {...animationProps}
          {...props}
        />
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
      {helperText && !error && (
        <p className="mt-1 text-sm text-gray-500">
          {helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;