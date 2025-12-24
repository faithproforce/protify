import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Copy, Check } from 'lucide-react';

interface ValidationKeyDetails {
  id: string;
  key: string;
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  ttl: string;
  createdAt: string;
  updatedAt: string;
  customerId: number;
}

interface DetectionStats {
  totalScannedMalware: number;
  totalScannedUrls: number;
  totalMarkedAsSafeMalware: number;
  totalUrlsAllowed: number;
  totalBlockedMalware: number;
  totalUrlsBlocked: number;
}

interface UserDetails {
  id: number;
  name: string;
  email: string;
  userRole: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  createdAt: string;
  updatedAt: string;
  validationKeyDetails?: ValidationKeyDetails;
  detectionStats?: DetectionStats;
}

const UserDetailsPage: React.FC = () => {
  const { accessCode } = useParams<{ accessCode: string }>();
  const navigate = useNavigate();
  const [user, setUser] = useState<UserDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (accessCode) {
      fetchUserDetails();
    }
  }, [accessCode]);

  const fetchUserDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `http://localhost:3002/api/users/${accessCode}`,
        {
          withCredentials: true,
        }
      );
      setUser(response.data);
      setLoading(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch user details');
      setLoading(false);
    }
  };

  const handleToggleAccess = async () => {
    try {
      if (!user?.validationKeyDetails) return;

      setUpdating(true);
      const isCurrentlyRevoked = user.validationKeyDetails.status === 'REVOKED';
      const newStatus = isCurrentlyRevoked ? 'ACTIVE' : 'REVOKED';

      await axios.post(
        'http://localhost:3002/api/validation-keys/change-key-status',
        {
          customerId: user.validationKeyDetails.customerId,
          status: newStatus,
        },
        {
          withCredentials: true,
        }
      );

      // Refetch user details after successful update
      await fetchUserDetails();
      setUpdating(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update access code');
      setUpdating(false);
    }
  };

  const handleCopyAccessCode = async () => {
    if (!user?.validationKeyDetails?.key) return;

    try {
      await navigator.clipboard.writeText(user.validationKeyDetails.key);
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
    });
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
        <div className="flex items-center justify-center h-full">
          <div className="text-gray-400">Loading user details...</div>
        </div>
      </main>
    );
  }

  if (error || !user) {
    return (
      <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
        <div className="text-center text-gray-400">
          {error || 'User not found'}
        </div>
      </main>
    );
  }

  const isRevoked = user.validationKeyDetails?.status === 'REVOKED';

  return (
    <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <button
          onClick={() => navigate('/dashboard/users')}
          className="hover:text-white"
        >
          Users
        </button>
        <span>{'>'}</span>
        <span className="text-white">User Details</span>
      </div>

      {/* Header with Check Alert button */}
      <div className="flex justify-end mb-6">
        <button
          onClick={() => navigate(`/dashboard/users/${accessCode}/alerts`)}
          className="bg-cyan-500 hover:bg-cyan-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
        >
          Check Alert
        </button>
      </div>

      {/* User Details Card */}
      <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg p-8 max-w-3xl mb-6">
        <div className="flex items-start justify-between mb-8">
          <h2 className="text-2xl font-bold text-white">User Details</h2>
          {user.validationKeyDetails && (
            <button
              onClick={handleToggleAccess}
              disabled={updating}
              className={`${
                isRevoked
                  ? 'bg-green-500 hover:bg-green-600'
                  : 'bg-red-500 hover:bg-red-600'
              } text-white px-6 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {updating
                ? 'Updating...'
                : isRevoked
                  ? 'Activate Access Code'
                  : 'Revoke Access Code'}
            </button>
          )}
        </div>

        {/* User Avatar */}
        <div className="flex justify-center mb-8">
          <img
            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`}
            alt={user.name}
            className="w-24 h-24 rounded-full border-4 border-[#1e3a5f]"
          />
        </div>

        {/* User Info Grid */}
        <div className="space-y-4">
          {user.validationKeyDetails && (
            <>
              <div className="py-3 border-b border-[#1e3a5f]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400">Access Code</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopyAccessCode}
                      className="flex items-center gap-2 bg-[#1e3a5f] hover:bg-[#2a4a6f] text-white px-3 py-1.5 rounded text-sm transition-colors"
                      title="Copy access code"
                    >
                      {copied ? (
                        <>
                          <Check size={16} />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy size={16} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    {isRevoked && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-500/20 text-red-400 border border-red-500/30">
                        REVOKED
                      </span>
                    )}
                    {user.validationKeyDetails.status === 'EXPIRED' && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
                        EXPIRED
                      </span>
                    )}
                    {user.validationKeyDetails.status === 'ACTIVE' && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30">
                        ACTIVE
                      </span>
                    )}
                  </div>
                </div>
                <div className="bg-[#030b1a] p-3 rounded border border-[#1e3a5f] break-all">
                  <code className="text-white font-mono text-sm">
                    {user.validationKeyDetails.key}
                  </code>
                </div>
              </div>

              <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
                <span className="text-gray-400">Key Expires</span>
                <span className="text-white font-medium">
                  {formatDateTime(user.validationKeyDetails.ttl)}
                </span>
              </div>
            </>
          )}

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Name</span>
            <span className="text-white font-medium">{user.name}</span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Email Address</span>
            <span className="text-white font-medium">{user.email}</span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">User ID</span>
            <span className="text-white font-medium">{user.id}</span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">User Role</span>
            <span className="text-white font-medium">{user.userRole}</span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Date Created</span>
            <span className="text-white font-medium">
              {formatDate(user.createdAt)}
            </span>
          </div>

          <div className="flex items-center justify-between py-3">
            <span className="text-gray-400">Status</span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                user.status === 'ACTIVE'
                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                  : user.status === 'INACTIVE'
                    ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                    : 'bg-red-500/20 text-red-400 border border-red-500/30'
              }`}
            >
              {user.status}
            </span>
          </div>
        </div>
      </div>

      {/* Detection Stats Card */}
      {user.detectionStats && (
        <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg p-8 max-w-3xl">
          <h2 className="text-2xl font-bold text-white mb-6">
            Detection Statistics
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-[#030b1a] p-4 rounded-lg border border-[#1e3a5f]">
              <div className="text-gray-400 text-sm mb-1">
                Total Scanned Malware
              </div>
              <div className="text-2xl font-bold text-white">
                {user.detectionStats.totalScannedMalware}
              </div>
            </div>

            <div className="bg-[#030b1a] p-4 rounded-lg border border-[#1e3a5f]">
              <div className="text-gray-400 text-sm mb-1">
                Total Scanned URLs
              </div>
              <div className="text-2xl font-bold text-white">
                {user.detectionStats.totalScannedUrls}
              </div>
            </div>

            <div className="bg-[#030b1a] p-4 rounded-lg border border-red-500/30">
              <div className="text-gray-400 text-sm mb-1">Blocked Malware</div>
              <div className="text-2xl font-bold text-red-400">
                {user.detectionStats.totalBlockedMalware}
              </div>
            </div>

            <div className="bg-[#030b1a] p-4 rounded-lg border border-red-500/30">
              <div className="text-gray-400 text-sm mb-1">Blocked URLs</div>
              <div className="text-2xl font-bold text-red-400">
                {user.detectionStats.totalUrlsBlocked}
              </div>
            </div>

            <div className="bg-[#030b1a] p-4 rounded-lg border border-green-500/30">
              <div className="text-gray-400 text-sm mb-1">Safe Malware</div>
              <div className="text-2xl font-bold text-green-400">
                {user.detectionStats.totalMarkedAsSafeMalware}
              </div>
            </div>

            <div className="bg-[#030b1a] p-4 rounded-lg border border-green-500/30">
              <div className="text-gray-400 text-sm mb-1">Allowed URLs</div>
              <div className="text-2xl font-bold text-green-400">
                {user.detectionStats.totalUrlsAllowed}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default UserDetailsPage;
