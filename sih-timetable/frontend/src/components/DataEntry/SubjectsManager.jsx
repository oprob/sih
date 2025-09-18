import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, BookOpen, Clock, Monitor, Building, Trash2, Edit, Target } from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import Button from '../ui/Button.jsx';
import { Card, CardContent, CardHeader } from '../ui/Card.jsx';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';
import Modal from '../ui/Modal.jsx';
import { cn } from '../../utils/cn.js';
import toast from 'react-hot-toast';

const roomTypeOptions = [
  { value: 'lecture', label: 'Lecture Hall', description: 'Theory classes' },
  { value: 'lab', label: 'Laboratory', description: 'Practical sessions' }
];

const subjectColors = [
  'from-blue-500 to-blue-600',
  'from-green-500 to-green-600',
  'from-purple-500 to-purple-600',
  'from-pink-500 to-pink-600',
  'from-yellow-500 to-yellow-600',
  'from-indigo-500 to-indigo-600',
  'from-red-500 to-red-600',
  'from-teal-500 to-teal-600'
];

export default function SubjectsManager() {
  const { subjects, setSubjects } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    sessionsPerWeek: '2',
    duration: '1',
    roomTypeRequired: 'lecture'
  });
  const [errors, setErrors] = useState({});

  const resetForm = () => {
    setFormData({
      id: '',
      name: '',
      sessionsPerWeek: '2',
      duration: '1',
      roomTypeRequired: 'lecture'
    });
    setErrors({});
    setEditingSubject(null);
  };

  const openModal = (subject = null) => {
    if (subject) {
      setFormData({
        ...subject,
        sessionsPerWeek: subject.sessionsPerWeek.toString(),
        duration: subject.duration.toString()
      });
      setEditingSubject(subject);
    } else {
      resetForm();
      setFormData(prev => ({
        ...prev,
        id: `S${subjects.length + 1}`
      }));
    }
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Subject name is required';
    }
    
    if (!formData.sessionsPerWeek || parseInt(formData.sessionsPerWeek) <= 0) {
      newErrors.sessionsPerWeek = 'Sessions per week must be a positive number';
    }

    if (!formData.duration || parseInt(formData.duration) <= 0) {
      newErrors.duration = 'Duration must be a positive number';
    }

    if (formData.id && formData.id !== editingSubject?.id) {
      const existingSubject = subjects.find(s => s.id === formData.id);
      if (existingSubject) {
        newErrors.id = 'Subject ID already exists';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const subjectData = {
      ...formData,
      sessionsPerWeek: parseInt(formData.sessionsPerWeek),
      duration: parseInt(formData.duration)
    };

    if (editingSubject) {
      setSubjects(subjects.map(subject => 
        subject.id === editingSubject.id ? subjectData : subject
      ));
      toast.success('Subject updated successfully');
    } else {
      setSubjects([...subjects, subjectData]);
      toast.success('Subject added successfully');
    }

    setIsModalOpen(false);
    resetForm();
  };

  const handleDelete = (subjectId) => {
    if (confirm('Are you sure you want to delete this subject?')) {
      setSubjects(subjects.filter(subject => subject.id !== subjectId));
      toast.success('Subject deleted successfully');
    }
  };

  const getTypeIcon = (type) => {
    return type === 'lab' ? Monitor : Building;
  };

  const getSubjectColor = (index) => {
    return subjectColors[index % subjectColors.length];
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
            <BookOpen className="h-5 w-5 text-green-600" />
            <span>Subjects Management</span>
          </h3>
          <p className="text-sm text-gray-600">Define subjects and their scheduling requirements</p>
        </div>
        <Button
          onClick={() => openModal()}
          className="flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Subject</span>
        </Button>
      </div>

      {subjects.length === 0 ? (
        <Card className="p-12 text-center">
          <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 mb-2">No Subjects Added</h4>
          <p className="text-gray-500 mb-4">Add subjects to define your curriculum</p>
          <Button onClick={() => openModal()}>
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Subject
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {subjects.map((subject, index) => {
              const TypeIcon = getTypeIcon(subject.roomTypeRequired);
              const colorClass = getSubjectColor(index);
              
              return (
                <motion.div
                  key={subject.id}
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
                            'p-2 rounded-lg text-white bg-gradient-to-br',
                            colorClass
                          )}>
                            <BookOpen className="h-4 w-4" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">{subject.name}</h4>
                            <p className="text-xs text-gray-500">ID: {subject.id}</p>
                          </div>
                        </div>
                        <div className="flex space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openModal(subject)}
                            className="text-gray-400 hover:text-blue-600"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(subject.id)}
                            className="text-gray-400 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-3">
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Target className="h-4 w-4" />
                        <span>{subject.sessionsPerWeek} sessions/week</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Clock className="h-4 w-4" />
                        <span>{subject.duration} period{subject.duration > 1 ? 's' : ''} each</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <TypeIcon className="h-4 w-4" />
                        <span className="capitalize">{subject.roomTypeRequired}</span>
                      </div>
                      <div className="pt-2 border-t border-gray-100">
                        <div className="text-xs text-gray-500">
                          Total: {subject.sessionsPerWeek * subject.duration} periods/week
                        </div>
                      </div>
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
        title={editingSubject ? 'Edit Subject' : 'Add New Subject'}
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
              <BookOpen className="h-4 w-4" />
              <span>{editingSubject ? 'Update Subject' : 'Add Subject'}</span>
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Subject ID"
              value={formData.id}
              onChange={(e) => setFormData(prev => ({ ...prev, id: e.target.value }))}
              error={errors.id}
              placeholder="e.g., CS101"
              disabled={!!editingSubject}
            />
            <Select
              label="Room Type Required"
              options={roomTypeOptions}
              value={formData.roomTypeRequired}
              onChange={(value) => setFormData(prev => ({ ...prev, roomTypeRequired: value }))}
            />
          </div>

          <Input
            label="Subject Name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            error={errors.name}
            placeholder="e.g., Data Structures and Algorithms"
            icon={BookOpen}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Sessions Per Week"
              type="number"
              value={formData.sessionsPerWeek}
              onChange={(e) => setFormData(prev => ({ ...prev, sessionsPerWeek: e.target.value }))}
              error={errors.sessionsPerWeek}
              placeholder="e.g., 3"
              icon={Target}
              min="1"
              max="10"
            />
            <Input
              label="Duration (Periods)"
              type="number"
              value={formData.duration}
              onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
              error={errors.duration}
              placeholder="e.g., 2"
              icon={Clock}
              min="1"
              max="4"
            />
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-green-900 mb-2">Scheduling Information</h4>
            <div className="text-xs text-green-700 space-y-1">
              <p>• <strong>Sessions Per Week:</strong> How many times this subject is taught weekly</p>
              <p>• <strong>Duration:</strong> Number of consecutive periods for each session</p>
              <p>• <strong>Total Weekly Load:</strong> {(parseInt(formData.sessionsPerWeek) || 0) * (parseInt(formData.duration) || 0)} periods</p>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}