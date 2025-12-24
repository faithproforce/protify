import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StatCard from '../../components/StatCard';
import { Users as UsersIcon, X as XIcon, Search } from 'lucide-react';
import axios from 'axios';

interface User {
  id: number;
  name: string;
  email: string;
  userRole: string;
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  createdAt: string;
  updatedAt: string;
  validationKey: string;
  detectionStats: {
    totalUrlsAllowed: number;
    totalScannedMalware: number;
  };
}

const StatusBadge: React.FC<{ status: User['status'] }> = ({ status }) => {
  const styles = {
    ACTIVE: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    INACTIVE: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    SUSPENDED: 'bg-red-500/20 text-red-400 border-red-500/30',
  };

  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-medium border ${styles[status] || styles.INACTIVE}`}
    >
      {status}
    </span>
  );
};

const UsersPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    suspended: 0,
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        'http://localhost:3002/api/users?withDetectionStats=true',
        { withCredentials: true }
      );

      const userData = response.data.data || [];
      const meta = response.data.meta;

      setUsers(userData);

      // Calculate stats based on the fetched array
      const active = userData.filter((u: User) => u.status === 'ACTIVE').length;
      const inactive = userData.filter(
        (u: User) => u.status === 'INACTIVE'
      ).length;
      const suspended = userData.filter(
        (u: User) => u.status === 'SUSPENDED'
      ).length;

      setStats({
        total: meta?.totalUsers || userData.length,
        active,
        inactive,
        suspended,
      });

      setLoading(false);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch users');
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(
    (user) =>
      user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.validationKey?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
        <div className="flex items-center justify-center h-full">
          <div className="text-gray-400">Loading users...</div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
      <h1 className="text-3xl font-bold mb-8 text-white">Users Breakdown</h1>

      {error && (
        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={<UsersIcon size={24} className="text-blue-400" />}
          value={stats.total.toLocaleString()}
          label="Total Users"
          color="bg-blue-500/10"
        />
        <StatCard
          icon={<UsersIcon size={24} className="text-green-400" />}
          value={stats.active.toLocaleString()}
          label="Active Users"
          color="bg-green-500/10"
        />
        <StatCard
          icon={<XIcon size={24} className="text-red-400" />}
          value={stats.inactive.toLocaleString()}
          label="Inactive Users"
          color="bg-red-500/10"
        />
        <StatCard
          icon={<UsersIcon size={24} className="text-yellow-400" />}
          value={stats.suspended.toLocaleString()}
          label="Suspended Users"
          color="bg-yellow-500/10"
        />
      </div>

      <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg">
        <div className="p-6 border-b border-[#1e3a5f]">
          <h2 className="text-xl font-bold mb-1 text-white">All Users</h2>
          <p className="text-gray-400 text-sm">List of all User on Protify</p>
        </div>

        {/* Search Bar */}
        <div className="p-4 border-b border-[#1e3a5f] flex items-center gap-3">
          <div className="flex-1">
            <div className="relative max-w-md ml-auto">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Search by name, email or access code"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#051225] border border-[#1e3a5f] rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>

        {filteredUsers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#1e3a5f]">
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                    ACCESS CODE
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                    USER NAME
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                    EMAIL ADDRESS
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                    URL APPROVED
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                    SCANNED MALWARE
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                    DATE ADDED
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                    STATUS
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    onClick={() => navigate(`/dashboard/users/${user.id}`)}
                    className="border-b border-[#1e3a5f] hover:bg-[#051225] transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4 text-sm text-gray-300 font-mono">
                      {/* Using the string validationKey from your Postman JSON */}
                      {user.validationKey
                        ? `${user.validationKey.substring(0, 12)}...`
                        : 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm text-white">
                      {user.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {user.detectionStats.totalUrlsAllowed}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {user.detectionStats.totalScannedMalware}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <StatusBadge status={user.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-32">
            <p className="text-xl text-white font-semibold">No users found</p>
          </div>
        )}
      </div>
    </main>
  );
};

export default UsersPage;
