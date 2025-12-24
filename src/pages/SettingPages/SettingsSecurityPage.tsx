import React, { useState, useEffect } from 'react';
import { EyeOff, Eye } from 'lucide-react';

const SettingsSecurityPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Get user email from localStorage
    const userDataString = localStorage.getItem('userData');
    if (userDataString) {
      const userData = JSON.parse(userDataString);
      setEmail(userData.email);
    }
  }, []);

  const validatePassword = (password: string): string | null => {
    if (password.length < 10) {
      return 'Password must be at least 10 characters long';
    }
    if (!/[A-Z]/.test(password)) {
      return 'Password must contain at least one uppercase letter';
    }
    if (!/[a-z]/.test(password)) {
      return 'Password must contain at least one lowercase letter';
    }
    if (!/[0-9]/.test(password)) {
      return 'Password must contain at least one number';
    }
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      return 'Password must contain at least one special character';
    }
    return null;
  };

  const handleSaveChanges = async () => {
    setError('');

    // Validation
    if (!password || !confirmPassword) {
      setError('All fields are required');
      return;
    }

    const passwordError = validatePassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    if (password !== confirmPassword) {
      setError('Password and confirm password do not match');
      return;
    }

    setLoading(true);

    try {
      // Get auth token if it exists
      const token =
        localStorage.getItem('authToken') || localStorage.getItem('token');

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(
        'http://localhost:3002/api/auth/change-password',
        {
          method: 'POST',
          headers: headers,
          body: JSON.stringify({
            email: email,
            password: password,
            confirmPassword: confirmPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update password');
      }

      // Clear form
      setPassword('');
      setConfirmPassword('');
      setShowSuccessModal(true);
    } catch (err: any) {
      setError(err.message || 'An error occurred while updating password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
      <h1 className="text-3xl font-bold mb-8">Account Security</h1>

      <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg p-8 max-w-3xl">
        <h2 className="text-2xl font-bold text-white mb-8">Account Password</h2>

        <div className="space-y-6">
          <div>
            <label className="block text-white mb-2 text-sm">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              disabled
              className="w-full bg-[#051225] border border-[#1e3a5f] rounded-lg px-4 py-3 text-gray-400 cursor-not-allowed"
            />
          </div>

          <div>
            <label className="block text-white mb-2 text-sm">
              New Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
                className="w-full bg-[#051225] border border-[#1e3a5f] rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
              >
                {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Must be at least 10 characters with uppercase, lowercase, numbers,
              and special characters
            </p>
          </div>

          <div>
            <label className="block text-white mb-2 text-sm">
              Confirm New Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="w-full bg-[#051225] border border-[#1e3a5f] rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
              />
              <button
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
              >
                {showConfirmPassword ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-red-400">
              {error}
            </div>
          )}

          <button
            onClick={handleSaveChanges}
            disabled={loading}
            className="bg-cyan-500 hover:bg-cyan-600 text-white px-8 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-2xl p-8 max-w-sm w-full mx-4 relative">
            <button
              onClick={() => setShowSuccessModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              ✕
            </button>
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-cyan-500/10 border-2 border-cyan-500/30 rounded-full flex items-center justify-center mb-6">
                <svg
                  className="w-8 h-8 text-cyan-500"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    d="M5 13l4 4L19 7"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">
                Password successfully updated
              </h3>
              <button
                onClick={() => setShowSuccessModal(false)}
                className="bg-cyan-500 hover:bg-cyan-600 text-white px-12 py-3 rounded-lg font-medium transition-colors mt-4"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default SettingsSecurityPage;
