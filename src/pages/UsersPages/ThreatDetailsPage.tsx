import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

interface DetectionDetails {
  id: string;
  reason: string;
  status: 'BLOCKED' | 'ALLOWED' | 'LOGGED' | 'PENDING';
  category: 'URL' | 'APP';
  createdAt: string;
  updatedAt: string;
  customerId: number;
}

const ThreatDetailsPage: React.FC = () => {
  const { alertId, accessCode } = useParams<{
    alertId: string;
    accessCode: string;
  }>();
  const navigate = useNavigate();
  const [detection, setDetection] = useState<DetectionDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (alertId) {
      fetchDetectionDetails();
    }
  }, [alertId]);

  const fetchDetectionDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `http://localhost:3002/api/detections/${alertId}`,
        {
          withCredentials: true,
        }
      );
      setDetection(response.data);
      setLoading(false);
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Failed to fetch detection details'
      );
      setLoading(false);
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

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    const timeStr = date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });

    return isToday ? `Today, ${timeStr}` : timeStr;
  };

  const getSeverity = (status: string) => {
    return status === 'BLOCKED'
      ? 'High'
      : status === 'ALLOWED'
        ? 'Low'
        : 'Medium';
  };

  if (loading) {
    return (
      <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
        <div className="flex items-center justify-center h-full">
          <div className="text-gray-400">Loading threat details...</div>
        </div>
      </main>
    );
  }

  if (error || !detection) {
    return (
      <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
        <div className="text-center text-gray-400">
          {error || 'Threat not found'}
        </div>
      </main>
    );
  }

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
        <button
          onClick={() => navigate(`/dashboard/users/${accessCode}`)}
          className="hover:text-white"
        >
          User Details
        </button>
        <span>{'>'}</span>
        <button
          onClick={() => navigate(`/dashboard/users/${accessCode}/alerts`)}
          className="hover:text-white"
        >
          Alerts
        </button>
        <span>{'>'}</span>
        <span className="text-white">Threat details</span>
      </div>

      {/* Threat Details Card */}
      <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg p-8 max-w-3xl">
        <h2 className="text-2xl font-bold text-white mb-8">Threat Details</h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Alert ID</span>
            <span className="text-white font-medium font-mono text-sm">
              {detection.id}
            </span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Category</span>
            <span className="text-white font-medium">{detection.category}</span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Reason</span>
            <span className="text-white font-medium">{detection.reason}</span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Customer ID</span>
            <span className="text-white font-medium">
              {detection.customerId}
            </span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Severity</span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                getSeverity(detection.status) === 'High'
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : getSeverity(detection.status) === 'Medium'
                    ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                    : 'bg-green-500/20 text-green-400 border border-green-500/30'
              }`}
            >
              {getSeverity(detection.status)}
            </span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Date Created</span>
            <span className="text-white font-medium">
              {formatDate(detection.createdAt)}
            </span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Time</span>
            <span className="text-white font-medium">
              {formatTime(detection.createdAt)}
            </span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Last Updated</span>
            <span className="text-white font-medium">
              {formatDate(detection.updatedAt)}
            </span>
          </div>

          <div className="flex items-center justify-between py-3">
            <span className="text-gray-400">Status</span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                detection.status === 'BLOCKED'
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                  : detection.status === 'ALLOWED'
                    ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                    : detection.status === 'PENDING'
                      ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                      : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
              }`}
            >
              {detection.status}
            </span>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ThreatDetailsPage;
