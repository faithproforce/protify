import React, { useState } from 'react';
import { X, Copy, Check, Eye, EyeOff } from 'lucide-react';

interface ValidationKey {
  id: string;
  key: string;
  status: string;
  ttl: string;
  createdAt: string;
  updatedAt: string;
  customerId: number;
}

interface Customer {
  id: number;
  userId: number;
  validationKey: ValidationKey;
}

interface NewUserResponse {
  id: number;
  name: string;
  email: string;
  userRole: string;
  status: string;
  customer: Customer;
  createdAt: string;
  updatedAt: string;
}

interface NewAdminResponse {
  id: number;
  name: string;
  email: string;
  userRole: string;
  status: string;
  adminRole: string;
  createdAt: string;
  updatedAt: string;
}

type ActiveTab = 'user' | 'admin';

const AddUsersPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('user');
  const [showModal, setShowModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [userFormData, setUserFormData] = useState({
    name: '',
    email: '',
  });

  const [adminFormData, setAdminFormData] = useState({
    name: '',
    email: '',
    password: '',
    adminRole: 'REGULAR_ADMIN',
  });

  const [newUser, setNewUser] = useState<NewUserResponse | null>(null);
  const [newAdmin, setNewAdmin] = useState<NewAdminResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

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

  const handleUserSubmit = async () => {
    if (!userFormData.name.trim() || !userFormData.email.trim()) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await fetch(
        'http://localhost:3002/api/users/create-customer',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            email: userFormData.email,
            name: userFormData.name,
            userRole: 'CUSTOMER',
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create user');
      }

      const data = await response.json();
      setNewUser(data);
      setShowModal(true);
      setUserFormData({ name: '', email: '' });
      setLoading(false);
    } catch (err: any) {
      setError(err.message || 'Failed to create user');
      setLoading(false);
    }
  };

  const handleAdminSubmit = async () => {
    if (
      !adminFormData.name.trim() ||
      !adminFormData.email.trim() ||
      !adminFormData.password.trim()
    ) {
      setError('Please fill in all fields');
      return;
    }

    const passwordError = validatePassword(adminFormData.password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await fetch(
        'http://localhost:3002/api/users/create-admin',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            email: adminFormData.email,
            name: adminFormData.name,
            userRole: 'ADMIN',
            adminRole: adminFormData.adminRole,
            password: adminFormData.password,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create admin user');
      }

      const data = await response.json();
      setNewAdmin(data);
      setShowModal(true);
      setAdminFormData({
        name: '',
        email: '',
        password: '',
        adminRole: 'REGULAR_ADMIN',
      });
      setLoading(false);
    } catch (err: any) {
      setError(err.message || 'Failed to create admin user');
      setLoading(false);
    }
  };

  const handleCopyAccessKey = async () => {
    if (!newUser?.customer.validationKey.key) return;

    try {
      await navigator.clipboard.writeText(newUser.customer.validationKey.key);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setNewUser(null);
    setNewAdmin(null);
    setCopied(false);
  };

  return (
    <>
      <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
        <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
          <span>Dashboard</span>
          <span>{'>'}</span>
          <span className="text-white">Add Users</span>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg max-w-2xl">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg p-8 max-w-2xl">
          <h2 className="text-2xl font-bold text-white mb-8">
            Enter Details to Add User
          </h2>

          <div className="flex gap-4 mb-8">
            <button
              onClick={() => {
                setActiveTab('user');
                setError('');
              }}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                activeTab === 'user'
                  ? 'bg-cyan-500 text-white'
                  : 'bg-[#051225] text-gray-400 hover:text-white border border-[#1e3a5f]'
              }`}
            >
              Add User
            </button>
            <button
              onClick={() => {
                setActiveTab('admin');
                setError('');
              }}
              className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                activeTab === 'admin'
                  ? 'bg-cyan-500 text-white'
                  : 'bg-[#051225] text-gray-400 hover:text-white border border-[#1e3a5f]'
              }`}
            >
              Add Admin User
            </button>
          </div>

          {activeTab === 'user' && (
            <div className="space-y-6">
              <div>
                <label className="block text-white mb-2 font-medium">
                  Full Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={userFormData.name}
                  onChange={(e) =>
                    setUserFormData({ ...userFormData, name: e.target.value })
                  }
                  className="w-full bg-[#051225] border border-[#1e3a5f] rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-white mb-2 font-medium">
                  Email Address <span className="text-red-400">*</span>
                </label>
                <input
                  type="email"
                  placeholder="Email Address"
                  value={userFormData.email}
                  onChange={(e) =>
                    setUserFormData({ ...userFormData, email: e.target.value })
                  }
                  className="w-full bg-[#051225] border border-[#1e3a5f] rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                  disabled={loading}
                />
              </div>

              <button
                onClick={handleUserSubmit}
                disabled={loading}
                className="bg-cyan-500 hover:bg-cyan-600 text-white px-8 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Adding User...' : 'Add Users'}
              </button>
            </div>
          )}

          {activeTab === 'admin' && (
            <div className="space-y-6">
              <div>
                <label className="block text-white mb-2 font-medium">
                  Full Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={adminFormData.name}
                  onChange={(e) =>
                    setAdminFormData({ ...adminFormData, name: e.target.value })
                  }
                  className="w-full bg-[#051225] border border-[#1e3a5f] rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-white mb-2 font-medium">
                  Email Address <span className="text-red-400">*</span>
                </label>
                <input
                  type="email"
                  placeholder="Email Address"
                  value={adminFormData.email}
                  onChange={(e) =>
                    setAdminFormData({
                      ...adminFormData,
                      email: e.target.value,
                    })
                  }
                  className="w-full bg-[#051225] border border-[#1e3a5f] rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-white mb-2 font-medium">
                  Password <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Password"
                    value={adminFormData.password}
                    onChange={(e) =>
                      setAdminFormData({
                        ...adminFormData,
                        password: e.target.value,
                      })
                    }
                    className="w-full bg-[#051225] border border-[#1e3a5f] rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500 pr-12"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  Must be at least 10 characters with uppercase, lowercase,
                  numbers, and special characters
                </p>
              </div>

              <button
                onClick={handleAdminSubmit}
                disabled={loading}
                className="bg-cyan-500 hover:bg-cyan-600 text-white px-8 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Adding Admin...' : 'Add Users'}
              </button>
            </div>
          )}
        </div>
      </main>

      {showModal && newUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-2xl p-8 max-w-2xl w-full mx-4 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X size={24} />
            </button>

            <div className="flex flex-col items-center text-center mb-8">
              <div className="w-16 h-16 bg-cyan-500/10 border border-cyan-500/30 rounded-full flex items-center justify-center mb-6">
                <svg
                  className="w-8 h-8 text-cyan-500"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">
                User Created Successfully!
              </h3>
              <p className="text-gray-400 mb-2">
                Access key has been generated for{' '}
                <span className="text-white font-semibold">{newUser.name}</span>
              </p>
              <p className="text-sm text-gray-500">
                User ID: {newUser.id} • Customer ID: {newUser.customer.id}
              </p>
            </div>

            <div className="bg-[#051225] border border-[#1e3a5f] rounded-lg p-6 mb-6">
              <h4 className="text-white font-semibold mb-4">User Details</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-[#1e3a5f]">
                  <span className="text-gray-400 text-sm">Name</span>
                  <span className="text-white font-medium">{newUser.name}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-[#1e3a5f]">
                  <span className="text-gray-400 text-sm">Email</span>
                  <span className="text-white font-medium">
                    {newUser.email}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-[#1e3a5f]">
                  <span className="text-gray-400 text-sm">Status</span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400 border border-blue-500/30">
                    {newUser.status}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-400 text-sm">Created At</span>
                  <span className="text-white text-sm">
                    {formatDate(newUser.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-[#051225] border border-cyan-500/30 rounded-lg p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-white font-semibold">Access Key</h4>
                <button
                  onClick={handleCopyAccessKey}
                  className="flex items-center gap-2 bg-[#1e3a5f] hover:bg-[#2a4a6f] text-white px-3 py-1.5 rounded text-sm transition-colors"
                >
                  {copied ? (
                    <>
                      <Check size={16} />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={16} />
                      <span>Copy Key</span>
                    </>
                  )}
                </button>
              </div>

              <div className="bg-[#030b1a] p-4 rounded border border-[#1e3a5f] mb-4">
                <code className="text-cyan-400 font-mono text-sm break-all">
                  {newUser.customer.validationKey.key}
                </code>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Key Status</span>
                  <span className="px-2 py-1 rounded text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30">
                    {newUser.customer.validationKey.status}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Expires At</span>
                  <span className="text-white">
                    {formatDate(newUser.customer.validationKey.ttl)}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4 mb-6">
              <p className="text-yellow-400 text-sm">
                <strong>Important:</strong> Make sure to copy and securely share
                this access key with the user. They will need it to authenticate
                their device.
              </p>
            </div>

            <button
              onClick={handleCloseModal}
              className="w-full bg-cyan-500 hover:bg-cyan-600 text-white py-3 rounded-lg font-medium transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {showModal && newAdmin && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-2xl p-8 max-w-2xl w-full mx-4 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X size={24} />
            </button>

            <div className="flex flex-col items-center text-center mb-8">
              <div className="w-16 h-16 bg-cyan-500/10 border border-cyan-500/30 rounded-full flex items-center justify-center mb-6">
                <svg
                  className="w-8 h-8 text-cyan-500"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3">
                User Added Successfully
              </h3>
              <p className="text-gray-400 mb-2">
                The new Admin user{' '}
                <span className="text-white font-semibold">
                  {newAdmin.name}
                </span>{' '}
                has been created and added to the system.
              </p>
            </div>

            <div className="bg-[#051225] border border-[#1e3a5f] rounded-lg p-6 mb-6">
              <h4 className="text-white font-semibold mb-4">Admin Details</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-[#1e3a5f]">
                  <span className="text-gray-400 text-sm">Name</span>
                  <span className="text-white font-medium">
                    {newAdmin.name}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-[#1e3a5f]">
                  <span className="text-gray-400 text-sm">Email</span>
                  <span className="text-white font-medium">
                    {newAdmin.email}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-[#1e3a5f]">
                  <span className="text-gray-400 text-sm">Role</span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400 border border-purple-500/30">
                    {newAdmin.adminRole.replace('_', ' ')}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-[#1e3a5f]">
                  <span className="text-gray-400 text-sm">Status</span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400 border border-blue-500/30">
                    {newAdmin.status}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-400 text-sm">Created At</span>
                  <span className="text-white text-sm">
                    {formatDate(newAdmin.createdAt)}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={handleCloseModal}
              className="w-full bg-cyan-500 hover:bg-cyan-600 text-white py-3 rounded-lg font-medium transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default AddUsersPage;
