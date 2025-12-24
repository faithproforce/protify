import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Shield,
  Users,
  UserPlus,
  AlertTriangle,
  FileText,
  Settings,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const location = useLocation();
  const [isSettingsOpen, setIsSettingsOpen] = useState(
    location.pathname.includes('/dashboard/settings')
  );

  // Toggle settings dropdown
  const toggleSettings = () => {
    setIsSettingsOpen(!isSettingsOpen);
  };

  // Check if any settings route is active
  const isSettingsActive = location.pathname.includes('/dashboard/settings');

  return (
    <div className="w-64 bg-[#051225] border-r border-[#1e3a5f] flex flex-col">
      <div className="p-6 border-b border-[#1e3a5f]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-cyan-500 rounded-lg flex items-center justify-center">
            <Shield size={20} />
          </div>
          <span className="text-xl font-bold">Protify</span>
        </div>
      </div>

      <div className="p-6 border-b border-[#1e3a5f]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
            <Shield size={20} className="text-[#051225]" />
          </div>
          <div>
            <div className="font-semibold">Proforce Intelligence</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        <NavLink
          to="/dashboard"
          end
          className={({ isActive }) =>
            `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              isActive
                ? 'bg-[#1e3a5f] text-white'
                : 'text-gray-400 hover:text-white hover:bg-[#0f1f35]'
            }`
          }
        >
          <div className="grid grid-cols-2 gap-0.5 w-5 h-5">
            <div className="bg-current rounded-sm"></div>
            <div className="bg-current rounded-sm"></div>
            <div className="bg-current rounded-sm"></div>
            <div className="bg-current rounded-sm"></div>
          </div>
          <span className="flex-1 text-left">Dashboard</span>
        </NavLink>

        <NavLink
          to="/dashboard/users"
          className={({ isActive }) =>
            `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              isActive
                ? 'bg-[#1e3a5f] text-white'
                : 'text-gray-400 hover:text-white hover:bg-[#0f1f35]'
            }`
          }
        >
          <Users size={20} />
          <span className="flex-1 text-left">Users</span>
        </NavLink>

        <NavLink
          to="/dashboard/add-users"
          className={({ isActive }) =>
            `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              isActive
                ? 'bg-[#1e3a5f] text-white'
                : 'text-gray-400 hover:text-white hover:bg-[#0f1f35]'
            }`
          }
        >
          <UserPlus size={20} />
          <span className="flex-1 text-left">Add Users</span>
        </NavLink>

        <NavLink
          to="/dashboard/threats"
          className={({ isActive }) =>
            `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              isActive
                ? 'bg-[#1e3a5f] text-white'
                : 'text-gray-400 hover:text-white hover:bg-[#0f1f35]'
            }`
          }
        >
          <AlertTriangle size={20} />
          <span className="flex-1 text-left">Threats</span>
        </NavLink>

        <NavLink
          to="/dashboard/report"
          className={({ isActive }) =>
            `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              isActive
                ? 'bg-[#1e3a5f] text-white'
                : 'text-gray-400 hover:text-white hover:bg-[#0f1f35]'
            }`
          }
        >
          <FileText size={20} />
          <span className="flex-1 text-left">Report</span>
        </NavLink>

        {/* Settings with Dropdown */}
        <div>
          <button
            onClick={toggleSettings}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              isSettingsActive
                ? 'bg-[#1e3a5f] text-white'
                : 'text-gray-400 hover:text-white hover:bg-[#0f1f35]'
            }`}
          >
            <Settings size={20} />
            <span className="flex-1 text-left">Settings</span>
            {isSettingsOpen ? (
              <ChevronUp size={16} />
            ) : (
              <ChevronDown size={16} />
            )}
          </button>

          {/* Dropdown Menu */}
          {isSettingsOpen && (
            <div className="ml-8 mt-1 space-y-1">
              <NavLink
                to="/dashboard/settings/security"
                className={({ isActive }) =>
                  `w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-sm ${
                    isActive
                      ? 'bg-[#1e3a5f] text-white'
                      : 'text-gray-400 hover:text-white hover:bg-[#0f1f35]'
                  }`
                }
              >
                Account Security
              </NavLink>
              <NavLink
                to="/dashboard/settings/admin"
                className={({ isActive }) =>
                  `w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-sm ${
                    isActive
                      ? 'bg-[#1e3a5f] text-white'
                      : 'text-gray-400 hover:text-white hover:bg-[#0f1f35]'
                  }`
                }
              >
                Admin
              </NavLink>
            </div>
          )}
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
