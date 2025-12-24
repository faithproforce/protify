import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface Admin {
  id: number;
  adminRole: 'SUPER_ADMIN' | 'REGULAR_ADMIN';
  userId: number;
}

interface AdminUser {
  id: number;
  email: string;
  name: string;
  userRole: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  createdAt: string;
  updatedAt: string;
  admin: Admin;
  customer: null;
}

interface ApiResponse {
  meta: {
    totalUsers: number;
    pageSize: number;
    totalPages: number;
    currentPage: number;
  };
  data: AdminUser[];
}

const AdminUserListPage: React.FC = () => {
  const navigate = useNavigate();
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [meta, setMeta] = useState({
    totalUsers: 0,
    pageSize: 10,
    totalPages: 1,
    currentPage: 1,
  });

  useEffect(() => {
    fetchAdminUsers();
  }, [currentPage]);

  const fetchAdminUsers = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await axios.get<ApiResponse>(
        `http://localhost:3002/api/users?userRole=ADMIN`,
        {
          withCredentials: true,
        }
      );

      setAdminUsers(response.data.data);
      setMeta(response.data.meta);
      setTotalPages(response.data.meta.totalPages);
      setLoading(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch admin users');
      setLoading(false);
    }
  };

  const handleExport = () => {
    // Convert data to CSV
    const headers = [
      'USERS ID',
      'USERS NAME',
      'EMAIL ADDRESS',
      'PASSWORD',
      'DATE ADDED',
    ];
    const csvData = adminUsers.map((user) => [
      user.id,
      user.name,
      user.email,
      '********', // Don't export actual passwords
      formatDate(user.createdAt),
    ]);

    const csv = [
      headers.join(','),
      ...csvData.map((row) => row.join(',')),
    ].join('\n');

    // Create download link
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `admin-users-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const handleUserClick = (userId: number) => {
    navigate(`/dashboard/settings/admin/${userId}`);
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  // Filter users based on search query
  const filteredUsers = adminUsers.filter((user) => {
    const query = searchQuery.toLowerCase();
    return (
      user.id.toString().includes(query) ||
      user.name.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query)
    );
  });

  // Generate page numbers for pagination
  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, '...', totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, '...', totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', currentPage, '...', totalPages);
      }
    }

    return pages;
  };

  if (loading) {
    return (
      <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
        <div className="flex items-center justify-center h-full">
          <div className="text-gray-400">Loading admin users...</div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white mb-2">Account Security</h1>
      </div>

      {/* Admin User List Card */}
      <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg p-6">
        {/* Card Header */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-white mb-1">Admin User List</h2>
          <p className="text-gray-400 text-sm">View the list of Admin users</p>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-[#1e3a5f] text-gray-300 rounded-lg hover:bg-[#2a4a6f] transition-colors">
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              Date
            </button>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 bg-[#1e3a5f] text-gray-300 rounded-lg hover:bg-[#2a4a6f] transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              Export
            </button>
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 bg-[#0a1628] border border-[#1e3a5f] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 w-64"
            />
            <svg
              className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#1e3a5f]">
                <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">
                  USERS ID
                </th>
                <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">
                  USERS NAME
                </th>
                <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">
                  EMAIL ADDRESS
                </th>
                <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">
                  PASSWORD
                </th>
                <th className="text-left py-4 px-4 text-gray-400 font-medium text-sm">
                  DATE ADDED
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    onClick={() => handleUserClick(user.id)}
                    className="border-b border-[#1e3a5f] hover:bg-[#1e3a5f]/30 cursor-pointer transition-colors"
                  >
                    <td className="py-4 px-4 text-gray-300">
                      #{user.id.toString().padStart(5, '0')}
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-blue-400 hover:text-blue-300">
                        {user.name}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-gray-300">{user.email}</td>
                    <td className="py-4 px-4 text-gray-300">••••••••••</td>
                    <td className="py-4 px-4 text-gray-300">
                      {formatDate(user.createdAt)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-400">
                    {searchQuery
                      ? 'No users found matching your search'
                      : 'No admin users found'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-2 text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              Prev
            </button>
            {getPageNumbers().map((page, index) => (
              <button
                key={index}
                onClick={() =>
                  typeof page === 'number' && handlePageChange(page)
                }
                disabled={page === '...'}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  page === currentPage
                    ? 'bg-cyan-500 text-white'
                    : page === '...'
                      ? 'text-gray-500 cursor-default'
                      : 'text-gray-400 hover:bg-[#1e3a5f] hover:text-white'
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-2 text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>
        )}

        {/* Results Info */}
        <div className="mt-4 text-center text-sm text-gray-400">
          Showing {filteredUsers.length} of {meta.totalUsers} admin users
        </div>
      </div>
    </main>
  );
};

export default AdminUserListPage;
