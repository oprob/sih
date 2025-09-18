import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, MapPin, Users, Monitor, Trash2, Edit, Building } from 'lucide-react';
import { useData } from '../../context/DataContext.jsx';
import Button from '../ui/Button.jsx';
import { Card, CardContent, CardHeader } from '../ui/Card.jsx';
import Input from '../ui/Input.jsx';
import Select from '../ui/Select.jsx';
import Modal from '../ui/Modal.jsx';
import { cn } from '../../utils/cn.js';
import toast from 'react-hot-toast';

const roomTypeOptions = [
  { value: 'lecture', label: 'Lecture Hall', description: 'For theoretical classes' },
  { value: 'lab', label: 'Laboratory', description: 'For practical sessions' }
];

export default function RoomsManager() {
  const { rooms, setRooms } = useData();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    capacity: '',
    type: 'lecture'
  });
  const [errors, setErrors] = useState({});

  const resetForm = () => {
    setFormData({
      id: '',
      name: '',
      capacity: '',
      type: 'lecture'
    });
    setErrors({});
    setEditingRoom(null);
  };

  const openModal = (room = null) => {
    if (room) {
      setFormData({ ...room, capacity: room.capacity.toString() });
      setEditingRoom(room);
    } else {
      resetForm();
      setFormData(prev => ({
        ...prev,
        id: `R${rooms.length + 1}`
      }));
    }
    setIsModalOpen(true);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Room name is required';
    }
    
    if (!formData.capacity || parseInt(formData.capacity) <= 0) {
      newErrors.capacity = 'Capacity must be a positive number';
    }

    if (formData.id && formData.id !== editingRoom?.id) {
      const existingRoom = rooms.find(r => r.id === formData.id);
      if (existingRoom) {
        newErrors.id = 'Room ID already exists';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const roomData = {
      ...formData,
      capacity: parseInt(formData.capacity)
    };

    if (editingRoom) {
      setRooms(rooms.map(room => 
        room.id === editingRoom.id ? roomData : room
      ));
      toast.success('Room updated successfully');
    } else {
      setRooms([...rooms, roomData]);
      toast.success('Room added successfully');
    }

    setIsModalOpen(false);
    resetForm();
  };

  const handleDelete = (roomId) => {
    if (confirm('Are you sure you want to delete this room?')) {
      setRooms(rooms.filter(room => room.id !== roomId));
      toast.success('Room deleted successfully');
    }
  };

  const getTypeIcon = (type) => {
    return type === 'lab' ? Monitor : Building;
  };

  const getTypeColor = (type) => {
    return type === 'lab' 
      ? 'from-purple-500 to-purple-600' 
      : 'from-blue-500 to-blue-600';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
            <MapPin className="h-5 w-5 text-blue-600" />
            <span>Rooms Management</span>
          </h3>
          <p className="text-sm text-gray-600">Manage lecture halls and laboratories</p>
        </div>
        <Button
          onClick={() => openModal()}
          className="flex items-center space-x-2"
        >
          <Plus className="h-4 w-4" />
          <span>Add Room</span>
        </Button>
      </div>

      {rooms.length === 0 ? (
        <Card className="p-12 text-center">
          <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 mb-2">No Rooms Added</h4>
          <p className="text-gray-500 mb-4">Add lecture halls and laboratories to get started</p>
          <Button onClick={() => openModal()}>
            <Plus className="h-4 w-4 mr-2" />
            Add Your First Room
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {rooms.map((room, index) => {
              const TypeIcon = getTypeIcon(room.type);
              return (
                <motion.div
                  key={room.id}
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
                            getTypeColor(room.type)
                          )}>
                            <TypeIcon className="h-4 w-4" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">{room.name}</h4>
                            <p className="text-xs text-gray-500 uppercase tracking-wide">
                              {room.type}
                            </p>
                          </div>
                        </div>
                        <div className="flex space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openModal(room)}
                            className="text-gray-400 hover:text-blue-600"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(room.id)}
                            className="text-gray-400 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <Users className="h-4 w-4" />
                          <span>Capacity: {room.capacity} students</span>
                        </div>
                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                          <span className="w-2 h-2 rounded-full bg-green-400"></span>
                          <span>ID: {room.id}</span>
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
        title={editingRoom ? 'Edit Room' : 'Add New Room'}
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
              <MapPin className="h-4 w-4" />
              <span>{editingRoom ? 'Update Room' : 'Add Room'}</span>
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Room ID"
              value={formData.id}
              onChange={(e) => setFormData(prev => ({ ...prev, id: e.target.value }))}
              error={errors.id}
              placeholder="e.g., R101"
              disabled={!!editingRoom}
            />
            <Select
              label="Room Type"
              options={roomTypeOptions}
              value={formData.type}
              onChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
            />
          </div>

          <Input
            label="Room Name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            error={errors.name}
            placeholder="e.g., Main Lecture Hall"
            icon={Building}
          />

          <Input
            label="Capacity"
            type="number"
            value={formData.capacity}
            onChange={(e) => setFormData(prev => ({ ...prev, capacity: e.target.value }))}
            error={errors.capacity}
            placeholder="e.g., 60"
            icon={Users}
            min="1"
          />

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-900 mb-2">Room Type Guide</h4>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>• <strong>Lecture Hall:</strong> For theory classes and presentations</li>
              <li>• <strong>Laboratory:</strong> For practical sessions and experiments</li>
            </ul>
          </div>
        </form>
      </Modal>
    </div>
  );
}