import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Download,
  Search,
  Filter,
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

const CategoryBadge: React.FC<{ category: Detection['category'] }> = ({
  category,
}) => {
  const styles = {
    URL: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    APP: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium border ${styles[category]}`}
    >
      {category}
    </span>
  );
};

const UserAlertsPage: React.FC = () => {
  const { accessCode } = useParams<{ accessCode: string }>();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [detections, setDetections] = useState<Detection[]>([]);
  const [meta, setMeta] = useState<DetectionsResponse['meta'] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [customerId, setCustomerId] = useState<number | null>(null);
  const [userName, setUserName] = useState('');

  useEffect(() => {
    if (accessCode) {
      fetchUserInfo();
    }
  }, [accessCode]);

  useEffect(() => {
    if (customerId) {
      fetchDetections(currentPage);
    }
  }, [customerId, currentPage]);

  const fetchUserInfo = async () => {
    try {
      const response = await axios.get(
        `http://localhost:3002/api/users/${accessCode}`,
        {
          withCredentials: true,
        }
      );
      setCustomerId(response.data.validationKeyDetails?.customerId || null);
      setUserName(response.data.name);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch user info');
      setLoading(false);
    }
  };

  const fetchDetections = async (page: number = 1) => {
    try {
      setLoading(true);
      const response = await axios.get<DetectionsResponse>(
        `http://localhost:3002/api/detections/customer/${customerId}?page=${page}&limit=10`,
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

  const handleExport = () => {
    // Convert detections to CSV
    const headers = [
      'Alert ID',
      'Category',
      'Reason',
      'Status',
      'Device',
      'Date',
      'Time',
    ];
    const csvData = filteredDetections.map((d) => [
      d.id,
      d.category,
      d.reason,
      d.status,
      d.customer.deviceName,
      formatDate(d.createdAt),
      formatTime(d.createdAt),
    ]);

    const csv = [
      headers.join(','),
      ...csvData.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alerts-${userName}-${new Date().toISOString().split('T')[0]}.csv`;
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
          <div className="text-gray-400">Loading alerts...</div>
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
        <span className="text-white">Alerts</span>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Summary Stats */}
      {meta && (
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg p-4">
            <div className="text-gray-400 text-sm mb-1">Total Alerts</div>
            <div className="text-2xl font-bold text-white">
              {meta.totalDetections}
            </div>
          </div>
          <div className="bg-[#0a1628] border border-red-500/30 rounded-lg p-4">
            <div className="text-gray-400 text-sm mb-1">Blocked</div>
            <div className="text-2xl font-bold text-red-400">
              {detections.filter((d) => d.status === 'BLOCKED').length}
            </div>
          </div>
          <div className="bg-[#0a1628] border border-green-500/30 rounded-lg p-4">
            <div className="text-gray-400 text-sm mb-1">Allowed</div>
            <div className="text-2xl font-bold text-green-400">
              {detections.filter((d) => d.status === 'ALLOWED').length}
            </div>
          </div>
          <div className="bg-[#0a1628] border border-blue-500/30 rounded-lg p-4">
            <div className="text-gray-400 text-sm mb-1">Logged</div>
            <div className="text-2xl font-bold text-blue-400">
              {detections.filter((d) => d.status === 'LOGGED').length}
            </div>
          </div>
        </div>
      )}

      {/* Alerts Table */}
      <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg">
        <div className="p-6 border-b border-[#1e3a5f]">
          <h2 className="text-xl font-bold mb-1">All User Alerts</h2>
          <p className="text-gray-400 text-sm">
            {userName && `${userName}'s alerts - `}
            Total: {meta?.totalDetections || 0} alerts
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
                placeholder="Search alerts..."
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
                      CATEGORY
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                      DEVICE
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
                        navigate(
                          `/dashboard/users/${accessCode}/alerts/${detection.id}`
                        )
                      }
                      className="border-b border-[#1e3a5f] hover:bg-[#051225] transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4 text-sm text-gray-300 font-mono">
                        {detection.id.substring(0, 8)}...
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <CategoryBadge category={detection.category} />
                      </td>
                      <td className="px-6 py-4 text-sm text-white">
                        {detection.customer.deviceName}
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
                  {meta.totalDetections} total alerts)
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
                        // Show first page, last page, current page, and pages around current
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
            <p className="text-xl text-white font-semibold mb-2">
              {searchQuery ? 'No alerts found' : 'No alerts for this user'}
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

export default UserAlertsPage;
