import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, User, BookOpen, Clock, Calendar, Trash2, Edit, Award, Target } from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import Button from '../ui/Button.jsx';
import { Card, CardContent, CardHeader } from '../ui/Card.jsx';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';
import Modal from '../ui/Modal.jsx';
import { cn } from '../../utils/cn.js';
import toast from 'react-hot-toast';

export default function FacultyManager() {
  const { faculty, setFaculty, subjects } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState(null);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    canTeach: [],
    maxPerDay: '4',
    maxPerWeek: '20'
  });
  const [errors, setErrors] = useState({});

  const subjectOptions = subjects.map(subject => ({
    value: subject.id,
    label: subject.name,
    description: `${subject.sessionsPerWeek} sessions/week`
  }));

  const resetForm = () => {
    setFormData({
      id: '',
      name: '',
      canTeach: [],
      maxPerDay: '4',
      maxPerWeek: '20'
    });
    setErrors({});
    setEditingFaculty(null);
  };

  const openModal = (facultyMember = null) => {
    if (facultyMember) {
      setFormData({
        ...facultyMember,
        maxPerDay: facultyMember.maxPerDay.toString(),
        maxPerWeek: facultyMember.maxPerWeek.toString()
      });
      setEditingFaculty(facultyMember);
    } else {
      resetForm();
      setFormData(prev => ({
        ...prev,
        id: `F${faculty.length + 1}`
      }));
    }
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Faculty name is required';
    }
    
    if (!formData.canTeach || formData.canTeach.length === 0) {
      newErrors.canTeach = 'At least one subject must be selected';
    }

    if (!formData.maxPerDay || parseInt(formData.maxPerDay) <= 0) {
      newErrors.maxPerDay = 'Max periods per day must be a positive number';
    }

    if (!formData.maxPerWeek || parseInt(formData.maxPerWeek) <= 0) {
      newErrors.maxPerWeek = 'Max periods per week must be a positive number';
    }

    const maxPerDay = parseInt(formData.maxPerDay);
    const maxPerWeek = parseInt(formData.maxPerWeek);
    
    if (maxPerDay && maxPerWeek && maxPerWeek < maxPerDay) {
      newErrors.maxPerWeek = 'Weekly limit cannot be less than daily limit';
    }

    if (formData.id && formData.id !== editingFaculty?.id) {
      const existingFaculty = faculty.find(f => f.id === formData.id);
      if (existingFaculty) {
        newErrors.id = 'Faculty ID already exists';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const facultyData = {
      ...formData,
      maxPerDay: parseInt(formData.maxPerDay),
      maxPerWeek: parseInt(formData.maxPerWeek)
    };

    if (editingFaculty) {
      setFaculty(faculty.map(f => 
        f.id === editingFaculty.id ? facultyData : f
      ));
      toast.success('Faculty updated successfully');
    } else {
      setFaculty([...faculty, facultyData]);
      toast.success('Faculty added successfully');
    }

    setIsModalOpen(false);
    resetForm();
  };

  const handleDelete = (facultyId) => {
    if (confirm('Are you sure you want to delete this faculty member?')) {
      setFaculty(faculty.filter(f => f.id !== facultyId));
      toast.success('Faculty deleted successfully');
    }
  };

  const facultyColors = [
    'from-emerald-500 to-emerald-600',
    'from-blue-500 to-blue-600',
    'from-purple-500 to-purple-600',
    'from-pink-500 to-pink-600',
    'from-amber-500 to-amber-600',
    'from-cyan-500 to-cyan-600',
    'from-red-500 to-red-600',
    'from-indigo-500 to-indigo-600'
  ];

  const getFacultyColor = (index) => {
    return facultyColors[index % facultyColors.length];
  };

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
            <User className="h-5 w-5 text-emerald-600" />
            <span>Faculty Management</span>
          </h3>
          <p className="text-sm text-gray-600">Manage teaching staff and their subject assignments</p>
        </div>
        <Button
          onClick={() => openModal()}
          className="flex items-center space-x-2"
          disabled={subjects.length === 0}
        >
          <Plus className="h-4 w-4" />
          <span>Add Faculty</span>
        </Button>
      </div>

      {subjects.length === 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
              <p className="text-sm text-yellow-800">
                Add subjects first before assigning faculty
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {faculty.length === 0 ? (
        <Card className="p-12 text-center">
          <User className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 mb-2">No Faculty Added</h4>
          <p className="text-gray-500 mb-4">Add faculty members to assign them to subjects</p>
          <Button 
            onClick={() => openModal()}
            disabled={subjects.length === 0}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Faculty
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {faculty.map((facultyMember, index) => {
              const colorClass = getFacultyColor(index);
              const initials = getInitials(facultyMember.name);
              
              return (
                <motion.div
                  key={facultyMember.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card hover className="h-full">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <div className={cn(
                            'w-10 h-10 rounded-full text-white font-medium text-sm flex items-center justify-center bg-gradient-to-br',
                            colorClass
                          )}>
                            {initials}
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">{facultyMember.name}</h4>
                            <p className="text-xs text-gray-500">ID: {facultyMember.id}</p>
                          </div>
                        </div>
                        <div className="flex space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openModal(facultyMember)}
                            className="text-gray-400 hover:text-blue-600"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(facultyMember.id)}
                            className="text-gray-400 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-3">
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <BookOpen className="h-4 w-4" />
                        <span>{facultyMember.canTeach.length} subject{facultyMember.canTeach.length !== 1 ? 's' : ''}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Clock className="h-4 w-4" />
                        <span>{facultyMember.maxPerDay} periods/day max</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Calendar className="h-4 w-4" />
                        <span>{facultyMember.maxPerWeek} periods/week max</span>
                      </div>
                      
                      {facultyMember.canTeach.length > 0 && (
                        <div className="pt-2 border-t border-gray-100">
                          <p className="text-xs text-gray-500 mb-2">Can teach:</p>
                          <div className="flex flex-wrap gap-1">
                            {facultyMember.canTeach.slice(0, 2).map(subjectId => {
                              const subject = subjects.find(s => s.id === subjectId);
                              return subject ? (
                                <span
                                  key={subjectId}
                                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                                >
                                  {subject.name}
                                </span>
                              ) : null;
                            })}
                            {facultyMember.canTeach.length > 2 && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                +{facultyMember.canTeach.length - 2} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingFaculty ? 'Edit Faculty' : 'Add New Faculty'}
        size="md"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              className="flex items-center space-x-2"
            >
              <User className="h-4 w-4" />
              <span>{editingFaculty ? 'Update Faculty' : 'Add Faculty'}</span>
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Faculty ID"
              value={formData.id}
              onChange={(e) => setFormData(prev => ({ ...prev, id: e.target.value }))}
              error={errors.id}
              placeholder="e.g., FAC001"
              disabled={!!editingFaculty}
            />
            <Input
              label="Full Name"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              error={errors.name}
              placeholder="e.g., Dr. John Smith"
              icon={User}
            />
          </div>

          <Select
            label="Can Teach Subjects"
            options={subjectOptions}
            value={formData.canTeach}
            onChange={(value) => setFormData(prev => ({ ...prev, canTeach: value }))}
            error={errors.canTeach}
            multiple
            searchable
            placeholder="Select subjects this faculty can teach..."
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Max Periods Per Day"
              type="number"
              value={formData.maxPerDay}
              onChange={(e) => setFormData(prev => ({ ...prev, maxPerDay: e.target.value }))}
              error={errors.maxPerDay}
              placeholder="e.g., 4"
              icon={Clock}
              min="1"
              max="8"
            />
            <Input
              label="Max Periods Per Week"
              type="number"
              value={formData.maxPerWeek}
              onChange={(e) => setFormData(prev => ({ ...prev, maxPerWeek: e.target.value }))}
              error={errors.maxPerWeek}
              placeholder="e.g., 20"
              icon={Calendar}
              min="1"
              max="50"
            />
          </div>

          {formData.canTeach.length > 0 && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-emerald-900 mb-2">Faculty Summary</h4>
              <div className="text-xs text-emerald-700 space-y-1">
                <p>• <strong>Subjects:</strong> {formData.canTeach.length}</p>
                <p>• <strong>Daily Capacity:</strong> {formData.maxPerDay || '0'} periods</p>
                <p>• <strong>Weekly Capacity:</strong> {formData.maxPerWeek || '0'} periods</p>
                <p>• <strong>Workload Ratio:</strong> {formData.maxPerWeek ? Math.round((parseInt(formData.maxPerWeek) / 40) * 100) : 0}% of full-time</p>
              </div>
            </div>
          )}

          {subjects.length === 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                No subjects available. Please add subjects first.
              </p>
            </div>
          )}
        </form>
      </Modal>
    </div>
  );
}