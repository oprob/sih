import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Calendar, Clock, MapPin, AlertCircle, Info, CheckCircle } from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import Button from '../ui/Button.jsx';
import { Card, CardContent, CardHeader } from '../ui/Card.jsx';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';
import { cn } from '../../utils/cn.js';
import toast from 'react-hot-toast';

export default function ConstraintsPanel() {
  const {
    days, setDays,
    periodsPerDay, setPeriodsPerDay,
    fixedSlots, setFixedSlots,
    rooms, subjects, batches, faculty
  } = useData();

  const [customDays, setCustomDays] = useState(days.join(','));
  const [customPeriods, setCustomPeriods] = useState(periodsPerDay.toString());

  const dayOptions = [
    { value: 'Mon,Tue,Wed,Thu,Fri', label: '5 Days (Mon-Fri)', description: 'Standard weekdays' },
    { value: 'Mon,Tue,Wed,Thu,Fri,Sat', label: '6 Days (Mon-Sat)', description: 'Including Saturday' },
    { value: 'custom', label: 'Custom Days', description: 'Define your own schedule' }
  ];

  const periodOptions = [
    { value: '6', label: '6 Periods', description: 'Standard day' },
    { value: '7', label: '7 Periods', description: 'Extended day' },
    { value: '8', label: '8 Periods', description: 'Full day' },
    { value: 'custom', label: 'Custom', description: 'Define your own' }
  ];

  const handleDaysChange = (value) => {
    if (value === 'custom') {
      // Keep current custom days
    } else {
      const daysList = value.split(',');
      setDays(daysList);
      setCustomDays(value);
    }
  };

  const handleCustomDaysChange = (e) => {
    const value = e.target.value;
    setCustomDays(value);
    if (value.trim()) {
      const daysList = value.split(',').map(d => d.trim()).filter(d => d);
      setDays(daysList);
    }
  };

  const handlePeriodsChange = (value) => {
    if (value === 'custom') {
      // Keep current custom periods
    } else {
      setPeriodsPerDay(parseInt(value));
      setCustomPeriods(value);
    }
  };

  const handleCustomPeriodsChange = (e) => {
    const value = e.target.value;
    setCustomPeriods(value);
    const periods = parseInt(value);
    if (periods && periods > 0 && periods <= 12) {
      setPeriodsPerDay(periods);
    }
  };

  const getTimeSlots = () => {
    const slots = [];
    for (let i = 0; i < periodsPerDay; i++) {
      const startHour = 9 + Math.floor(i / 2);
      const startMinute = (i % 2) * 30;
      const endHour = startHour + Math.floor((startMinute + 30) / 60);
      const endMinute = (startMinute + 30) % 60;
      
      slots.push({
        period: i + 1,
        time: `${startHour.toString().padStart(2, '0')}:${startMinute.toString().padStart(2, '0')} - ${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`
      });
    }
    return slots;
  };

  const validateConstraints = () => {
    const issues = [];
    
    if (days.length === 0) {
      issues.push('At least one day must be scheduled');
    }
    
    if (periodsPerDay < 1) {
      issues.push('At least one period per day is required');
    }
    
    if (rooms.length === 0) {
      issues.push('Add at least one room');
    }
    
    if (subjects.length === 0) {
      issues.push('Add at least one subject');
    }
    
    if (batches.length === 0) {
      issues.push('Add at least one batch');
    }
    
    if (faculty.length === 0) {
      issues.push('Add at least one faculty member');
    }

    // Check capacity constraints
    const totalWeeklyPeriods = days.length * periodsPerDay;
    let totalRequiredPeriods = 0;
    
    batches.forEach(batch => {
      batch.subjectIds.forEach(subjectId => {
        const subject = subjects.find(s => s.id === subjectId);
        if (subject) {
          totalRequiredPeriods += subject.sessionsPerWeek * subject.duration;
        }
      });
    });

    if (totalRequiredPeriods > totalWeeklyPeriods * rooms.length) {
      issues.push('Not enough room capacity for all required sessions');
    }

    return issues;
  };

  const constraintIssues = validateConstraints();
  const isValid = constraintIssues.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <Settings className="h-5 w-5 text-purple-600" />
        <h3 className="text-lg font-semibold text-gray-900">Schedule Constraints</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Days Configuration */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-blue-600" />
              <h4 className="font-medium text-gray-900">Working Days</h4>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select
              options={dayOptions}
              value={dayOptions.find(opt => opt.value === customDays)?.value || 'custom'}
              onChange={handleDaysChange}
              placeholder="Select working days..."
            />
            
            {(!dayOptions.find(opt => opt.value === customDays) || customDays.includes('custom')) && (
              <Input
                label="Custom Days (comma separated)"
                value={customDays}
                onChange={handleCustomDaysChange}
                placeholder="e.g., Mon,Tue,Wed,Thu,Fri"
              />
            )}

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-700">
                <strong>Current:</strong> {days.join(', ')} ({days.length} days)
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Periods Configuration */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-green-600" />
              <h4 className="font-medium text-gray-900">Daily Periods</h4>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select
              options={periodOptions}
              value={periodOptions.find(opt => opt.value === customPeriods)?.value || 'custom'}
              onChange={handlePeriodsChange}
              placeholder="Select periods per day..."
            />
            
            {(!periodOptions.find(opt => opt.value === customPeriods)) && (
              <Input
                label="Custom Periods"
                type="number"
                value={customPeriods}
                onChange={handleCustomPeriodsChange}
                placeholder="e.g., 6"
                min="1"
                max="12"
              />
            )}

            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <p className="text-sm text-green-700">
                <strong>Current:</strong> {periodsPerDay} periods per day
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Time Schedule Preview */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4 text-indigo-600" />
            <h4 className="font-medium text-gray-900">Daily Schedule Preview</h4>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {getTimeSlots().map((slot) => (
              <div
                key={slot.period}
                className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg text-sm"
              >
                <div className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center text-xs font-medium">
                  {slot.period}
                </div>
                <span className="text-gray-700">{slot.time}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Constraint Validation */}
      <Card className={cn(
        'border-2',
        isValid ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
      )}>
        <CardContent className="p-4">
          <div className="flex items-start space-x-3">
            {isValid ? (
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
            )}
            <div className="flex-1">
              <h4 className={cn(
                'font-medium mb-2',
                isValid ? 'text-green-900' : 'text-red-900'
              )}>
                {isValid ? 'All Constraints Valid' : 'Constraint Issues Found'}
              </h4>
              
              {isValid ? (
                <p className="text-sm text-green-700">
                  Your configuration is ready for timetable generation.
                </p>
              ) : (
                <ul className="text-sm text-red-700 space-y-1">
                  {constraintIssues.map((issue, index) => (
                    <li key={index} className="flex items-start space-x-1">
                      <span className="text-red-500 mt-1">•</span>
                      <span>{issue}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="text-center">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{days.length}</div>
            <div className="text-sm text-gray-600">Working Days</div>
          </CardContent>
        </Card>
        
        <Card className="text-center">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">{periodsPerDay}</div>
            <div className="text-sm text-gray-600">Periods/Day</div>
          </CardContent>
        </Card>
        
        <Card className="text-center">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-purple-600">{days.length * periodsPerDay}</div>
            <div className="text-sm text-gray-600">Total Slots</div>
          </CardContent>
        </Card>
        
        <Card className="text-center">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-orange-600">
              {days.length * periodsPerDay * rooms.length}
            </div>
            <div className="text-sm text-gray-600">Available Capacity</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}