import React, { useState, useEffect } from 'react';

interface LoginScreenProps {
  onLoginSuccess: () => void;
}

const GoogleIcon: React.FC<{className: string}> = ({className}) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48px" height="48px">
        <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"/>
        <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"/>
        <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.222,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"/>
        <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C39.902,36.631,44,30.825,44,24C44,22.659,43.862,21.35,43.611,20.083z"/>
    </svg>
);

const MicrosoftIcon: React.FC<{className: string}> = ({className}) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="48px" height="48px">
        <path fill="#f35325" d="M22,22H4V4h18V22z M22,44H4V26h18V44z M44,22H26V4h18V22z M44,44H26V26h18V44z"/>
    </svg>
);


export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!localStorage.getItem('ai-assistant-password')) {
      setMode('signup');
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'signup') {
      if (password.trim() === '' || confirmPassword.trim() === '') {
        setError('Password fields cannot be empty.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      localStorage.setItem('ai-assistant-password', password);
      onLoginSuccess();
    } else { // Login mode
      const storedPassword = localStorage.getItem('ai-assistant-password');
      if (password === storedPassword) {
        onLoginSuccess();
      } else {
        setError('Incorrect password.');
      }
    }
  };
  
  const handleSocialLogin = () => {
    // For demo purposes, social login will work if a password account exists.
    if (localStorage.getItem('ai-assistant-password')) {
      onLoginSuccess();
    } else {
      setError('Please create an account with a password first.');
      setMode('signup');
    }
  }

  const toggleMode = () => {
    setError('');
    setPassword('');
    setConfirmPassword('');
    setMode(prevMode => prevMode === 'login' ? 'signup' : 'login');
  }

  return (
    <div className="bg-gray-900 text-gray-100 min-h-screen flex flex-col items-center justify-center font-sans p-4">
      <div className="w-full max-w-md text-center">
        <h1 className="text-4xl font-bold text-white mb-2">ProGPT</h1>
        <p className="text-lg text-gray-400 mb-12">developed by Arnav Kumar</p>

        <div className="bg-gray-800 p-8 rounded-xl shadow-2xl border border-gray-700/50">
          <h2 className="text-2xl font-semibold text-white mb-6">{mode === 'login' ? 'Sign In' : 'Create Account'}</h2>
          
          <div className="flex justify-center space-x-4 mb-6">
            <button onClick={handleSocialLogin} className="p-3 bg-gray-700 rounded-full hover:bg-gray-600 transition-colors" title="Sign in with Google">
                <GoogleIcon className="h-6 w-6" />
            </button>
            <button onClick={handleSocialLogin} className="p-3 bg-gray-700 rounded-full hover:bg-gray-600 transition-colors" title="Sign in with Microsoft">
                <MicrosoftIcon className="h-6 w-6" />
            </button>
          </div>

          <div className="flex items-center my-6">
            <hr className="flex-grow border-gray-600"/>
            <span className="mx-4 text-gray-400 text-sm">OR</span>
            <hr className="flex-grow border-gray-600"/>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4 mb-4">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {mode === 'signup' && (
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              )}
            </div>
            {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
            <button
              type="submit"
              className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg hover:bg-blue-500 transition-colors duration-300"
            >
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <p className="text-sm text-gray-400 mt-6">
            {mode === 'login' ? "Don't have an account?" : "Already have an account?"}
            <button onClick={toggleMode} className="font-semibold text-blue-400 hover:underline ml-1">
              {mode === 'login' ? 'Sign Up' : 'Sign In'}
            </button>
          </p>

        </div>
      </div>
    </div>
  );
};