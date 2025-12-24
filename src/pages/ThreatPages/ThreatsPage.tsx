import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Shield,
  Calendar,
  Download,
  Filter,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import axios from 'axios';

interface Customer {
  name: string;
  deviceName: string;
}

interface Detection {
  id: string;
  reason: string;
  status: 'BLOCKED' | 'ALLOWED' | 'LOGGED';
  category: 'URL' | 'APP';
  createdAt: string;
  updatedAt: string;
  customerId: number;
  customer: Customer;
}

interface DetectionsResponse {
  meta: {
    totalDetections: number;
    pageSize: number;
    totalPages: number;
    currentPage: number;
  };
  data: Detection[];
}

interface DetectionStats {
  totalDetections: number;
  totalUrlsAllowed: number;
  totalUrlsBlocked: number;
  totalScannedMalware: number;
}

// StatCard Component
const StatCard: React.FC<{
  icon: React.ReactNode;
  value: string;
  label: string;
  color: string;
}> = ({ icon, value, label, color }) => (
  <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg p-6">
    <div
      className={`w-12 h-12 rounded-lg ${color} flex items-center justify-center mb-4`}
    >
      {icon}
    </div>
    <div className="text-2xl font-bold text-white mb-1">{value}</div>
    <div className="text-sm text-gray-400">{label}</div>
  </div>
);

