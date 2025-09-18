import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  AlertCircle, 
  CheckCircle2, 
  Info, 
  TrendingUp, 
  Users, 
  Clock, 
  MapPin,
  BookOpen,
  AlertTriangle
} from 'lucide-react';
import { Card, CardContent, CardHeader } from '../ui/Card.jsx';
import Badge from '../ui/Badge.jsx';
import { cn } from '../../utils/cn.js';

export default function ConstraintValidator({ 
  rooms, 
  subjects, 
  batches, 
  faculty, 
  days, 
  periodsPerDay,
  className = ''
}) {
  const validation = useMemo(() => {
    const errors = [];
    const warnings = [];
    const suggestions = [];

    // Basic existence checks
    if (rooms.length === 0) {
      errors.push({
        type: 'missing',
        icon: MapPin,
        title: 'No Rooms',
        description: 'Add at least one room to schedule classes',
        severity: 'error'
      });
    }

    if (subjects.length === 0) {
      errors.push({
        type: 'missing',
        icon: BookOpen,
        title: 'No Subjects',
        description: 'Define subjects that need to be scheduled',
        severity: 'error'
      });
    }

    if (batches.length === 0) {
      errors.push({
        type: 'missing',
        icon: Users,
        title: 'No Batches',
        description: 'Create student batches to assign subjects to',
        severity: 'error'
      });
    }

    if (faculty.length === 0) {
      errors.push({
        type: 'missing',
        icon: Users,
        title: 'No Faculty',
        description: 'Add faculty members to teach the subjects',
        severity: 'error'
      });
    }

    // Skip detailed validation if basic requirements not met
    if (errors.length > 0) {
      return { errors, warnings, suggestions, canGenerate: false };
    }

    // Calculate capacity requirements
    let totalRequiredPeriods = 0;
    let totalRequiredLabPeriods = 0;
    let totalRequiredLecturePeriods = 0;

    const subjectMap = Object.fromEntries(subjects.map(s => [s.id, s]));
    
    batches.forEach(batch => {
      batch.subjectIds.forEach(subjectId => {
        const subject = subjectMap[subjectId];
        if (subject) {
          const periodsNeeded = subject.sessionsPerWeek * subject.duration;
          totalRequiredPeriods += periodsNeeded;
          
          if (subject.roomTypeRequired === 'lab') {
            totalRequiredLabPeriods += periodsNeeded;
          } else {
            totalRequiredLecturePeriods += periodsNeeded;
          }
        }
      });
    });

    // Calculate available capacity
    const totalAvailablePeriods = days.length * periodsPerDay;
    const lectureRooms = rooms.filter(r => r.type === 'lecture');
    const labRooms = rooms.filter(r => r.type === 'lab');
    
    const totalLectureCapacity = lectureRooms.length * totalAvailablePeriods;
    const totalLabCapacity = labRooms.length * totalAvailablePeriods;
    const totalCapacity = totalLectureCapacity + totalLabCapacity;

    // Capacity validation
    if (totalRequiredPeriods > totalCapacity) {
      errors.push({
        type: 'capacity',
        icon: AlertCircle,
        title: 'Insufficient Total Capacity',
        description: `Need ${totalRequiredPeriods} periods but only ${totalCapacity} available`,
        details: `Shortage: ${totalRequiredPeriods - totalCapacity} periods`,
        severity: 'error'
      });
    }

    if (totalRequiredLecturePeriods > totalLectureCapacity) {
      errors.push({
        type: 'capacity',
        icon: MapPin,
        title: 'Insufficient Lecture Room Capacity',
        description: `Need ${totalRequiredLecturePeriods} lecture periods but only ${totalLectureCapacity} available`,
        details: `Add ${Math.ceil((totalRequiredLecturePeriods - totalLectureCapacity) / totalAvailablePeriods)} more lecture rooms`,
        severity: 'error'
      });
    }

    if (totalRequiredLabPeriods > totalLabCapacity) {
      errors.push({
        type: 'capacity',
        icon: MapPin,
        title: 'Insufficient Lab Capacity',
        description: `Need ${totalRequiredLabPeriods} lab periods but only ${totalLabCapacity} available`,
        details: `Add ${Math.ceil((totalRequiredLabPeriods - totalLabCapacity) / totalAvailablePeriods)} more labs`,
        severity: 'error'
      });
    }

    // Faculty capacity validation
    const facultyMap = Object.fromEntries(faculty.map(f => [f.id, f]));
    const subjectFacultyMap = {};
    
    subjects.forEach(subject => {
      const availableFaculty = faculty.filter(f => f.canTeach.includes(subject.id));
      subjectFacultyMap[subject.id] = availableFaculty;
      
      if (availableFaculty.length === 0) {
        errors.push({
          type: 'assignment',
          icon: Users,
          title: `No Faculty for ${subject.name}`,
          description: `Subject "${subject.name}" has no qualified faculty assigned`,
          details: 'Assign at least one faculty member who can teach this subject',
          severity: 'error'
        });
      }
    });

    // Calculate faculty workload requirements
    batches.forEach(batch => {
      batch.subjectIds.forEach(subjectId => {
        const subject = subjectMap[subjectId];
        if (subject && subjectFacultyMap[subjectId]) {
          const weeklyPeriods = subject.sessionsPerWeek * subject.duration;
          const availableFaculty = subjectFacultyMap[subjectId];
          
          const totalFacultyCapacity = availableFaculty.reduce((sum, f) => sum + f.maxPerWeek, 0);
          
          if (weeklyPeriods > totalFacultyCapacity) {
            errors.push({
              type: 'workload',
              icon: Clock,
              title: `Faculty Overload for ${subject.name}`,
              description: `Subject needs ${weeklyPeriods} periods/week but faculty can only handle ${totalFacultyCapacity}`,
              details: 'Increase faculty capacity or add more qualified faculty',
              severity: 'error'
            });
          }
        }
      });
    });

    // Room capacity validation for batches
    batches.forEach(batch => {
      const suitableRooms = rooms.filter(room => room.capacity >= batch.size);
      if (suitableRooms.length === 0) {
        errors.push({
          type: 'capacity',
          icon: Users,
          title: `No Suitable Rooms for ${batch.name}`,
          description: `Batch has ${batch.size} students but no room has sufficient capacity`,
          details: 'Increase room capacity or reduce batch size',
          severity: 'error'
        });
      }
    });

    // Warnings for high utilization
    const utilizationPercent = (totalRequiredPeriods / totalCapacity) * 100;
    if (utilizationPercent > 90) {
      warnings.push({
        type: 'utilization',
        icon: TrendingUp,
        title: 'Very High Capacity Utilization',
        description: `Using ${utilizationPercent.toFixed(1)}% of available capacity`,
        details: 'This may make scheduling very difficult',
        severity: 'warning'
      });
    } else if (utilizationPercent > 75) {
      warnings.push({
        type: 'utilization',
        icon: TrendingUp,
        title: 'High Capacity Utilization',
        description: `Using ${utilizationPercent.toFixed(1)}% of available capacity`,
        details: 'Consider adding more rooms or reducing requirements',
        severity: 'warning'
      });
    }

    // Suggestions for optimization
    if (errors.length === 0) {
      if (utilizationPercent < 50) {
        suggestions.push({
          type: 'optimization',
          icon: Info,
          title: 'Low Capacity Utilization',
          description: 'You have plenty of scheduling flexibility',
          details: `Only using ${utilizationPercent.toFixed(1)}% of capacity`,
          severity: 'info'
        });
      }

      if (days.length * periodsPerDay > 30) {
        suggestions.push({
          type: 'optimization',
          icon: Clock,
          title: 'Large Schedule Grid',
          description: 'Consider reducing days or periods per day for better management',
          severity: 'info'
        });
      }
    }

    return {
      errors,
      warnings,
      suggestions,
      canGenerate: errors.length === 0,
      stats: {
        totalRequiredPeriods,
        totalCapacity,
        utilizationPercent: Math.round(utilizationPercent * 10) / 10,
        lectureUtilization: totalLectureCapacity > 0 ? Math.round((totalRequiredLecturePeriods / totalLectureCapacity) * 1000) / 10 : 0,
        labUtilization: totalLabCapacity > 0 ? Math.round((totalRequiredLabPeriods / totalLabCapacity) * 1000) / 10 : 0
      }
    };
  }, [rooms, subjects, batches, faculty, days, periodsPerDay]);

  const getIconColor = (severity) => {
    switch (severity) {
      case 'error': return 'text-red-600 bg-red-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'info': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const renderIssueList = (issues, title, emptyMessage) => {
    if (issues.length === 0) {
      return (
        <p className="text-gray-500 text-sm italic">{emptyMessage}</p>
      );
    }

    return (
      <div className="space-y-3">
        {issues.map((issue, index) => {
          const Icon = issue.icon;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50 border border-gray-200"
            >
              <div className={cn(
                'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                getIconColor(issue.severity)
              )}>
                <Icon className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-gray-900">{issue.title}</h4>
                <p className="text-sm text-gray-600 mt-1">{issue.description}</p>
                {issue.details && (
                  <p className="text-xs text-gray-500 mt-1 italic">{issue.details}</p>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    );
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Status Overview */}
      <Card className={cn(
        'border-2',
        validation.canGenerate 
          ? 'border-green-200 bg-green-50' 
          : 'border-red-200 bg-red-50'
      )}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              {validation.canGenerate ? (
                <CheckCircle2 className="h-8 w-8 text-green-600 mt-1" />
              ) : (
                <AlertCircle className="h-8 w-8 text-red-600 mt-1" />
              )}
              
              <div>
                <h3 className={cn(
                  'text-xl font-semibold mb-2',
                  validation.canGenerate ? 'text-green-900' : 'text-red-900'
                )}>
                  {validation.canGenerate ? 'Ready to Generate!' : 'Issues Found'}
                </h3>
                
                <p className={cn(
                  'text-sm mb-3',
                  validation.canGenerate ? 'text-green-700' : 'text-red-700'
                )}>
                  {validation.canGenerate 
                    ? 'All constraints are satisfied and timetable generation should succeed.'
                    : `${validation.errors.length} error${validation.errors.length !== 1 ? 's' : ''} must be fixed before generating timetables.`
                  }
                </p>

                <div className="flex items-center space-x-4 text-sm">
                  <Badge variant={validation.errors.length > 0 ? 'danger' : 'success'}>
                    {validation.errors.length} Errors
                  </Badge>
                  <Badge variant={validation.warnings.length > 0 ? 'warning' : 'default'}>
                    {validation.warnings.length} Warnings  
                  </Badge>
                  <Badge variant="info">
                    {validation.suggestions.length} Suggestions
                  </Badge>
                </div>
              </div>
            </div>

            {validation.stats && (
              <div className="text-right">
                <div className="text-3xl font-bold text-gray-900">
                  {validation.stats.utilizationPercent}%
                </div>
                <div className="text-sm text-gray-500">Capacity Used</div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Detailed Issues */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Errors */}
        <Card className="border-red-200">
          <CardHeader className="pb-3">
            <h3 className="text-lg font-semibold text-red-900 flex items-center space-x-2">
              <AlertCircle className="h-5 w-5" />
              <span>Errors ({validation.errors.length})</span>
            </h3>
          </CardHeader>
          <CardContent>
            {renderIssueList(validation.errors, 'Errors', 'No errors found!')}
          </CardContent>
        </Card>

        {/* Warnings */}
        <Card className="border-yellow-200">
          <CardHeader className="pb-3">
            <h3 className="text-lg font-semibold text-yellow-900 flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5" />
              <span>Warnings ({validation.warnings.length})</span>
            </h3>
          </CardHeader>
          <CardContent>
            {renderIssueList(validation.warnings, 'Warnings', 'No warnings!')}
          </CardContent>
        </Card>

        {/* Suggestions */}
        <Card className="border-blue-200">
          <CardHeader className="pb-3">
            <h3 className="text-lg font-semibold text-blue-900 flex items-center space-x-2">
              <Info className="h-5 w-5" />
              <span>Suggestions ({validation.suggestions.length})</span>
            </h3>
          </CardHeader>
          <CardContent>
            {renderIssueList(validation.suggestions, 'Suggestions', 'All good!')}
          </CardContent>
        </Card>
      </div>

      {/* Capacity Breakdown */}
      {validation.stats && (
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">Capacity Analysis</h3>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {validation.stats.totalRequiredPeriods}
                </div>
                <div className="text-sm text-gray-600">Required Periods</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {validation.stats.totalCapacity}
                </div>
                <div className="text-sm text-gray-600">Available Periods</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">
                  {validation.stats.lectureUtilization}%
                </div>
                <div className="text-sm text-gray-600">Lecture Rooms</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {validation.stats.labUtilization}%
                </div>
                <div className="text-sm text-gray-600">Lab Rooms</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}