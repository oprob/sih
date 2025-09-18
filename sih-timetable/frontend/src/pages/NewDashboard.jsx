import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPin, 
  BookOpen, 
  GraduationCap, 
  User, 
  Settings, 
  ArrowRight, 
  Download,
  Play,
  CheckCircle2,
  AlertTriangle,
  Info
} from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import Button from '../components/ui/Button.jsx';
import { Card, CardContent, CardHeader } from '../components/ui/Card.jsx';
import RoomsManager from '../components/DataEntry/RoomsManager.jsx';
import SubjectsManager from '../components/DataEntry/SubjectsManager.jsx';
import BatchesManager from '../components/DataEntry/BatchesManager.jsx';
import FacultyManager from '../components/DataEntry/FacultyManager.jsx';
import ConstraintsPanel from '../components/DataEntry/ConstraintsPanel.jsx';
import { cn } from '../utils/cn.js';
import toast from 'react-hot-toast';

const tabs = [
  { 
    id: 'overview', 
    label: 'Overview', 
    icon: Info,
    description: 'Project summary and quick actions'
  },
  { 
    id: 'rooms', 
    label: 'Rooms', 
    icon: MapPin,
    description: 'Manage lecture halls and laboratories'
  },
  { 
    id: 'subjects', 
    label: 'Subjects', 
    icon: BookOpen,
    description: 'Define courses and their requirements'
  },
  { 
    id: 'batches', 
    label: 'Batches', 
    icon: GraduationCap,
    description: 'Student groups and subject assignments'
  },
  { 
    id: 'faculty', 
    label: 'Faculty', 
    icon: User,
    description: 'Teaching staff and capabilities'
  },
  { 
    id: 'constraints', 
    label: 'Constraints', 
    icon: Settings,
    description: 'Schedule parameters and rules'
  }
];

export default function NewDashboard({ onNext }) {
  const {
    rooms,
    subjects,
    batches,
    faculty,
    days,
    periodsPerDay,
    loadSample
  } = useData();

  const [activeTab, setActiveTab] = useState('overview');

  const getCompletionStats = () => {
    return {
      rooms: rooms.length,
      subjects: subjects.length,
      batches: batches.length,
      faculty: faculty.length
    };
  };

  const stats = getCompletionStats();
  const totalItems = Object.values(stats).reduce((sum, count) => sum + count, 0);
  const completionPercentage = totalItems > 0 ? Math.round((totalItems / 4) * 100) : 0;

  const isReadyForGeneration = () => {
    return stats.rooms > 0 && stats.subjects > 0 && stats.batches > 0 && stats.faculty > 0;
  };

  const handleLoadSample = async () => {
    try {
      await loadSample();
      toast.success('Sample data loaded successfully!');
      setActiveTab('overview');
    } catch (error) {
      toast.error('Failed to load sample data');
    }
  };

  const renderOverview = () => (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', damping: 15 }}
          className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4"
        >
          <Settings className="h-8 w-8 text-white" />
        </motion.div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Data Management Dashboard</h2>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Set up your timetable data by adding rooms, subjects, batches, and faculty. 
          Track your progress and generate optimized schedules.
        </p>
      </div>

      {/* Progress Overview */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Setup Progress</h3>
              <p className="text-sm text-gray-600">Complete all sections to generate timetables</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-blue-600">{Math.min(completionPercentage, 100)}%</div>
              <div className="text-sm text-gray-500">Complete</div>
            </div>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
            <motion.div
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(completionPercentage, 100)}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { key: 'rooms', label: 'Rooms', count: stats.rooms, icon: MapPin, color: 'blue' },
              { key: 'subjects', label: 'Subjects', count: stats.subjects, icon: BookOpen, color: 'green' },
              { key: 'batches', label: 'Batches', count: stats.batches, icon: GraduationCap, color: 'indigo' },
              { key: 'faculty', label: 'Faculty', count: stats.faculty, icon: User, color: 'emerald' }
            ].map(({ key, label, count, icon: Icon, color }) => (
              <motion.div
                key={key}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab(key)}
                className="bg-white rounded-lg p-4 cursor-pointer border border-gray-200 hover:border-blue-300 transition-all"
              >
                <div className="flex items-center space-x-3">
                  <div className={cn(
                    'p-2 rounded-lg text-white',
                    color === 'blue' && 'bg-blue-500',
                    color === 'green' && 'bg-green-500',
                    color === 'indigo' && 'bg-indigo-500',
                    color === 'emerald' && 'bg-emerald-500'
                  )}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{count}</div>
                    <div className="text-sm text-gray-600">{label}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Download className="h-5 w-5 text-blue-600" />
              <span>Sample Data</span>
            </h3>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Load pre-configured sample data to quickly test the system with realistic examples.
            </p>
            <Button
              onClick={handleLoadSample}
              variant="outline"
              className="w-full flex items-center justify-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>Load Sample Data</span>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Play className="h-5 w-5 text-green-600" />
              <span>Generate Timetable</span>
            </h3>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 mb-4">
              Generate optimized timetables based on your configured data and constraints.
            </p>
            <Button
              onClick={onNext}
              disabled={!isReadyForGeneration()}
              className="w-full flex items-center justify-center space-x-2"
            >
              <Play className="h-4 w-4" />
              <span>Go to Generator</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Status Summary */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-gray-900">System Status</h3>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              {isReadyForGeneration() ? (
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-yellow-600" />
              )}
              <span className="text-gray-700">
                {isReadyForGeneration() 
                  ? 'Ready for timetable generation' 
                  : 'Complete setup to generate timetables'
                }
              </span>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
              <span className="text-sm text-gray-600">
                Schedule: {days.length} days × {periodsPerDay} periods = {days.length * periodsPerDay} slots per week
              </span>
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="text-sm text-gray-600">
                Total capacity: {days.length * periodsPerDay * stats.rooms} period-slots available
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'rooms':
        return <RoomsManager />;
      case 'subjects':
        return <SubjectsManager />;
      case 'batches':
        return <BatchesManager />;
      case 'faculty':
        return <FacultyManager />;
      case 'constraints':
        return <ConstraintsPanel />;
      default:
        return renderOverview();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-72 bg-white shadow-sm border-r border-gray-200 min-h-screen">
          <div className="p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Dashboard</h2>
            <p className="text-sm text-gray-600">Manage your timetable data</p>
          </div>

          <nav className="px-3">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              let itemCount = 0;
              
              if (tab.id === 'rooms') itemCount = stats.rooms;
              else if (tab.id === 'subjects') itemCount = stats.subjects;
              else if (tab.id === 'batches') itemCount = stats.batches;
              else if (tab.id === 'faculty') itemCount = stats.faculty;

              return (
                <motion.button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'w-full flex items-center space-x-3 px-3 py-3 rounded-lg text-left transition-all mb-1',
                    isActive 
                      ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  )}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                >
                  <Icon className={cn(
                    'h-5 w-5',
                    isActive ? 'text-blue-600' : 'text-gray-400'
                  )} />
                  <div className="flex-1">
                    <div className="font-medium">{tab.label}</div>
                    <div className="text-xs text-gray-500">{tab.description}</div>
                  </div>
                  {tab.id !== 'overview' && tab.id !== 'constraints' && (
                    <div className={cn(
                      'px-2 py-1 rounded-full text-xs font-medium',
                      isActive 
                        ? 'bg-blue-100 text-blue-700' 
                        : 'bg-gray-100 text-gray-600'
                    )}>
                      {itemCount}
                    </div>
                  )}
                </motion.button>
              );
            })}
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1">
          <div className="p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                {renderTabContent()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}