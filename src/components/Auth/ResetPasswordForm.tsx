import React, { useState } from 'react';
import { Mail, ArrowLeft, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { isFirebaseConfigReady, onFirebaseConfigReady } from '../../firebase';
import { useAuth } from '../../context/AuthContext';

interface ResetPasswordFormProps {
  onBackToLogin: () => void;
}

export default function ResetPasswordForm({ onBackToLogin }: ResetPasswordFormProps) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [configReady, setConfigReady] = useState(isFirebaseConfigReady);
  const { resetPassword } = useAuth();

  React.useEffect(() => {
    onFirebaseConfigReady(() => setConfigReady(true));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!configReady) {
      setError('Firebase setup is not complete. Please accept the terms in the AI Studio UI to the right.');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      await resetPassword(email);
      setSuccess(true);
    } catch (err: any) {
      console.error('Reset password error:', err);
      if (err.message.includes('api-key-not-valid')) {
        setError('Firebase setup is not complete. Please accept the terms in the AI Studio UI to the right.');
      } else {
        setError(err.message || 'Failed to send reset email.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center space-y-6">
        <div className="flex justify-center">
          <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-900">Check your email</h2>
          <p className="text-slate-500">
            We've sent password reset instructions to <strong>{email}</strong>
          </p>
        </div>
        <button
          onClick={onBackToLogin}
          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2 rounded-lg transition-all"
        >
          Back to Sign In
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Reset Password</h2>
        <p className="text-slate-500">Enter your email to receive a reset link</p>
      </div>

      {!configReady && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex gap-3 items-start mb-6">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-bold text-amber-900">Setup Required</p>
            <p className="text-xs text-amber-700 leading-relaxed">
              To enable authentication, please accept the Firebase terms in the setup UI to the right.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700" htmlFor="email">
          Email Address
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
            placeholder="name@company.com"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg shadow-md shadow-blue-200 transition-all flex items-center justify-center gap-2 disabled:opacity-70"
      >
        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Send Reset Link'}
      </button>

      <div className="text-center mt-6">
        <button
          type="button"
          onClick={onBackToLogin}
          className="text-slate-500 hover:text-slate-700 text-sm font-medium flex items-center justify-center gap-2 mx-auto"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Sign In
        </button>
      </div>
    </form>
  );
}