// StatusBadge Component
const StatusBadge: React.FC<{ status: Detection['status'] }> = ({ status }) => {
  const styles = {
    BLOCKED: 'bg-red-500/20 text-red-400 border-red-500/30',
    ALLOWED: 'bg-green-500/20 text-green-400 border-green-500/30',
    LOGGED: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium border ${styles[status]}`}
    >
      {status}
    </span>
  );
};

const ThreatsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [detections, setDetections] = useState<Detection[]>([]);
  const [meta, setMeta] = useState<DetectionsResponse['meta'] | null>(null);
  const [stats, setStats] = useState<DetectionStats>({
    totalDetections: 0,
    totalUrlsAllowed: 0,
    totalUrlsBlocked: 0,
    totalScannedMalware: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    fetchDetections(currentPage);
  }, [currentPage]);

  const fetchDetections = async (page: number = 1) => {
    try {
      setLoading(true);
      const response = await axios.get<DetectionsResponse>(
        `http://localhost:3002/api/detections?page=${page}&limit=10`,
        {
          withCredentials: true,
        }
      );
      setDetections(response.data.data);
      setMeta(response.data.meta);
      setLoading(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch detections');
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(
        'http://localhost:3002/api/detections/stats',
        {
          withCredentials: true,
        }
      );
      setStats(response.data);
    } catch (err: any) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const handleExport = () => {
    const headers = [
      'Alert ID',
      'User Name',
      'Reason',
      'Device',
      'Category',
      'Date',
      'Time',
      'Status',
    ];
    const csvData = filteredDetections.map((d) => [
      d.id,
      d.customer.name,
      d.reason,
      d.customer.deviceName,
      d.category,
      formatDate(d.createdAt),
      formatTime(d.createdAt),
      d.status,
    ]);

    const csv = [
      headers.join(','),
      ...csvData.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `threats-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const filteredDetections = detections.filter(
    (detection) =>
      detection.reason.toLowerCase().includes(searchQuery.toLowerCase()) ||
      detection.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      detection.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      detection.customer.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      detection.customer.deviceName
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
  );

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

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= (meta?.totalPages || 1)) {
      setCurrentPage(newPage);
    }
  };

  if (loading && !detections.length) {
    return (
      <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
        <div className="flex items-center justify-center h-full">
          <div className="text-gray-400">Loading threats...</div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
      <h1 className="text-3xl font-bold mb-8">Threats</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={<AlertTriangle size={24} className="text-blue-400" />}
          value={stats.totalDetections.toLocaleString()}
          label="Total Security Alerts"
          color="bg-blue-500/10"
        />
        <StatCard
          icon={
            <div className="w-6 h-6 rounded-full border-2 border-red-400 flex items-center justify-center">
              <div className="w-3 h-0.5 bg-red-400 rotate-45"></div>
            </div>
          }
          value={stats.totalUrlsBlocked.toLocaleString()}
          label="Total URL Blocked"
          color="bg-red-500/10"
        />
        <StatCard
          icon={
            <div className="w-6 h-6">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                className="text-green-400"
              >
                <path
                  d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          }
          value={stats.totalUrlsAllowed.toLocaleString()}
          label="Total URL Approved"
          color="bg-green-500/10"
        />
        <StatCard
          icon={<Shield size={24} className="text-yellow-400" />}
          value={stats.totalScannedMalware.toLocaleString()}
          label="Total Scanned Malware"
          color="bg-yellow-500/10"
        />
      </div>

      {/* Threats Table */}
      <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg">
        <div className="p-6 border-b border-[#1e3a5f]">
          <h2 className="text-xl font-bold mb-1">Security Alerts & Threats</h2>
          <p className="text-gray-400 text-sm">
            List of system-wide alerts from threat detection engines
          </p>
        </div>

        {/* Table Controls */}
        <div className="p-4 border-b border-[#1e3a5f] flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-[#051225] border border-[#1e3a5f] rounded-lg hover:border-cyan-500 transition-colors">
            <Calendar size={16} />
            Date
          </button>
          <button
            onClick={handleExport}
            disabled={detections.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-[#051225] border border-[#1e3a5f] rounded-lg hover:border-cyan-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download size={16} />
            Export
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-[#051225] border border-[#1e3a5f] rounded-lg hover:border-cyan-500 transition-colors">
            <Filter size={16} />
            Filter
          </button>
          <div className="flex-1">
            <div className="relative max-w-md ml-auto">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Search threats..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#051225] border border-[#1e3a5f] rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        {filteredDetections.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#1e3a5f]">
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                      ALERT ID
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                      USER NAME
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                      DEVICE
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                      CATEGORY
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                      REASON
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                      DATE
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                      TIME
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                      STATUS
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDetections.map((detection) => (
                    <tr
                      key={detection.id}
                      onClick={() =>
                        navigate(`/dashboard/threats/${detection.id}`)
                      }
                      className="border-b border-[#1e3a5f] hover:bg-[#051225] transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4 text-sm text-gray-300 font-mono">
                        {detection.id.substring(0, 8)}...
                      </td>
                      <td className="px-6 py-4 text-sm text-white">
                        {detection.customer.name}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">
                        {detection.customer.deviceName}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            detection.category === 'URL'
                              ? 'bg-purple-500/20 text-purple-400'
                              : 'bg-cyan-500/20 text-cyan-400'
                          }`}
                        >
                          {detection.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300 max-w-xs truncate">
                        {detection.reason}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">
                        {formatDate(detection.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">
                        {formatTime(detection.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <StatusBadge status={detection.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {meta && meta.totalPages > 1 && (
              <div className="p-4 border-t border-[#1e3a5f] flex items-center justify-between">
                <span className="text-sm text-gray-400">
                  Showing page {meta.currentPage} of {meta.totalPages} (
                  {meta.totalDetections} total threats)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="flex items-center gap-1 px-3 py-1.5 bg-[#051225] border border-[#1e3a5f] rounded-lg hover:border-cyan-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: meta.totalPages }, (_, i) => i + 1)
                      .filter((page) => {
                        return (
                          page === 1 ||
                          page === meta.totalPages ||
                          Math.abs(page - currentPage) <= 1
                        );
                      })
                      .map((page, idx, arr) => (
                        <React.Fragment key={page}>
                          {idx > 0 && arr[idx - 1] !== page - 1 && (
                            <span className="px-2 text-gray-500">...</span>
                          )}
                          <button
                            onClick={() => handlePageChange(page)}
                            className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                              page === currentPage
                                ? 'bg-cyan-500 text-white'
                                : 'bg-[#051225] border border-[#1e3a5f] hover:border-cyan-500'
                            }`}
                          >
                            {page}
                          </button>
                        </React.Fragment>
                      ))}
                  </div>
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === meta.totalPages}
                    className="flex items-center gap-1 px-3 py-1.5 bg-[#051225] border border-[#1e3a5f] rounded-lg hover:border-cyan-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="w-24 h-24 bg-cyan-500/10 border border-cyan-500/30 rounded-full flex items-center justify-center mb-6">
              <Shield size={40} className="text-cyan-500" />
            </div>
            <p className="text-xl text-white font-semibold mb-2">
              {searchQuery
                ? 'No threats found'
                : 'You currently have no security alert data'}
            </p>
            {searchQuery && (
              <p className="text-gray-400 text-sm">
                Try adjusting your search criteria
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  );
};

export default ThreatsPage;
