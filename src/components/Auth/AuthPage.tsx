import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, UserPlus, KeyRound, ArrowLeft } from 'lucide-react';
import LoginForm from './LoginForm';
import SignupForm from './SignupForm';
import ResetPasswordForm from './ResetPasswordForm';

type AuthView = 'login' | 'signup' | 'reset';

export default function AuthPage() {
  const [view, setView] = useState<AuthView>('login');

  const renderView = () => {
    switch (view) {
      case 'login':
        return (
          <LoginForm 
            onSwitchToSignup={() => setView('signup')} 
            onSwitchToReset={() => setView('reset')} 
          />
        );
      case 'signup':
        return (
          <SignupForm 
            onSwitchToLogin={() => setView('login')} 
          />
        );
      case 'reset':
        return (
          <ResetPasswordForm 
            onBackToLogin={() => setView('login')} 
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100"
      >
        <div className="p-8">
          <div className="flex justify-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-200">
              <KeyRound className="w-8 h-8 text-white" />
            </div>
          </div>
          
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {renderView()}
            </motion.div>
          </AnimatePresence>
        </div>
        
        <div className="px-8 py-4 bg-slate-50 border-t border-slate-100 flex justify-center">
          <p className="text-sm text-slate-500">
            Secure Authentication powered by Firebase
          </p>
        </div>
      </motion.div>
    </div>
  );
}
