import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bell, Search, LogOut } from 'lucide-react';
import NotificationPanel from './NotificationPanel';
import axios from 'axios';

interface UserData {
  id: number;
  email: string;
  name: string;
  userRole: string;
  adminRole: string;
  status: string;
  adminId: number;
}

const Header: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [showLogoutMenu, setShowLogoutMenu] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const userDataStr = localStorage.getItem('userData');
    if (userDataStr) {
      setUserData(JSON.parse(userDataStr));
    }
  }, []);

  const showAddUsersButton = location.pathname === '/dashboard';

  const handleLogout = async () => {
    try {
      await axios.post(
        'http://localhost:3002/api/auth/admin-logout',
        {},
        { withCredentials: true }
      );
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('userData');
      localStorage.removeItem('isAuthenticated');
      navigate('/');
    }
  };

  const avatarSeed = userData?.email || 'default';

  return (
    <>
      <header className="bg-[#051225] border-b border-[#1e3a5f] px-8 py-[12px]">
        <div className="flex items-center justify-between">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Search"
                className="w-full bg-[#0a1628] border border-[#1e3a5f] rounded-lg pl-10 pr-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            {showAddUsersButton && (
              <button
                onClick={() => navigate('/dashboard/add-users')}
                className="bg-cyan-500 hover:bg-cyan-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                Add Users
              </button>
            )}
            <button
              onClick={() => setShowNotifications(true)}
              className="p-2 hover:bg-[#0a1628] rounded-lg transition-colors relative"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>
            <div className="relative">
              <button
                onClick={() => setShowLogoutMenu(!showLogoutMenu)}
                className="flex items-center gap-3 hover:bg-[#0a1628] p-2 rounded-lg transition-colors"
              >
                <img
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}`}
                  alt="User"
                  className="w-10 h-10 rounded-full"
                />
                <div className="text-left">
                  <div className="font-semibold">
                    {userData?.name || 'User'}
                  </div>
                  <div className="text-xs text-gray-400">
                    {userData?.adminRole === 'SUPER_ADMIN'
                      ? 'Super Admin'
                      : 'Admin Account'}
                  </div>
                </div>
              </button>

              {showLogoutMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-[#0a1628] border border-[#1e3a5f] rounded-lg shadow-lg overflow-hidden z-50">
                  <div className="p-3 border-b border-[#1e3a5f]">
                    <div className="text-sm font-medium text-white">
                      {userData?.name}
                    </div>
                    <div className="text-xs text-gray-400">
                      {userData?.email}
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-2 text-left text-sm text-red-400 hover:bg-[#051225] transition-colors flex items-center gap-2"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <NotificationPanel
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        onUnreadCountChange={setUnreadCount}
      />

      {showLogoutMenu && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowLogoutMenu(false)}
        />
      )}
    </>
  );
};

export default Header;
