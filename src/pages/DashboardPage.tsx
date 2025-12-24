import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StatCard from '../components/StatCard';
import {
  Users,
  ChevronDown,
  Search,
  Download,
  Filter,
  Calendar,
  Shield,
  Link,
  AlertTriangle,
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import axios from 'axios';

interface Detection {
  id: string;
  reason: string;
  status: 'BLOCKED' | 'ALLOWED' | 'LOGGED';
  category: 'URL' | 'APP';
  createdAt: string;
  updatedAt: string;
  customerId: number;
  customer: {
    name: string;
    deviceName: string;
  };
}

interface DetectionStats {
  totalDetections: number;
  totalUrlsAllowed: number;
  totalUrlsBlocked: number;
  totalScannedMalware: number;
}

interface UserStats {
  totalCount: number;
}

interface UserData {
  id: number;
  email: string;
  name: string;
  userRole: string;
  adminRole: string;
  status: string;
  adminId: number;
}

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [userData, setUserData] = useState<UserData | null>(null);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [detectionStats, setDetectionStats] = useState<DetectionStats | null>(
    null
  );
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const userDataStr = localStorage.getItem('userData');
    if (userDataStr) {
      setUserData(JSON.parse(userDataStr));
    }
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsResponse, usersResponse, detectionsResponse] =
        await Promise.all([
          axios.get('http://localhost:3002/api/detections/stats', {
            withCredentials: true,
          }),
          axios.get('http://localhost:3002/api/users/total-number', {
            withCredentials: true,
          }),
          axios.get('http://localhost:3002/api/detections?page=1&limit=10', {
            withCredentials: true,
          }),
        ]);

      setDetectionStats(statsResponse.data);
      setUserStats(usersResponse.data);
      setDetections(detectionsResponse.data.data || detectionsResponse.data);
      setLoading(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch dashboard data');
      setLoading(false);
    }
  };

  const filteredDetections = detections.filter(
    (detection) =>
      detection.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      detection.customer.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      detection.reason.toLowerCase().includes(searchQuery.toLowerCase()) ||
      detection.customer.deviceName
        .toLowerCase()
        .includes(searchQuery.toLowerCase())
  );

  const handleExport = () => {
    const headers = [
      'Alert ID',
      'User Name',
      'Reason',
      'Device',
      'Date',
      'Time',
      'Status',
      'Category',
    ];
    const csvData = filteredDetections.map((d) => [
      d.id,
      d.customer.name,
      d.reason,
      d.customer.deviceName,
      formatDate(d.createdAt),
      formatTime(d.createdAt),
      d.status,
      d.category,
    ]);

    const csv = [
      headers.join(','),
      ...csvData.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `security-alerts-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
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

  if (loading) {
    return (
      <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
        <div className="flex items-center justify-center h-full">
          <div className="text-gray-400">Loading dashboard...</div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        {userData && (
          <p className="text-gray-400">
            {getGreeting()},{' '}
            <span className="text-cyan-400">{userData.name}</span>
          </p>
        )}
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center justify-between">
          <p className="text-red-400 text-sm">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="text-cyan-400 hover:text-cyan-300 text-sm font-medium"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={<Users size={24} className="text-blue-400" />}
          value={userStats?.totalCount.toLocaleString() || '0'}
          label="Total Users"
          color="bg-blue-500/10"
        />
        <StatCard
          icon={
            <div className="w-6 h-6 rounded-full border-2 border-red-400 flex items-center justify-center">
              <div className="w-3 h-0.5 bg-red-400 rotate-45"></div>
            </div>
          }
          value={detectionStats?.totalUrlsBlocked.toLocaleString() || '0'}
          label="Total URL Blocked"
          color="bg-red-500/10"
        />
        <StatCard
          icon={<Link size={24} className="text-green-400" />}
          value={detectionStats?.totalUrlsAllowed.toLocaleString() || '0'}
          label="Total URL Approved"
          color="bg-green-500/10"
        />
        <StatCard
          icon={<Shield size={24} className="text-yellow-400" />}
          value={detectionStats?.totalScannedMalware.toLocaleString() || '0'}
          label="Total Scanned Malware"
          color="bg-yellow-500/10"
        />
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">Total Detections</span>
            <AlertTriangle size={20} className="text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-white">
            {detectionStats?.totalDetections.toLocaleString() || '0'}
          </div>
          <div className="text-xs text-gray-500 mt-1">System-wide alerts</div>
        </div>

        <div className="bg-[#0a1628] border border-green-500/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">Allowed Rate</span>
            <div className="text-green-400 text-xs font-medium">
              {detectionStats && detectionStats.totalDetections > 0
                ? `${((detectionStats.totalUrlsAllowed / detectionStats.totalDetections) * 100).toFixed(1)}%`
                : '0%'}
            </div>
          </div>
          <div className="text-2xl font-bold text-green-400">
            {detectionStats?.totalUrlsAllowed || '0'}
          </div>
          <div className="text-xs text-gray-500 mt-1">Safe URLs approved</div>
        </div>

        <div className="bg-[#0a1628] border border-red-500/30 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-gray-400 text-sm">Block Rate</span>
            <div className="text-red-400 text-xs font-medium">
              {detectionStats && detectionStats.totalDetections > 0
                ? `${((detectionStats.totalUrlsBlocked / detectionStats.totalDetections) * 100).toFixed(1)}%`
                : '0%'}
            </div>
          </div>
          <div className="text-2xl font-bold text-red-400">
            {detectionStats?.totalUrlsBlocked || '0'}
          </div>
          <div className="text-xs text-gray-500 mt-1">Threats blocked</div>
        </div>
      </div>

      <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg">
        <div className="p-6 border-b border-[#1e3a5f]">
          <h2 className="text-xl font-bold mb-1">Security Alerts & Threats</h2>
          <p className="text-gray-400 text-sm">
            Recent system-wide alerts from threat detection engines
          </p>
        </div>

        <div className="p-4 border-b border-[#1e3a5f] flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-[#051225] border border-[#1e3a5f] rounded-lg hover:border-cyan-500 transition-colors">
            <Calendar size={16} />
            Date
            <ChevronDown size={16} />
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
                placeholder="Search alerts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#051225] border border-[#1e3a5f] rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>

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
                  REASON
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                  DEVICE
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                  CATEGORY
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
              {filteredDetections.length > 0 ? (
                filteredDetections.map((detection) => (
                  <tr
                    key={detection.id}
                    onClick={() =>
                      navigate(`/dashboard/alerts/${detection.id}`)
                    }
                    className="border-b border-[#1e3a5f] hover:bg-[#051225] transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4 text-sm text-gray-300 font-mono">
                      {detection.id.substring(0, 8)}...
                    </td>
                    <td className="px-6 py-4 text-sm text-white">
                      {detection.customer.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300 max-w-xs truncate">
                      {detection.reason}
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
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-8 text-center text-gray-400"
                  >
                    {searchQuery
                      ? 'No alerts found matching your search'
                      : 'No alerts available'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filteredDetections.length > 0 && (
          <div className="p-4 border-t border-[#1e3a5f] flex items-center justify-between text-sm text-gray-400">
            <span>
              Showing {filteredDetections.length} of {detections.length} recent
              alerts
            </span>
            <button
              onClick={() => navigate('/dashboard/alerts')}
              className="text-cyan-400 hover:text-cyan-300 font-medium"
            >
              View All Alerts →
            </button>
          </div>
        )}
      </div>
    </main>
  );
};

export default DashboardPage;
