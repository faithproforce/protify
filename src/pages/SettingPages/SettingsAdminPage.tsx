import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Download, Search } from 'lucide-react';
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

const SettingsAdminPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchAdminUsers();
  }, [currentPage]);

  const fetchAdminUsers = async () => {
    try {
      setLoading(true);
      const response = await axios.get<ApiResponse>(
        `http://localhost:3002/api/users?userRole=ADMIN&page=${currentPage}`,
        {
          withCredentials: true,
        }
      );
      setAdminUsers(response.data.data);
      setTotalPages(response.data.meta.totalPages);
      setLoading(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch admin users');
      setLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (currentPage <= 3) {
        for (let i = 1; i <= Math.min(5, totalPages); i++) {
          pages.push(i);
        }
        if (totalPages > 5) {
          pages.push('...');
          pages.push(totalPages);
        }
      } else if (currentPage >= totalPages - 2) {
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 4; i <= totalPages; i++) {
          if (i > 1) pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push('...');
        pages.push(currentPage - 1);
        pages.push(currentPage);
        pages.push(currentPage + 1);
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const filteredUsers = adminUsers.filter(
    (user) =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.id.toString().includes(searchQuery.toLowerCase())
  );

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
      <h1 className="text-3xl font-bold mb-8">Account Security</h1>

      {error && (
        <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400">
          {error}
        </div>
      )}

      <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg">
        <div className="p-6 border-b border-[#1e3a5f]">
          <h2 className="text-xl font-bold mb-1">Admin User List</h2>
          <p className="text-gray-400 text-sm">View the list of Admin users</p>
        </div>

        {/* Table Controls */}
        <div className="p-4 border-b border-[#1e3a5f] flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-[#051225] border border-[#1e3a5f] rounded-lg hover:border-cyan-500 transition-colors">
            <Calendar size={16} />
            Date
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-[#051225] border border-[#1e3a5f] rounded-lg hover:border-cyan-500 transition-colors">
            <Download size={16} />
            Export
          </button>
          <div className="flex-1">
            <div className="relative max-w-md ml-auto">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#051225] border border-[#1e3a5f] rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[#1e3a5f]">
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                  USERS ID
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                  USERS NAME
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                  EMAIL ADDRESS
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                  PASSWORD
                </th>
                <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                  DATE ADDED
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    onClick={() =>
                      navigate(`/dashboard/settings/admin/${user.id}`)
                    }
                    className="border-b border-[#1e3a5f] hover:bg-[#051225] transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4 text-sm text-gray-300">
                      #{user.id.toString().padStart(5, '0')}
                    </td>
                    <td className="px-6 py-4 text-sm text-white">
                      {user.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      ••••••••••
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {formatDate(user.createdAt)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-8 text-center text-gray-400"
                  >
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
          <div className="p-4 flex items-center justify-center gap-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Prev
            </button>
            {getPageNumbers().map((page, index) =>
              typeof page === 'number' ? (
                <button
                  key={index}
                  onClick={() => handlePageChange(page)}
                  className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                    page === currentPage
                      ? 'bg-cyan-500 text-white'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {page.toString().padStart(2, '0')}
                </button>
              ) : (
                <span key={index} className="px-2 text-gray-400">
                  {page}
                </span>
              )
            )}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </main>
  );
};

export default SettingsAdminPage;
