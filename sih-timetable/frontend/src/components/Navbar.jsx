import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, LogOut, User, Settings } from 'lucide-react';
import { useData } from '../context/DataContext.jsx';
import Button from './ui/Button.jsx';
import { cn } from '../utils/cn.js';

export default function Navbar({ current, onNavigate }) {
  const { role, setRole } = useData();
  
  const tabs = [
    { key: 'login', label: 'Login', icon: User },
    { key: 'dashboard', label: 'Dashboard', icon: Settings },
    { key: 'generator', label: 'Generator', icon: Calendar },
  ];

  return (
    <motion.header
      className="bg-white border-b border-gray-200 shadow-sm"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Brand */}
          <motion.div 
            className="flex items-center space-x-3"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl text-white shadow-lg">
              <Calendar className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">SIH Timetable</h1>
              <p className="text-xs text-gray-500">Intelligent Scheduling</p>
            </div>
          </motion.div>

          {/* Navigation */}
          <nav className="flex items-center space-x-1 bg-gray-100 p-1 rounded-lg">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = current === tab.key;
              
              return (
                <motion.button
                  key={tab.key}
                  className={cn(
                    'relative flex items-center space-x-2 px-4 py-2 rounded-md transition-all duration-200',
                    'text-sm font-medium',
                    isActive
                      ? 'bg-white text-blue-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  )}
                  onClick={() => onNavigate(tab.key)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {isActive && (
                    <motion.div
                      className="absolute inset-0 bg-white rounded-md shadow-sm -z-10"
                      layoutId="activeTab"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                </motion.button>
              );
            })}
          </nav>

          {/* User Info */}
          <div className="flex items-center space-x-3">
            {role ? (
              <motion.div 
                className="flex items-center space-x-3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900 capitalize">{role}</p>
                  <p className="text-xs text-gray-500">Logged in</p>
                </div>
                <div className="h-8 w-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white font-medium text-sm">
                  {role.charAt(0).toUpperCase()}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setRole(null)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </motion.div>
            ) : (
              <motion.div
                className="flex items-center space-x-2 text-gray-500"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <User className="h-4 w-4" />
                <span className="text-sm">Not logged in</span>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </motion.header>
  );
}

