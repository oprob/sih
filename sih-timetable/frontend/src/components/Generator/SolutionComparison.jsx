import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart3, 
  TrendingUp, 
  Award, 
  Clock, 
  Users, 
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Info,
  ChevronDown,
  Star
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import Badge from '../ui/Badge.jsx';
import { cn } from '../../utils/cn.js';

export default function SolutionComparison({ solutions, selectedIndex, onSelectSolution }) {
  const [expandedSolution, setExpandedSolution] = useState(null);
  const [sortBy, setSortBy] = useState('score');

  const calculateSolutionMetrics = (solution, index) => {
    const assignments = solution.assignments || [];
    const totalSlots = assignments.length;
    
    // Calculate efficiency score
    const uniqueFaculty = new Set(assignments.map(a => a.facultyId)).size;
    const uniqueRooms = new Set(assignments.map(a => a.roomId)).size;
    const uniqueSubjects = new Set(assignments.map(a => a.subjectId)).size;
    
    // Distribution score (how well spread out the sessions are)
    const dayDistribution = {};
    assignments.forEach(a => {
      dayDistribution[a.dayIdx] = (dayDistribution[a.dayIdx] || 0) + 1;
    });
    
    const distributionVariance = Object.values(dayDistribution).reduce((sum, count, _, arr) => {
      const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
      return sum + Math.pow(count - avg, 2);
    }, 0) / Object.keys(dayDistribution).length;
    
    const distributionScore = Math.max(0, 100 - distributionVariance * 5);
    
    // Resource utilization
    const resourceUtilization = ((uniqueFaculty + uniqueRooms) / (uniqueFaculty + uniqueRooms + uniqueSubjects)) * 100;
    
    // Overall quality score
    const qualityScore = (distributionScore + resourceUtilization) / 2;
    
    return {
      index,
      totalSlots,
      uniqueFaculty,
      uniqueRooms,
      uniqueSubjects,
      distributionScore: Math.round(distributionScore),
      resourceUtilization: Math.round(resourceUtilization),
      qualityScore: Math.round(qualityScore),
      conflicts: solution.conflicts || 0,
      efficiency: Math.round((totalSlots / (totalSlots + (solution.conflicts || 0))) * 100)
    };
  };

  const solutionMetrics = solutions.map(calculateSolutionMetrics);
  
  const sortedSolutions = [...solutionMetrics].sort((a, b) => {
    switch (sortBy) {
      case 'score':
        return b.qualityScore - a.qualityScore;
      case 'efficiency':
        return b.efficiency - a.efficiency;
      case 'conflicts':
        return a.conflicts - b.conflicts;
      case 'slots':
        return b.totalSlots - a.totalSlots;
      default:
        return 0;
    }
  });

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-600 bg-green-100';
    if (score >= 75) return 'text-blue-600 bg-blue-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getScoreIcon = (score) => {
    if (score >= 90) return CheckCircle2;
    if (score >= 75) return TrendingUp;
    if (score >= 60) return AlertTriangle;
    return AlertTriangle;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
            <BarChart3 className="h-5 w-5 text-purple-600" />
            <span>Solution Comparison</span>
          </h3>
          <p className="text-sm text-gray-600">
            Compare and analyze {solutions.length} generated timetable solutions
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          >
            <option value="score">Quality Score</option>
            <option value="efficiency">Efficiency</option>
            <option value="conflicts">Conflicts</option>
            <option value="slots">Total Slots</option>
          </select>
        </div>
      </div>

      {/* Solutions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {sortedSolutions.map((metrics, displayIndex) => {
            const isSelected = metrics.index === selectedIndex;
            const isExpanded = expandedSolution === metrics.index;
            const ScoreIcon = getScoreIcon(metrics.qualityScore);
            
            return (
              <motion.div
                key={metrics.index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: displayIndex * 0.1 }}
                layout
              >
                <Card 
                  className={cn(
                    'cursor-pointer transition-all duration-200 hover:shadow-lg',
                    isSelected && 'ring-2 ring-purple-500 shadow-lg'
                  )}
                  onClick={() => onSelectSolution(metrics.index)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={cn(
                          'w-10 h-10 rounded-lg flex items-center justify-center',
                          isSelected 
                            ? 'bg-purple-100 text-purple-600' 
                            : 'bg-gray-100 text-gray-600'
                        )}>
                          <span className="font-bold">#{metrics.index + 1}</span>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">
                            Solution {metrics.index + 1}
                          </h4>
                          {isSelected && (
                            <Badge variant="primary" size="sm">
                              <Star className="h-3 w-3 mr-1" />
                              Active
                            </Badge>
                          )}
                        </div>
                      </div>
                      
                      <div className={cn(
                        'flex items-center space-x-1 px-2 py-1 rounded-full text-sm font-medium',
                        getScoreColor(metrics.qualityScore)
                      )}>
                        <ScoreIcon className="h-4 w-4" />
                        <span>{metrics.qualityScore}</span>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    {/* Key Metrics */}
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">
                          {metrics.totalSlots}
                        </div>
                        <div className="text-xs text-gray-500">Total Slots</div>
                      </div>
                      
                      <div className="text-center">
                        <div className="text-2xl font-bold text-gray-900">
                          {metrics.efficiency}%
                        </div>
                        <div className="text-xs text-gray-500">Efficiency</div>
                      </div>
                    </div>
                    
                    {/* Quick Stats */}
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 flex items-center space-x-1">
                          <Users className="h-3 w-3" />
                          <span>Faculty</span>
                        </span>
                        <span className="font-medium">{metrics.uniqueFaculty}</span>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 flex items-center space-x-1">
                          <MapPin className="h-3 w-3" />
                          <span>Rooms</span>
                        </span>
                        <span className="font-medium">{metrics.uniqueRooms}</span>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 flex items-center space-x-1">
                          <AlertTriangle className="h-3 w-3" />
                          <span>Conflicts</span>
                        </span>
                        <span className={cn(
                          'font-medium',
                          metrics.conflicts === 0 ? 'text-green-600' : 'text-red-600'
                        )}>
                          {metrics.conflicts}
                        </span>
                      </div>
                    </div>
                    
                    {/* Expand/Collapse Button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedSolution(
                          isExpanded ? null : metrics.index
                        );
                      }}
                      className="w-full flex items-center justify-center space-x-2"
                    >
                      <span>{isExpanded ? 'Less' : 'More'} Details</span>
                      <ChevronDown className={cn(
                        'h-4 w-4 transition-transform',
                        isExpanded && 'rotate-180'
                      )} />
                    </Button>
                    
                    {/* Expanded Details */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="mt-4 pt-4 border-t border-gray-200"
                        >
                          <div className="space-y-3">
                            <div>
                              <div className="flex items-center justify-between text-sm mb-1">
                                <span className="text-gray-600">Distribution Score</span>
                                <span className="font-medium">{metrics.distributionScore}%</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-blue-500 h-2 rounded-full transition-all duration-1000"
                                  style={{ width: `${metrics.distributionScore}%` }}
                                />
                              </div>
                            </div>
                            
                            <div>
                              <div className="flex items-center justify-between text-sm mb-1">
                                <span className="text-gray-600">Resource Utilization</span>
                                <span className="font-medium">{metrics.resourceUtilization}%</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-green-500 h-2 rounded-full transition-all duration-1000"
                                  style={{ width: `${metrics.resourceUtilization}%` }}
                                />
                              </div>
                            </div>
                            
                            <div className="bg-gray-50 rounded-lg p-3 mt-3">
                              <div className="text-xs text-gray-600 space-y-1">
                                <p>• <strong>Subjects:</strong> {metrics.uniqueSubjects} different subjects scheduled</p>
                                <p>• <strong>Quality:</strong> {
                                  metrics.qualityScore >= 90 ? 'Excellent distribution and resource usage' :
                                  metrics.qualityScore >= 75 ? 'Good balance across parameters' :
                                  metrics.qualityScore >= 60 ? 'Acceptable with room for improvement' :
                                  'Needs optimization'
                                }</p>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Summary Stats */}
      {solutions.length > 1 && (
        <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
          <CardContent className="p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <Award className="h-5 w-5 text-purple-600" />
              <span>Performance Summary</span>
            </h4>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {Math.max(...solutionMetrics.map(m => m.qualityScore))}
                </div>
                <div className="text-sm text-gray-600">Best Score</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {Math.round(solutionMetrics.reduce((sum, m) => sum + m.qualityScore, 0) / solutionMetrics.length)}
                </div>
                <div className="text-sm text-gray-600">Average Score</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {solutionMetrics.filter(m => m.conflicts === 0).length}
                </div>
                <div className="text-sm text-gray-600">Conflict-Free</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {Math.max(...solutionMetrics.map(m => m.totalSlots))}
                </div>
                <div className="text-sm text-gray-600">Max Slots</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}