import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Zap, 
  Settings, 
  BarChart3, 
  Eye, 
  RefreshCw, 
  Download, 
  Share2, 
  Clock, 
  AlertCircle, 
  CheckCircle2,
  Sparkles,
  Target,
  Gauge,
  Calendar,
  PlayCircle,
  StopCircle,
  Loader2
} from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import Button from '../components/ui/Button.jsx';
import { Card, CardContent, CardHeader } from '../components/ui/Card.jsx';
import { LoadingOverlay, LoadingSpinner } from '../components/ui/Loading.jsx';
import Badge from '../components/ui/Badge.jsx';
import BeautifulTimetable from '../components/TimetableGrid/BeautifulTimetable.jsx';
import SolutionComparison from '../components/Generator/SolutionComparison.jsx';
import ConstraintValidator from '../components/Validation/ConstraintValidator.jsx';
import TimetableErrorHelper from '../components/ErrorHelp/TimetableErrorHelper.jsx';
import { cn } from '../utils/cn.js';
import toast from 'react-hot-toast';

export default function NewGenerator() {
  const {
    rooms, setRooms,
    subjects, setSubjects,
    batches, setBatches,
    faculty, setFaculty,
    days,
    periodsPerDay,
    solutions,
    setSolutions,
    selectedIndex,
    setSelectedIndex,
    fixedSlots, setFixedSlots,
    generate,
    loadSample
  } = useData();

  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState('generate'); // 'generate' | 'compare' | 'visualize'
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generationStep, setGenerationStep] = useState('');
  const [generationSettings, setGenerationSettings] = useState({
    maxSolutions: 3,
    maxAttempts: 3000,
    timeLimit: 5000
  });
  const [lastError, setLastError] = useState(null);

  const tabs = [
    { id: 'generate', label: 'Generate', icon: Zap, description: 'Create new timetables' },
    { id: 'compare', label: 'Compare', icon: BarChart3, description: 'Analyze solutions' },
    { id: 'visualize', label: 'Visualize', icon: Eye, description: 'View timetable' }
  ];

  const isReadyToGenerate = () => {
    return rooms.length > 0 && subjects.length > 0 && batches.length > 0 && faculty.length > 0;
  };

  const getSystemStatus = () => {
    const issues = [];
    const warnings = [];
    
    if (rooms.length === 0) issues.push('No rooms configured');
    if (subjects.length === 0) issues.push('No subjects defined');
    if (batches.length === 0) issues.push('No batches created');
    if (faculty.length === 0) issues.push('No faculty assigned');
    
    // Calculate total required vs available capacity
    const totalSlots = days.length * periodsPerDay * rooms.length;
    let requiredSlots = 0;
    
    batches.forEach(batch => {
      batch.subjectIds.forEach(subjectId => {
        const subject = subjects.find(s => s.id === subjectId);
        if (subject) {
          requiredSlots += subject.sessionsPerWeek * subject.duration;
        }
      });
    });

    if (requiredSlots > totalSlots * 0.9) {
      warnings.push('High capacity utilization - may reduce scheduling flexibility');
    }

    return { issues, warnings, utilization: Math.round((requiredSlots / totalSlots) * 100) };
  };

  const systemStatus = getSystemStatus();

  const handleGenerate = async () => {
    if (!isReadyToGenerate()) {
      toast.error('Please complete the setup first');
      return;
    }

    setIsGenerating(true);
    setGenerationProgress(0);
    setGenerationStep('Initializing...');

    try {
      // Simulate progress updates
      const steps = [
        'Analyzing constraints...',
        'Optimizing schedule...',
        'Resolving conflicts...',
        'Finalizing solutions...'
      ];

      for (let i = 0; i < steps.length; i++) {
        setGenerationStep(steps[i]);
        setGenerationProgress((i + 1) * 25);
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      await generate();
      
      setGenerationStep('Complete!');
      setGenerationProgress(100);
      
      toast.success(`Generated ${solutions.length} timetable solutions!`);
      setActiveTab('compare');
      
    } catch (error) {
      console.error('Generation error:', error);
      setLastError(error.message || 'Failed to generate timetables');
      toast.error(error.message || 'Failed to generate timetables');
    } finally {
      setIsGenerating(false);
      setTimeout(() => {
        setGenerationProgress(0);
        setGenerationStep('');
      }, 2000);
    }
  };

  const renderGenerateTab = () => (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center py-12">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', damping: 15 }}
          className="w-24 h-24 bg-gradient-to-br from-purple-500 to-blue-600 rounded-3xl flex items-center justify-center mx-auto mb-6"
        >
          <Sparkles className="h-12 w-12 text-white" />
        </motion.div>
        
        <h2 className="text-4xl font-bold text-gray-900 mb-4">
          Generate Intelligent Timetables
        </h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
          Create optimized schedules that balance faculty workload, room utilization, 
          and student requirements using our advanced AI algorithms.
        </p>

        <div className="flex justify-center space-x-4">
          <Badge variant="primary" className="text-sm">
            <Target className="h-4 w-4 mr-2" />
            Conflict Resolution
          </Badge>
          <Badge variant="secondary" className="text-sm">
            <Gauge className="h-4 w-4 mr-2" />
            Resource Optimization  
          </Badge>
          <Badge variant="success" className="text-sm">
            <Calendar className="h-4 w-4 mr-2" />
            Flexible Scheduling
          </Badge>
        </div>
      </div>

      {/* Advanced Constraint Validation */}
      <ConstraintValidator
        rooms={rooms}
        subjects={subjects}
        batches={batches}
        faculty={faculty}
        days={days}
        periodsPerDay={periodsPerDay}
      />

      {/* Configuration Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Rooms', count: rooms.length, icon: Settings, color: 'blue' },
          { label: 'Subjects', count: subjects.length, icon: Target, color: 'green' },
          { label: 'Batches', count: batches.length, icon: Calendar, color: 'purple' },
          { label: 'Faculty', count: faculty.length, icon: Settings, color: 'orange' }
        ].map(({ label, count, icon: Icon, color }) => (
          <Card key={label} className="text-center hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className={cn(
                'w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4',
                color === 'blue' && 'bg-blue-100 text-blue-600',
                color === 'green' && 'bg-green-100 text-green-600',
                color === 'purple' && 'bg-purple-100 text-purple-600',
                color === 'orange' && 'bg-orange-100 text-orange-600'
              )}>
                <Icon className="h-6 w-6" />
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-2">{count}</div>
              <div className="text-sm text-gray-600">{label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Generation Controls */}
      <Card>
        <CardHeader>
          <h3 className="text-xl font-semibold text-gray-900 flex items-center space-x-2">
            <Settings className="h-5 w-5 text-purple-600" />
            <span>Generation Settings</span>
          </h3>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Solutions
              </label>
              <select
                value={generationSettings.maxSolutions}
                onChange={(e) => setGenerationSettings(prev => ({
                  ...prev,
                  maxSolutions: parseInt(e.target.value)
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value={1}>1 Solution</option>
                <option value={3}>3 Solutions</option>
                <option value={5}>5 Solutions</option>
                <option value={10}>10 Solutions</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Max Attempts
              </label>
              <select
                value={generationSettings.maxAttempts}
                onChange={(e) => setGenerationSettings(prev => ({
                  ...prev,
                  maxAttempts: parseInt(e.target.value)
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value={1000}>1,000 attempts</option>
                <option value={3000}>3,000 attempts</option>
                <option value={5000}>5,000 attempts</option>
                <option value={10000}>10,000 attempts</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Time Limit
              </label>
              <select
                value={generationSettings.timeLimit}
                onChange={(e) => setGenerationSettings(prev => ({
                  ...prev,
                  timeLimit: parseInt(e.target.value)
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value={2000}>2 seconds</option>
                <option value={5000}>5 seconds</option>
                <option value={10000}>10 seconds</option>
                <option value={30000}>30 seconds</option>
              </select>
            </div>
          </div>
          
          <div className="text-center">
            <Button
              onClick={handleGenerate}
              disabled={!isReadyToGenerate() || isGenerating}
              size="lg"
              className="px-8 py-4 text-lg"
              loading={isGenerating}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <PlayCircle className="h-5 w-5 mr-2" />
                  Generate Timetables
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Generation Progress */}
      {isGenerating && (
        <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
          <CardContent className="p-6">
            <div className="text-center">
              <div className="text-lg font-semibold text-gray-900 mb-2">
                {generationStep}
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                <motion.div
                  className="bg-gradient-to-r from-purple-500 to-blue-600 h-3 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${generationProgress}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <div className="text-sm text-gray-600">
                {generationProgress}% Complete
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error Helper */}
      {lastError && (
        <TimetableErrorHelper
          error={lastError}
          onLoadSample={async () => {
            try {
              await loadSample();
              setLastError(null);
              toast.success('Sample data loaded successfully!');
            } catch (error) {
              toast.error('Failed to load sample data');
            }
          }}
          onResetData={() => {
            setRooms([]);
            setSubjects([]);
            setBatches([]);
            setFaculty([]);
            setFixedSlots([]);
            setSolutions([]);
            setLastError(null);
            toast.success('All data has been reset');
          }}
          onRetry={() => {
            setLastError(null);
            handleGenerate();
          }}
          onIncreaseTimeLimit={() => {
            setGenerationSettings(prev => ({
              ...prev,
              timeLimit: prev.timeLimit * 2,
              maxAttempts: prev.maxAttempts * 2
            }));
            toast.success('Time limit and attempts increased');
          }}
        />
      )}
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'generate':
        return renderGenerateTab();
      case 'compare':
        return solutions.length > 0 ? (
          <SolutionComparison
            solutions={solutions}
            selectedIndex={selectedIndex}
            onSelectSolution={setSelectedIndex}
          />
        ) : (
          <div className="text-center py-12">
            <BarChart3 className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Solutions to Compare</h3>
            <p className="text-gray-500 mb-6">Generate timetables first to compare different solutions</p>
            <Button onClick={() => setActiveTab('generate')}>
              Go to Generator
            </Button>
          </div>
        );
      case 'visualize':
        return solutions.length > 0 ? (
          <BeautifulTimetable solution={solutions[selectedIndex]} />
        ) : (
          <div className="text-center py-12">
            <Eye className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Timetable to Visualize</h3>
            <p className="text-gray-500 mb-6">Generate timetables first to see the beautiful visualization</p>
            <Button onClick={() => setActiveTab('generate')}>
              Generate Timetables
            </Button>
          </div>
        );
      default:
        return renderGenerateTab();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Timetable Generator</h1>
              <p className="text-gray-600 mt-1">Create, compare, and visualize optimal schedules</p>
            </div>
            
            {solutions.length > 0 && (
              <div className="flex items-center space-x-3">
                <Badge variant="success">
                  {solutions.length} Solution{solutions.length !== 1 ? 's' : ''}
                </Badge>
                <Button variant="outline" size="sm">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Regenerate
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              const isDisabled = (tab.id === 'compare' || tab.id === 'visualize') && solutions.length === 0;
              
              return (
                <button
                  key={tab.id}
                  onClick={() => !isDisabled && setActiveTab(tab.id)}
                  disabled={isDisabled}
                  className={cn(
                    'flex items-center space-x-2 py-4 px-1 border-b-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'border-purple-500 text-purple-600'
                      : isDisabled
                      ? 'border-transparent text-gray-400 cursor-not-allowed'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  )}
                >
                  <Icon className="h-5 w-5" />
                  <span>{tab.label}</span>
                  <span className="text-xs text-gray-400">
                    {tab.description}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}