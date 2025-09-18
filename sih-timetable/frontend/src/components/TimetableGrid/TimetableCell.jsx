import React from 'react';
import { motion } from 'framer-motion';
import { Clock, MapPin, User, BookOpen } from 'lucide-react';
import { cn } from '../../utils/cn.js';

const subjectColors = {
  'S1': 'from-blue-500 to-blue-600',
  'S2': 'from-green-500 to-green-600', 
  'S3': 'from-purple-500 to-purple-600',
  'S4': 'from-pink-500 to-pink-600',
  'S5': 'from-yellow-500 to-orange-500',
  'S6': 'from-indigo-500 to-indigo-600',
  'S7': 'from-red-500 to-red-600',
  'S8': 'from-teal-500 to-teal-600',
  'S9': 'from-cyan-500 to-cyan-600',
  'S10': 'from-amber-500 to-amber-600'
};

const getSubjectColor = (subjectId) => {
  return subjectColors[subjectId] || 'from-gray-500 to-gray-600';
};

export default function TimetableCell({ 
  slot, 
  isEmpty = false, 
  isSpan = false,
  onClick,
  isHighlighted = false,
  showDetails = true,
  compact = false
}) {
  if (isEmpty) {
    return (
      <motion.div
        className="h-full min-h-[80px] rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center bg-gray-50/50 hover:bg-gray-100/50 transition-colors"
        whileHover={{ scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 400, damping: 17 }}
      >
        <span className="text-xs text-gray-400 font-medium">Free</span>
      </motion.div>
    );
  }

  if (isSpan) {
    return (
      <div className="h-full min-h-[80px] flex items-center justify-center">
        <div className="text-xs text-gray-400 rotate-90 whitespace-nowrap">
          continues...
        </div>
      </div>
    );
  }

  const colorClass = getSubjectColor(slot.subjectId);

  return (
    <motion.div
      className={cn(
        'h-full min-h-[80px] rounded-lg p-3 text-white shadow-sm cursor-pointer relative overflow-hidden',
        `bg-gradient-to-br ${colorClass}`,
        isHighlighted && 'ring-2 ring-yellow-400 ring-opacity-75 shadow-lg',
        compact ? 'min-h-[60px] p-2' : 'min-h-[80px] p-3'
      )}
      whileHover={{ 
        scale: 1.02, 
        y: -2,
        boxShadow: '0 10px 25px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'
      }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      layout
      layoutId={`slot-${slot.subjectId}-${slot.dayIdx}-${slot.periodIdx}`}
      transition={{ type: 'spring', stiffness: 400, damping: 17 }}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-16 h-16 rounded-full bg-white transform translate-x-8 -translate-y-8"></div>
        <div className="absolute bottom-0 left-0 w-12 h-12 rounded-full bg-white transform -translate-x-6 translate-y-6"></div>
      </div>

      <div className="relative z-10 flex flex-col h-full justify-between">
        <div className="space-y-1">
          <h4 className={cn(
            'font-semibold leading-tight line-clamp-2',
            compact ? 'text-xs' : 'text-sm'
          )}>
            {slot.subject?.name || `Subject ${slot.subjectId}`}
          </h4>
          
          {showDetails && (
            <div className={cn(
              'space-y-1 opacity-90',
              compact ? 'text-xs' : 'text-xs'
            )}>
              <div className="flex items-center space-x-1">
                <MapPin className="h-3 w-3 flex-shrink-0" />
                <span className="truncate">{slot.room?.name || slot.roomId}</span>
              </div>
              <div className="flex items-center space-x-1">
                <User className="h-3 w-3 flex-shrink-0" />
                <span className="truncate">{slot.faculty?.name || slot.facultyId}</span>
              </div>
            </div>
          )}
        </div>
        
        <div className="flex items-center justify-between">
          {slot.duration > 1 && (
            <div className={cn(
              'flex items-center space-x-1 opacity-80',
              compact ? 'text-xs' : 'text-xs'
            )}>
              <Clock className="h-3 w-3" />
              <span>{slot.duration}p</span>
            </div>
          )}
          
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-white rounded-full opacity-60"></div>
            <div className="w-1 h-1 bg-white rounded-full opacity-40"></div>
          </div>
        </div>
      </div>

      {/* Hover Effect Overlay */}
      <motion.div
        className="absolute inset-0 bg-white opacity-0 rounded-lg"
        whileHover={{ opacity: 0.1 }}
        transition={{ duration: 0.2 }}
      />
    </motion.div>
  );
}