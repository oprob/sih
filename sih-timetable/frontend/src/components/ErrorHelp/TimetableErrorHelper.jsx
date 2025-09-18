import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertTriangle, 
  Lightbulb, 
  CheckCircle, 
  Users, 
  MapPin, 
  Clock, 
  BookOpen,
  Plus,
  Minus,
  RefreshCw,
  HelpCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import Badge from '../ui/Badge.jsx';
import { cn } from '../../utils/cn.js';

const commonSolutions = [
  {
    id: 'add-rooms',
    title: 'Add More Rooms',
    description: 'Insufficient room capacity is the most common issue',
    icon: MapPin,
    color: 'blue',
    steps: [
      'Go to Dashboard → Rooms',
      'Add more lecture halls or laboratories',
      'Ensure room capacity matches batch sizes',
      'Consider different room types (lecture vs lab)'
    ]
  },
  {
    id: 'reduce-requirements',
    title: 'Reduce Session Requirements',
    description: 'Too many sessions may exceed available capacity',
    icon: Clock,
    color: 'yellow',
    steps: [
      'Go to Dashboard → Subjects',
      'Reduce sessions per week for some subjects',
      'Consider shorter session durations',
      'Remove non-essential subjects temporarily'
    ]
  },
  {
    id: 'add-faculty',
    title: 'Assign More Faculty',
    description: 'Faculty may be overloaded or missing for subjects',
    icon: Users,
    color: 'green',
    steps: [
      'Go to Dashboard → Faculty',
      'Add more faculty members',
      'Increase weekly capacity for existing faculty',
      'Ensure all subjects have qualified teachers'
    ]
  },
  {
    id: 'optimize-schedule',
    title: 'Optimize Schedule Settings',
    description: 'Adjust working days and periods for better flexibility',
    icon: RefreshCw,
    color: 'purple',
    steps: [
      'Go to Dashboard → Constraints',
      'Increase periods per day (if feasible)',
      'Add Saturday as working day',
      'Consider split sessions or different timings'
    ]
  }
];

const quickFixes = [
  {
    title: 'Load Sample Data',
    description: 'Try with working sample configuration',
    action: 'loadSample',
    icon: CheckCircle,
    color: 'green'
  },
  {
    title: 'Reset All Data', 
    description: 'Start fresh with empty configuration',
    action: 'resetAll',
    icon: RefreshCw,
    color: 'red'
  },
  {
    title: 'Increase Time Limit',
    description: 'Allow more time for solution finding',
    action: 'increaseTimeLimit',
    icon: Clock,
    color: 'blue'
  }
];

export default function TimetableErrorHelper({ 
  error, 
  onLoadSample, 
  onResetData, 
  onRetry,
  onIncreaseTimeLimit,
  className = '' 
}) {
  const [expandedSolution, setExpandedSolution] = useState(null);

  const handleQuickFix = (action) => {
    switch (action) {
      case 'loadSample':
        onLoadSample?.();
        break;
      case 'resetAll':
        if (confirm('Are you sure you want to reset all data? This cannot be undone.')) {
          onResetData?.();
        }
        break;
      case 'increaseTimeLimit':
        onIncreaseTimeLimit?.();
        break;
    }
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Error Display */}
      <Card className="border-red-200 bg-red-50">
        <CardContent className="p-6">
          <div className="flex items-start space-x-4">
            <AlertTriangle className="h-8 w-8 text-red-600 mt-1 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="text-xl font-semibold text-red-900 mb-2">
                Timetable Generation Failed
              </h3>
              <p className="text-red-700 mb-4">
                {error || 'No valid timetable solutions found. Please check your constraints and try again.'}
              </p>
              <div className="flex items-center space-x-3">
                <Button onClick={onRetry} variant="outline" size="sm">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Try Again
                </Button>
                <Badge variant="danger">Generation Failed</Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Fixes */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
            <Lightbulb className="h-5 w-5 text-yellow-600" />
            <span>Quick Fixes</span>
          </h3>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickFixes.map((fix) => {
              const Icon = fix.icon;
              return (
                <motion.div
                  key={fix.action}
                  className={cn(
                    'p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-md',
                    fix.color === 'green' && 'border-green-200 bg-green-50 hover:border-green-300',
                    fix.color === 'red' && 'border-red-200 bg-red-50 hover:border-red-300',
                    fix.color === 'blue' && 'border-blue-200 bg-blue-50 hover:border-blue-300'
                  )}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleQuickFix(fix.action)}
                >
                  <div className="flex items-start space-x-3">
                    <div className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center',
                      fix.color === 'green' && 'bg-green-100 text-green-600',
                      fix.color === 'red' && 'bg-red-100 text-red-600',
                      fix.color === 'blue' && 'bg-blue-100 text-blue-600'
                    )}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 mb-1">
                        {fix.title}
                      </h4>
                      <p className="text-sm text-gray-600">
                        {fix.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Detailed Solutions */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
            <HelpCircle className="h-5 w-5 text-blue-600" />
            <span>Common Solutions</span>
          </h3>
          <p className="text-gray-600 text-sm">
            Step-by-step guides to fix scheduling constraints
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {commonSolutions.map((solution, index) => {
              const Icon = solution.icon;
              const isExpanded = expandedSolution === solution.id;
              
              return (
                <motion.div
                  key={solution.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="border border-gray-200 rounded-lg overflow-hidden"
                >
                  <div
                    className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => setExpandedSolution(
                      isExpanded ? null : solution.id
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={cn(
                          'w-10 h-10 rounded-lg flex items-center justify-center',
                          solution.color === 'blue' && 'bg-blue-100 text-blue-600',
                          solution.color === 'yellow' && 'bg-yellow-100 text-yellow-600',
                          solution.color === 'green' && 'bg-green-100 text-green-600',
                          solution.color === 'purple' && 'bg-purple-100 text-purple-600'
                        )}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {solution.title}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {solution.description}
                          </p>
                        </div>
                      </div>
                      <motion.div
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <Plus className="h-5 w-5 text-gray-400" />
                      </motion.div>
                    </div>
                  </div>
                  
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="border-t border-gray-200 bg-gray-50"
                      >
                        <div className="p-4">
                          <h5 className="font-medium text-gray-900 mb-3">
                            Step-by-step solution:
                          </h5>
                          <ol className="space-y-2">
                            {solution.steps.map((step, stepIndex) => (
                              <li 
                                key={stepIndex} 
                                className="flex items-start space-x-3 text-sm"
                              >
                                <div className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium mt-0.5">
                                  {stepIndex + 1}
                                </div>
                                <span className="text-gray-700">{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Help Resources */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-6">
          <div className="text-center">
            <BookOpen className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-blue-900 mb-2">
              Need More Help?
            </h3>
            <p className="text-blue-700 mb-4">
              Check our documentation or try the sample data to understand how constraints work.
            </p>
            <div className="flex justify-center space-x-3">
              <Button variant="outline" onClick={onLoadSample}>
                <CheckCircle className="h-4 w-4 mr-2" />
                Load Sample Data
              </Button>
              <Button variant="ghost" className="text-blue-600">
                <BookOpen className="h-4 w-4 mr-2" />
                View Documentation
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}