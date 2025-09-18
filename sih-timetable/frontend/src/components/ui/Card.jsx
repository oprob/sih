import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn.js';

export function Card({ 
  children, 
  className = '', 
  animate = true, 
  hover = false,
  ...props 
}) {
  const Component = animate ? motion.div : 'div';
  
  const animationProps = animate ? {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3 },
    ...(hover && {
      whileHover: { y: -2, boxShadow: '0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)' }
    })
  } : {};

  return (
    <Component
      className={cn(
        'bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden',
        className
      )}
      {...animationProps}
      {...props}
    >
      {children}
    </Component>
  );
}

export function CardHeader({ 
  children, 
  className = '', 
  ...props 
}) {
  return (
    <div 
      className={cn('px-6 py-4 border-b border-gray-200', className)} 
      {...props}
    >
      {children}
    </div>
  );
}

export function CardContent({ 
  children, 
  className = '', 
  ...props 
}) {
  return (
    <div 
      className={cn('px-6 py-4', className)} 
      {...props}
    >
      {children}
    </div>
  );
}

export function CardFooter({ 
  children, 
  className = '', 
  ...props 
}) {
  return (
    <div 
      className={cn('px-6 py-4 border-t border-gray-200 bg-gray-50', className)} 
      {...props}
    >
      {children}
    </div>
  );
}