import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn.js';

const variants = {
  default: 'bg-gray-100 text-gray-800 hover:bg-gray-200',
  primary: 'bg-blue-100 text-blue-800 hover:bg-blue-200',
  secondary: 'bg-purple-100 text-purple-800 hover:bg-purple-200',
  success: 'bg-green-100 text-green-800 hover:bg-green-200',
  warning: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
  danger: 'bg-red-100 text-red-800 hover:bg-red-200',
  info: 'bg-cyan-100 text-cyan-800 hover:bg-cyan-200',
  outline: 'border border-gray-300 text-gray-700 hover:bg-gray-50',
  solid: 'bg-gray-900 text-white hover:bg-gray-800'
};

const sizes = {
  sm: 'px-2 py-1 text-xs',
  md: 'px-2.5 py-1.5 text-sm',
  lg: 'px-3 py-2 text-base'
};

export default function Badge({
  children,
  variant = 'default',
  size = 'sm',
  className = '',
  animate = true,
  onClick,
  ...props
}) {
  const Component = animate ? motion.span : 'span';
  
  const animationProps = animate ? {
    whileHover: onClick ? { scale: 1.05 } : undefined,
    whileTap: onClick ? { scale: 0.95 } : undefined,
    transition: { type: 'spring', stiffness: 400, damping: 17 }
  } : {};

  return (
    <Component
      className={cn(
        'inline-flex items-center justify-center font-medium rounded-full transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
        onClick && 'cursor-pointer',
        variants[variant],
        sizes[size],
        className
      )}
      onClick={onClick}
      {...animationProps}
      {...props}
    >
      {children}
    </Component>
  );
}