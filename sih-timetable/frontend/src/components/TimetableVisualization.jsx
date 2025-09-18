import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Clock, 
  MapPin, 
  User, 
  BookOpen, 
  Calendar,
  Download,
  Eye,
  ChevronLeft,
  ChevronRight,
  Filter,
  Search
} from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import Button from './ui/Button.jsx';
import { Card, CardContent, CardHeader } from './ui/Card.jsx';
import { LoadingSpinner } from './ui/Loading.jsx';
import Input from './ui/Input.jsx';
import { cn } from '../utils/cn.js';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import toast from 'react-hot-toast';

const subjectColors = [
  'from-blue-500 to-blue-600',
  'from-green-500 to-green-600',
  'from-purple-500 to-purple-600',
  'from-pink-500 to-pink-600',
  'from-yellow-500 to-yellow-600',
  'from-indigo-500 to-indigo-600',
  'from-red-500 to-red-600',
  'from-teal-500 to-teal-600',
  'from-orange-500 to-orange-600',
  'from-cyan-500 to-cyan-600'
];

export default function TimetableVisualization() {
  const { 
    days, 
    periodsPerDay, 
    solutions, 
    selectedIndex, 
    batches,
    subjects,
    rooms,
    faculty
  } = useData();
  
  const [selectedBatchId, setSelectedBatchId] = useState(batches[0]?.id || '');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const solution = solutions[selectedIndex];

  // Create color mapping for subjects
  const subjectColorMap = useMemo(() => {
    const map = {};
    subjects.forEach((subject, index) => {
      map[subject.id] = subjectColors[index % subjectColors.length];
    });
    return map;
  }, [subjects]);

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
        faculty: facultyMember,
        color: subjectColorMap[assignment.subjectId]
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
  }, [solution, selectedBatchId, days.length, periodsPerDay, lookupMaps, subjectColorMap]);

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

  const timeSlots = useMemo(() => {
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
  }, [periodsPerDay]);

  const handleSlotClick = (slot) => {
    if (slot && !slot.isSpan) {
      setSelectedSlot(slot);
    }
  };

  const handleExportPDF = async () => {
    if (!timetableGrid) return;
    
    setIsExporting(true);
    try {
      const element = document.getElementById('timetable-grid');
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('l', 'pt', 'a4');
      const imgWidth = 842;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`timetable-${lookupMaps.batches[selectedBatchId]?.name || 'batch'}.pdf`);
      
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
            row.push(`${slot.subject?.name} - ${slot.room?.name} - ${slot.faculty?.name}`);
          } else {
            row.push('');
          }
        }
        
        data.push(row);
      }
      
      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Timetable');
      XLSX.writeFile(wb, `timetable-${lookupMaps.batches[selectedBatchId]?.name || 'batch'}.xlsx`);
      
      toast.success('Timetable exported as Excel');
    } catch (error) {
      toast.error('Failed to export Excel');
    }
  };

  if (!solution) {
    return (
      <Card className="p-8 text-center">
        <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Timetable Generated</h3>
        <p className="text-gray-500">Generate a timetable to view the visualization</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Timetable Visualization</h2>
          <p className="text-gray-600">Interactive schedule view with export options</p>
        </div>
        
        <div className="flex items-center space-x-3">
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
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Batch
              </label>
              <select
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                {batches.map(batch => (
                  <option key={batch.id} value={batch.id}>
                    {batch.name} ({batch.size} students)
                  </option>
                ))}
              </select>
            </div>
            
            <div className="flex-1">
              <Input
                label="Search in timetable"
                placeholder="Search subjects, rooms, faculty..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                icon={Search}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timetable Grid */}
      <Card className="overflow-hidden">
        <div id="timetable-grid" className="p-6 bg-white">
          <div className="mb-4 text-center">
            <h3 className="text-lg font-semibold text-gray-900">
              {lookupMaps.batches[selectedBatchId]?.name} - Weekly Schedule
            </h3>
            <p className="text-sm text-gray-500">
              {solution.assignments.filter(a => a.batchId === selectedBatchId).length} total sessions
            </p>
          </div>
          
          <div className="overflow-x-auto">
            <div className="inline-block min-w-full">
              <table className="min-w-full border-collapse">
                <thead>
                  <tr>
                    <th className="w-32 p-3 bg-gray-50 border border-gray-200 text-left text-sm font-medium text-gray-900">
                      Time
                    </th>
                    {days.map((day, dayIdx) => (
                      <th
                        key={day}
                        className="p-3 bg-gray-50 border border-gray-200 text-center text-sm font-medium text-gray-900 min-w-[180px]"
                      >
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {timeSlots.map((timeSlot, periodIdx) => (
                    <tr key={periodIdx}>
                      <td className="p-3 bg-gray-50 border border-gray-200 text-sm text-gray-700 font-medium">
                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4 text-gray-400" />
                          <span>{timeSlot.time}</span>
                        </div>
                      </td>
                      {days.map((day, dayIdx) => {
                        const slot = filteredGrid?.[dayIdx]?.[periodIdx];
                        
                        if (slot?.isSpan) {
                          return null; // Skip rendering for spanned cells
                        }
                        
                        return (
                          <td
                            key={`${dayIdx}-${periodIdx}`}
                            className={cn(
                              'p-2 border border-gray-200 align-top',
                              slot ? 'cursor-pointer hover:bg-gray-50' : 'bg-gray-25'
                            )}
                            onClick={() => handleSlotClick(slot)}
                          >
                            {slot ? (
                              <motion.div
                                className={cn(
                                  'h-full min-h-[80px] rounded-lg p-3 text-white shadow-sm',
                                  `bg-gradient-to-br ${slot.color}`,
                                  slot.isHighlighted && 'ring-2 ring-yellow-400 ring-opacity-75'
                                )}
                                whileHover={{ scale: 1.02, y: -2 }}
                                whileTap={{ scale: 0.98 }}
                                layout
                                layoutId={`slot-${slot.subjectId}-${dayIdx}-${periodIdx}`}
                              >
                                <div className="flex flex-col h-full justify-between">
                                  <div>
                                    <h4 className="font-medium text-sm mb-1 line-clamp-2">
                                      {slot.subject?.name}
                                    </h4>
                                    <div className="space-y-1 text-xs opacity-90">
                                      <div className="flex items-center space-x-1">
                                        <MapPin className="h-3 w-3" />
                                        <span className="truncate">{slot.room?.name}</span>
                                      </div>
                                      <div className="flex items-center space-x-1">
                                        <User className="h-3 w-3" />
                                        <span className="truncate">{slot.faculty?.name}</span>
                                      </div>
                                    </div>
                                  </div>
                                  {slot.duration > 1 && (
                                    <div className="text-xs opacity-80 mt-2">
                                      {slot.duration} periods
                                    </div>
                                  )}
                                </div>
                              </motion.div>
                            ) : (
                              <div className="h-[80px] rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center">
                                <span className="text-xs text-gray-400">Free</span>
                              </div>
                            )}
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedSlot(null)}
          >
            <motion.div
              className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Session Details</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedSlot(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </Button>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className={cn(
                    'w-10 h-10 rounded-lg flex items-center justify-center text-white bg-gradient-to-br',
                    selectedSlot.color
                  )}>
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{selectedSlot.subject?.name}</h4>
                    <p className="text-sm text-gray-600">
                      {days[selectedSlot.dayIdx]} • Period {selectedSlot.periodIdx + 1}
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 gap-3">
                  <div className="flex items-center space-x-3">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-700">{selectedSlot.room?.name}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <User className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-700">{selectedSlot.faculty?.name}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-700">
                      {timeSlots[selectedSlot.periodIdx]?.time} ({selectedSlot.duration} period{selectedSlot.duration > 1 ? 's' : ''})
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}