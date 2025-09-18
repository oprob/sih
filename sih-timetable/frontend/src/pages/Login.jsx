import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Shield, ChevronDown } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import Button from '../components/ui/Button.jsx';
import { Card, CardContent, CardHeader } from '../components/ui/Card.jsx';
import { cn } from '../utils/cn.js';

export default function Login({ onSuccess }) {
  const { setRole } = useData();
  const [selected, setSelected] = useState('admin');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const roles = [
    {
      value: 'admin',
      label: 'Administrator',
      description: 'Manage schedules, rooms, and faculty',
      icon: Shield,
      color: 'from-blue-500 to-purple-600'
    },
    {
      value: 'faculty',
      label: 'Faculty Member',
      description: 'View schedules and manage preferences',
      icon: User,
      color: 'from-green-500 to-teal-600'
    }
  ];

  async function handleSubmit(e) {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call delay for better UX
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setRole(selected);
    setIsSubmitting(false);
    onSuccess?.();
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card className="shadow-xl border-0">
          <CardHeader className="text-center pb-2">
            <motion.div
              className="mx-auto w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-4"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: 'spring', stiffness: 400, damping: 10 }}
            >
              <User className="h-8 w-8 text-white" />
            </motion.div>
            <h2 className="text-2xl font-bold text-gray-900">Welcome Back</h2>
            <p className="text-gray-600">Select your role to continue</p>
          </CardHeader>

          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700">
                  Choose your role
                </label>
                
                <div className="grid gap-3">
                  {roles.map((role) => {
                    const Icon = role.icon;
                    const isSelected = selected === role.value;
                    
                    return (
                      <motion.div
                        key={role.value}
                        className={cn(
                          'relative cursor-pointer rounded-lg border-2 p-4 transition-all duration-200',
                          isSelected
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                        )}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelected(role.value)}
                      >
                        <div className="flex items-start space-x-3">
                          <div className={cn(
                            'flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center text-white bg-gradient-to-br',
                            role.color
                          )}>
                            <Icon className="h-5 w-5" />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-sm font-medium text-gray-900">
                              {role.label}
                            </h3>
                            <p className="text-xs text-gray-500">
                              {role.description}
                            </p>
                          </div>
                          <div className={cn(
                            'w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors',
                            isSelected
                              ? 'border-blue-500 bg-blue-500'
                              : 'border-gray-300'
                          )}>
                            {isSelected && (
                              <motion.div
                                className="w-2 h-2 bg-white rounded-full"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: 'spring', stiffness: 400, damping: 10 }}
                              />
                            )}
                          </div>
                        </div>
                        
                        {isSelected && (
                          <motion.div
                            className="absolute inset-0 rounded-lg border-2 border-blue-500 bg-blue-50 -z-10"
                            layoutId="selectedRole"
                            transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                          />
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              <Button
                type="submit"
                className="w-full py-3"
                size="lg"
                loading={isSubmitting}
                disabled={!selected}
              >
                {isSubmitting ? 'Signing In...' : 'Continue'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <motion.p
          className="text-center text-xs text-gray-500 mt-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          This is a demo interface. No actual authentication required.
        </motion.p>
      </motion.div>
    </div>
  );
}

