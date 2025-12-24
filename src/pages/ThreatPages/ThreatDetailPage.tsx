import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ExternalLink, Copy, Check } from 'lucide-react';
import axios from 'axios';

interface UrlDetails {
  url: string;
  domain: string;
  id: string;
  detectionId: string;
}

interface Customer {
  name: string;
  deviceName: string;
}

interface DetectionDetails {
  id: string;
  reason: string;
  status: 'BLOCKED' | 'ALLOWED' | 'LOGGED';
  category: 'URL' | 'APP';
  createdAt: string;
  updatedAt: string;
  customerId: number;
  urlDetails?: UrlDetails;
  customer: Customer;
}

const ThreatDetailPage: React.FC = () => {
  const { threatId } = useParams<{ threatId: string }>();
  const navigate = useNavigate();
  const [detection, setDetection] = useState<DetectionDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (threatId) {
      fetchDetectionDetails();
    }
  }, [threatId]);

  const fetchDetectionDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `http://localhost:3002/api/detections/${threatId}`,
        {
          withCredentials: true,
        }
      );
      setDetection(response.data);
      setLoading(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch threat details');
      setLoading(false);
    }
  };

  const handleCopyUrl = async () => {
    if (!detection?.urlDetails?.url) return;

    try {
      await navigator.clipboard.writeText(detection.urlDetails.url);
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

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const formatDateTime = (dateString: string) => {
    return `${formatDate(dateString)} at ${formatTime(dateString)}`;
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
          onClick={() => navigate('/dashboard/threats')}
          className="hover:text-white"
        >
          Threats
        </button>
        <span>{'>'}</span>
        <span className="text-white">Threat Details</span>
      </div>

      {/* Threat Details Card */}
      <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg p-8 max-w-3xl mb-6">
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
            <span
              className={`px-3 py-1 rounded text-xs font-medium ${
                detection.category === 'URL'
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                  : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
              }`}
            >
              {detection.category}
            </span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">User Name</span>
            <span className="text-white font-medium">
              {detection.customer.name}
            </span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Device</span>
            <span className="text-white font-medium">
              {detection.customer.deviceName}
            </span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Reason</span>
            <span className="text-white font-medium">{detection.reason}</span>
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
            <span className="text-gray-400">Detected At</span>
            <span className="text-white font-medium">
              {formatDateTime(detection.createdAt)}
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
                    : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
              }`}
            >
              {detection.status}
            </span>
          </div>
        </div>
      </div>

      {/* URL Details Card (if category is URL) */}
      {detection.category === 'URL' && detection.urlDetails && (
        <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg p-8 max-w-3xl">
          <h2 className="text-xl font-bold text-white mb-6">URL Details</h2>

          <div className="space-y-4">
            <div className="py-3 border-b border-[#1e3a5f]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-400">Full URL</span>
                <button
                  onClick={handleCopyUrl}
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
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <div className="bg-[#051225] p-3 rounded border border-[#1e3a5f] break-all">
                <code className="text-white font-mono text-sm">
                  {detection.urlDetails.url}
                </code>
              </div>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
              <span className="text-gray-400">Domain</span>
              <div className="flex items-center gap-2">
                <span className="text-white font-medium">
                  {detection.urlDetails.domain}
                </span>
                <ExternalLink size={16} className="text-gray-500" />
              </div>
            </div>

            <div className="flex items-center justify-between py-3">
              <span className="text-gray-400">URL Detection ID</span>
              <span className="text-white font-medium font-mono text-sm">
                {detection.urlDetails.id.substring(0, 8)}...
              </span>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};

export default ThreatDetailPage;
