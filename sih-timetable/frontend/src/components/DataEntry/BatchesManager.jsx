import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Users, BookOpen, Trash2, Edit, GraduationCap, Hash } from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import Button from '../ui/Button.jsx';
import { Card, CardContent, CardHeader } from '../ui/Card.jsx';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';
import Modal from '../ui/Modal.jsx';
import { cn } from '../../utils/cn.js';
import toast from 'react-hot-toast';

export default function BatchesManager() {
  const { batches, setBatches, subjects } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState(null);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    size: '',
    subjectIds: []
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
      size: '',
      subjectIds: []
    });
    setErrors({});
    setEditingBatch(null);
  };

  const openModal = (batch = null) => {
    if (batch) {
      setFormData({
        ...batch,
        size: batch.size.toString()
      });
      setEditingBatch(batch);
    } else {
      resetForm();
      setFormData(prev => ({
        ...prev,
        id: `B${batches.length + 1}`
      }));
    }
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Batch name is required';
    }
    
    if (!formData.size || parseInt(formData.size) <= 0) {
      newErrors.size = 'Batch size must be a positive number';
    }

    if (!formData.subjectIds || formData.subjectIds.length === 0) {
      newErrors.subjectIds = 'At least one subject must be selected';
    }

    if (formData.id && formData.id !== editingBatch?.id) {
      const existingBatch = batches.find(b => b.id === formData.id);
      if (existingBatch) {
        newErrors.id = 'Batch ID already exists';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const batchData = {
      ...formData,
      size: parseInt(formData.size)
    };

    if (editingBatch) {
      setBatches(batches.map(batch => 
        batch.id === editingBatch.id ? batchData : batch
      ));
      toast.success('Batch updated successfully');
    } else {
      setBatches([...batches, batchData]);
      toast.success('Batch added successfully');
    }

    setIsModalOpen(false);
    resetForm();
  };

  const handleDelete = (batchId) => {
    if (confirm('Are you sure you want to delete this batch?')) {
      setBatches(batches.filter(batch => batch.id !== batchId));
      toast.success('Batch deleted successfully');
    }
  };

  const getTotalPeriods = (subjectIds) => {
    return subjectIds.reduce((total, subjectId) => {
      const subject = subjects.find(s => s.id === subjectId);
      return total + (subject ? subject.sessionsPerWeek * subject.duration : 0);
    }, 0);
  };

  const batchColors = [
    'from-indigo-500 to-indigo-600',
    'from-cyan-500 to-cyan-600',
    'from-emerald-500 to-emerald-600',
    'from-amber-500 to-amber-600',
    'from-rose-500 to-rose-600',
    'from-violet-500 to-violet-600'
  ];

  const getBatchColor = (index) => {
    return batchColors[index % batchColors.length];
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
            <GraduationCap className="h-5 w-5 text-indigo-600" />
            <span>Batches Management</span>
          </h3>
          <p className="text-sm text-gray-600">Manage student batches and their subject assignments</p>
        </div>
        <Button
          onClick={() => openModal()}
          className="flex items-center space-x-2"
          disabled={subjects.length === 0}
        >
          <Plus className="h-4 w-4" />
          <span>Add Batch</span>
        </Button>
      </div>

      {subjects.length === 0 && (
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
              <p className="text-sm text-yellow-800">
                Add subjects first before creating batches
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {batches.length === 0 ? (
        <Card className="p-12 text-center">
          <GraduationCap className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 mb-2">No Batches Added</h4>
          <p className="text-gray-500 mb-4">Create student batches to organize your classes</p>
          <Button 
            onClick={() => openModal()}
            disabled={subjects.length === 0}
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Batch
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {batches.map((batch, index) => {
              const colorClass = getBatchColor(index);
              const totalPeriods = getTotalPeriods(batch.subjectIds);
              
              return (
                <motion.div
                  key={batch.id}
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
                            <GraduationCap className="h-4 w-4" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">{batch.name}</h4>
                            <p className="text-xs text-gray-500">ID: {batch.id}</p>
                          </div>
                        </div>
                        <div className="flex space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openModal(batch)}
                            className="text-gray-400 hover:text-blue-600"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(batch.id)}
                            className="text-gray-400 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-3">
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Users className="h-4 w-4" />
                        <span>{batch.size} students</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <BookOpen className="h-4 w-4" />
                        <span>{batch.subjectIds.length} subjects</span>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Hash className="h-4 w-4" />
                        <span>{totalPeriods} periods/week</span>
                      </div>
                      
                      {batch.subjectIds.length > 0 && (
                        <div className="pt-2 border-t border-gray-100">
                          <p className="text-xs text-gray-500 mb-2">Subjects:</p>
                          <div className="flex flex-wrap gap-1">
                            {batch.subjectIds.slice(0, 3).map(subjectId => {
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
                            {batch.subjectIds.length > 3 && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                +{batch.subjectIds.length - 3} more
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
        title={editingBatch ? 'Edit Batch' : 'Add New Batch'}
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
              <GraduationCap className="h-4 w-4" />
              <span>{editingBatch ? 'Update Batch' : 'Add Batch'}</span>
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Batch ID"
              value={formData.id}
              onChange={(e) => setFormData(prev => ({ ...prev, id: e.target.value }))}
              error={errors.id}
              placeholder="e.g., CSE-A"
              disabled={!!editingBatch}
            />
            <Input
              label="Batch Size"
              type="number"
              value={formData.size}
              onChange={(e) => setFormData(prev => ({ ...prev, size: e.target.value }))}
              error={errors.size}
              placeholder="e.g., 60"
              icon={Users}
              min="1"
            />
          </div>

          <Input
            label="Batch Name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            error={errors.name}
            placeholder="e.g., Computer Science A"
            icon={GraduationCap}
          />

          <Select
            label="Subjects"
            options={subjectOptions}
            value={formData.subjectIds}
            onChange={(value) => setFormData(prev => ({ ...prev, subjectIds: value }))}
            error={errors.subjectIds}
            multiple
            searchable
            placeholder="Select subjects for this batch..."
          />

          {formData.subjectIds.length > 0 && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-indigo-900 mb-2">Batch Summary</h4>
              <div className="text-xs text-indigo-700 space-y-1">
                <p>• <strong>Total Subjects:</strong> {formData.subjectIds.length}</p>
                <p>• <strong>Weekly Periods:</strong> {getTotalPeriods(formData.subjectIds)}</p>
                <p>• <strong>Students:</strong> {formData.size || '0'}</p>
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