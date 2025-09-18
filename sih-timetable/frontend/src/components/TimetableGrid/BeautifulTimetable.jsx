import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, 
  Clock, 
  Search, 
  Filter, 
  Download, 
  Share2, 
  Maximize2,
  Eye,
  EyeOff,
  Grid3X3,
  List,
  Palette
} from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import Button from '../ui/Button.jsx';
import { Card, CardContent, CardHeader } from '../ui/Card.jsx';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';
import Badge from '../ui/Badge.jsx';
import TimetableCell from './TimetableCell.jsx';
import { cn } from '../../utils/cn.js';
import toast from 'react-hot-toast';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';

export default function BeautifulTimetable({ solution, className = '' }) {
  const { 
    days, 
    periodsPerDay, 
    batches, 
    subjects, 
    rooms, 
    faculty 
  } = useData();

  const [selectedBatchId, setSelectedBatchId] = useState(batches[0]?.id || '');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'compact' | 'list'
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showDetails, setShowDetails] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [colorScheme, setColorScheme] = useState('default');
  
  const timetableRef = useRef(null);

  // Create lookup maps for faster access
  const lookupMaps = useMemo(() => ({
    subjects: Object.fromEntries(subjects.map(s => [s.id, s])),
    rooms: Object.fromEntries(rooms.map(r => [r.id, r])),
    faculty: Object.fromEntries(faculty.map(f => [f.id, f])),
    batches: Object.fromEntries(batches.map(b => [b.id, b]))
  }), [subjects, rooms, faculty, batches]);

  // Generate timetable grid
  const timetableGrid = useMemo(() => {
    if (!solution) return null;

    const grid = Array.from({ length: days.length }, () => 
      Array.from({ length: periodsPerDay }, () => null)
    );

    const batchAssignments = solution.assignments.filter(
      a => a.batchId === selectedBatchId
    );

    for (const assignment of batchAssignments) {
      const subject = lookupMaps.subjects[assignment.subjectId];
      const room = lookupMaps.rooms[assignment.roomId];
      const facultyMember = lookupMaps.faculty[assignment.facultyId];
      
      const slotData = {
        ...assignment,
        subject,
        room,
        faculty: facultyMember
      };

      grid[assignment.dayIdx][assignment.periodIdx] = slotData;
      
      // Handle multi-period sessions
      for (let k = 1; k < (assignment.duration || 1); k++) {
        const nextPeriod = assignment.periodIdx + k;
        if (nextPeriod < periodsPerDay) {
          grid[assignment.dayIdx][nextPeriod] = {
            ...slotData,
            isSpan: true
          };
        }
      }
    }

    return grid;
  }, [solution, selectedBatchId, days.length, periodsPerDay, lookupMaps]);

  // Filter and search functionality
  const filteredGrid = useMemo(() => {
    if (!timetableGrid || !searchTerm) return timetableGrid;
    
    return timetableGrid.map(day => 
      day.map(slot => {
        if (!slot) return slot;
        
        const searchableText = [
          slot.subject?.name,
          slot.room?.name,
          slot.faculty?.name
        ].join(' ').toLowerCase();
        
        if (searchableText.includes(searchTerm.toLowerCase())) {
          return { ...slot, isHighlighted: true };
        }
        
        return slot;
      })
    );
  }, [timetableGrid, searchTerm]);

  // Generate time slots
  const timeSlots = useMemo(() => {
    const slots = [];
    for (let i = 0; i < periodsPerDay; i++) {
      const startHour = 9 + Math.floor(i / 2);
      const startMinute = (i % 2) * 30;
      const endHour = startHour + Math.floor((startMinute + 30) / 60);
      const endMinute = (startMinute + 30) % 60;
      
      slots.push({
        period: i + 1,
        time: `${startHour.toString().padStart(2, '0')}:${startMinute.toString().padStart(2, '0')}-${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`
      });
    }
    return slots;
  }, [periodsPerDay]);

  const batchOptions = batches.map(batch => ({
    value: batch.id,
    label: batch.name,
    description: `${batch.size} students`
  }));

  const handleSlotClick = (slot) => {
    if (slot && !slot.isSpan) {
      setSelectedSlot(slot);
    }
  };

  const handleExportPDF = async () => {
    if (!timetableGrid) return;
    
    setIsExporting(true);
    try {
      const element = timetableRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('l', 'pt', 'a4');
      const imgWidth = 842;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`${lookupMaps.batches[selectedBatchId]?.name || 'timetable'}.pdf`);
      
      toast.success('Timetable exported as PDF');
    } catch (error) {
      toast.error('Failed to export PDF');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportExcel = () => {
    if (!timetableGrid) return;
    
    try {
      const data = [];
      
      // Header row
      const headerRow = ['Time', ...days];
      data.push(headerRow);
      
      // Data rows
      for (let periodIdx = 0; periodIdx < periodsPerDay; periodIdx++) {
        const row = [timeSlots[periodIdx].time];
        
        for (let dayIdx = 0; dayIdx < days.length; dayIdx++) {
          const slot = timetableGrid[dayIdx][periodIdx];
          if (slot && !slot.isSpan) {
            row.push(`${slot.subject?.name || slot.subjectId} | ${slot.room?.name || slot.roomId} | ${slot.faculty?.name || slot.facultyId}`);
          } else {
            row.push('');
          }
        }
        
        data.push(row);
      }
      
      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Timetable');
      XLSX.writeFile(wb, `${lookupMaps.batches[selectedBatchId]?.name || 'timetable'}.xlsx`);
      
      toast.success('Timetable exported as Excel');
    } catch (error) {
      toast.error('Failed to export Excel');
    }
  };

  if (!solution) {
    return (
      <Card className="p-12 text-center">
        <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-6" />
        <h3 className="text-2xl font-semibold text-gray-900 mb-3">No Timetable Generated</h3>
        <p className="text-gray-500 mb-6">Generate a timetable solution to view the beautiful visualization</p>
        <div className="flex justify-center space-x-3">
          <Badge variant="outline">Interactive Grid</Badge>
          <Badge variant="outline">Export Options</Badge>
          <Badge variant="outline">Multi-View</Badge>
        </div>
      </Card>
    );
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-gray-900">
            Beautiful Timetable
          </h2>
          <p className="text-gray-600 flex items-center space-x-2">
            <Calendar className="h-4 w-4" />
            <span>Interactive schedule visualization</span>
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center space-x-2"
          >
            {showDetails ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            <span>{showDetails ? 'Hide' : 'Show'} Details</span>
          </Button>
          
          <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('grid')}
              className="px-3"
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'compact' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('compact')}
              className="px-3"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
          
          <Button
            variant="outline"
            onClick={handleExportPDF}
            loading={isExporting}
            className="flex items-center space-x-2"
          >
            <Download className="h-4 w-4" />
            <span>PDF</span>
          </Button>
          
          <Button
            variant="outline"
            onClick={handleExportExcel}
            className="flex items-center space-x-2"
          >
            <Download className="h-4 w-4" />
            <span>Excel</span>
          </Button>
        </div>
      </div>

      {/* Controls */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <Select
                label="Select Batch"
                options={batchOptions}
                value={selectedBatchId}
                onChange={setSelectedBatchId}
                placeholder="Choose a batch..."
              />
            </div>
            
            <div className="flex-1">
              <Input
                label="Search Timetable"
                placeholder="Search subjects, rooms, faculty..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                icon={Search}
              />
            </div>
            
            <div className="lg:w-48">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quick Stats
              </label>
              <div className="flex space-x-2">
                <Badge variant="primary">
                  {solution.assignments.filter(a => a.batchId === selectedBatchId).length} sessions
                </Badge>
                <Badge variant="secondary">
                  {new Set(solution.assignments.filter(a => a.batchId === selectedBatchId).map(a => a.subjectId)).size} subjects
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timetable Grid */}
      <Card className="overflow-hidden shadow-xl">
        <div ref={timetableRef} className="bg-white">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold mb-2">
                {lookupMaps.batches[selectedBatchId]?.name} - Weekly Schedule
              </h3>
              <p className="text-blue-100">
                {solution.assignments.filter(a => a.batchId === selectedBatchId).length} total sessions • 
                {" "}{days.length} days • {periodsPerDay} periods per day
              </p>
            </div>
          </div>
          
          {/* Grid */}
          <div className="overflow-x-auto">
            <div className="inline-block min-w-full">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="w-32 p-4 text-left text-sm font-semibold text-gray-900 border-b border-gray-200">
                      <div className="flex items-center space-x-2">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <span>Time</span>
                      </div>
                    </th>
                    {days.map((day, dayIdx) => (
                      <th
                        key={day}
                        className="p-4 text-center text-sm font-semibold text-gray-900 border-b border-gray-200 min-w-[200px]"
                      >
                        <motion.div
                          initial={{ opacity: 0, y: -20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: dayIdx * 0.1 }}
                          className="flex flex-col items-center space-y-1"
                        >
                          <div className="text-lg font-bold">{day}</div>
                          <div className="text-xs text-gray-500">
                            {solution.assignments.filter(a => a.batchId === selectedBatchId && a.dayIdx === dayIdx).length} sessions
                          </div>
                        </motion.div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {timeSlots.map((timeSlot, periodIdx) => (
                    <tr key={periodIdx} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 bg-gray-50/50 border-r border-gray-200">
                        <motion.div
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: periodIdx * 0.05 }}
                          className="flex flex-col items-center space-y-1"
                        >
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                            {timeSlot.period}
                          </div>
                          <div className="text-xs text-gray-600 font-medium">
                            {timeSlot.time}
                          </div>
                        </motion.div>
                      </td>
                      {days.map((day, dayIdx) => {
                        const slot = filteredGrid?.[dayIdx]?.[periodIdx];
                        
                        if (slot?.isSpan) {
                          return null; // Skip rendering for spanned cells
                        }
                        
                        return (
                          <td
                            key={`${dayIdx}-${periodIdx}`}
                            className="p-3 align-top"
                            style={{ 
                              minWidth: viewMode === 'compact' ? '160px' : '200px',
                              height: viewMode === 'compact' ? '80px' : '100px'
                            }}
                          >
                            <motion.div
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: (dayIdx * periodsPerDay + periodIdx) * 0.02 }}
                            >
                              <TimetableCell
                                slot={slot}
                                isEmpty={!slot}
                                isSpan={slot?.isSpan}
                                onClick={() => handleSlotClick(slot)}
                                isHighlighted={slot?.isHighlighted}
                                showDetails={showDetails}
                                compact={viewMode === 'compact'}
                              />
                            </motion.div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Card>

      {/* Slot Details Modal */}
      <AnimatePresence>
        {selectedSlot && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedSlot(null)}
          >
            <motion.div
              className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl border border-gray-200"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            >
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 text-white rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Calendar className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Session Details</h3>
                <p className="text-gray-600">
                  {days[selectedSlot.dayIdx]} • Period {selectedSlot.periodIdx + 1}
                </p>
              </div>
              
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4">
                  <h4 className="font-semibold text-gray-900 text-lg mb-2">
                    {selectedSlot.subject?.name || selectedSlot.subjectId}
                  </h4>
                  <div className="grid grid-cols-1 gap-3 text-sm">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                        <Clock className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">Duration</div>
                        <div className="text-gray-600">
                          {timeSlots[selectedSlot.periodIdx]?.time} ({selectedSlot.duration} period{selectedSlot.duration > 1 ? 's' : ''})
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-green-500 rounded-lg flex items-center justify-center">
                        <MapPin className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">Location</div>
                        <div className="text-gray-600">{selectedSlot.room?.name || selectedSlot.roomId}</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center">
                        <User className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">Instructor</div>
                        <div className="text-gray-600">{selectedSlot.faculty?.name || selectedSlot.facultyId}</div>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-center">
                  <Button onClick={() => setSelectedSlot(null)}>
                    Close
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}