import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast, { Toaster } from 'react-hot-toast';
import Navbar from './components/Navbar.jsx';
import { DataProvider, useData } from './context/DataContext.jsx';
import Login from './pages/Login.jsx';
import NewDashboard from './pages/NewDashboard.jsx';
import NewGenerator from './pages/NewGenerator.jsx';

function AppInner() {
  const { role } = useData();
  const [page, setPage] = useState(role ? 'dashboard' : 'login');

  // Keep page in sync when role changes
  React.useEffect(() => {
    if (!role) setPage('login');
    else if (page === 'login') setPage('dashboard');
  }, [role, page]);

  const pageVariants = {
    initial: { 
      opacity: 0, 
      y: 20,
      scale: 0.95
    },
    in: { 
      opacity: 1, 
      y: 0,
      scale: 1
    },
    out: { 
      opacity: 0, 
      y: -20,
      scale: 0.95
    }
  };

  const pageTransition = {
    type: 'tween',
    ease: 'anticipate',
    duration: 0.4
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      <Navbar current={page} onNavigate={setPage} />
      
      <main className="container mx-auto px-4 pb-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={page}
            initial="initial"
            animate="in"
            exit="out"
            variants={pageVariants}
            transition={pageTransition}
            className="min-h-[80vh]"
          >
            {page === 'login' && <Login onSuccess={() => setPage('dashboard')} />}
            {page === 'dashboard' && <NewDashboard onNext={() => setPage('generator')} />}
            {page === 'generator' && <NewGenerator />}
          </motion.div>
        </AnimatePresence>
      </main>

      <motion.footer 
        className="text-center py-6 border-t border-gray-200 bg-white/50 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <div className="flex items-center justify-center space-x-4 text-sm text-gray-600">
          <span>© 2025 SIH Timetable</span>
          <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
          <span>Intelligent Scheduling System</span>
          <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
          <span>Built with ❤️ for SIH 2025</span>
        </div>
      </motion.footer>
      
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
            borderRadius: '8px',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10B981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 5000,
            iconTheme: {
              primary: '#EF4444',
              secondary: '#fff',
            },
          },
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <DataProvider>
      <AppInner />
    </DataProvider>
  );
}

