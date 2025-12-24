import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import {
  Users,
  Clock,
  FolderOpen,
  Calendar,
  Download,
  Filter,
  Search,
  MoreVertical,
} from 'lucide-react';

interface Report {
  id: string;
  userName: string;
  description: string;
  date: string;
  time: string;
  status: 'PENDING' | 'RESOLVED' | 'URGENT';
}

const mockReports: Report[] = [
  {
    id: '#Q89344',
    userName: 'Akinlade Tumise',
    description: 'Access Key Reset',
    date: '06, Dec 2025',
    time: 'Today, 12:00PM',
    status: 'PENDING',
  },
  {
    id: '#Q87654',
    userName: 'Bamise Ayodele',
    description: 'Failed Login Attempts Report',
    date: '06, Dec 2025',
    time: 'Today, 11:00AM',
    status: 'PENDING',
  },
  {
    id: '#Q88677',
    userName: 'Toluope Adebayo',
    description: 'Access Key Reset',
    date: '05, Dec 2025',
    time: '2:00PM',
    status: 'RESOLVED',
  },
  {
    id: '#Q88999',
    userName: 'Basiru Ahmed',
    description: 'Access Key Reset',
    date: '03, Dec 2025',
    time: '12:00PM',
    status: 'URGENT',
  },
  {
    id: '#Q88998',
    userName: 'Adeoye Lawrence',
    description: 'Failed Login Attempts Report',
    date: '03, Dec 2025',
    time: '3:30PM',
    status: 'RESOLVED',
  },
  {
    id: '#Q88997',
    userName: 'Dannie Timi',
    description: 'Access Key Reset',
    date: '03, Dec 2025',
    time: '11:00AM',
    status: 'RESOLVED',
  },
  {
    id: '#Q88996',
    userName: 'Kenny Fatih',
    description: 'Failed Login Attempts Report',
    date: '02, Dec 2025',
    time: '10:00AM',
    status: 'RESOLVED',
  },
  {
    id: '#Q88995',
    userName: 'Ore Promise',
    description: 'Access Key Reset',
    date: '02, Dec 2025',
    time: '1:00PM',
    status: 'URGENT',
  },
  {
    id: '#Q88994',
    userName: 'Jeptha Oreoluwa',
    description: 'Failed Login Attempts Report',
    date: '01, Dec 2025',
    time: '11:00AM',
    status: 'URGENT',
  },
  {
    id: '#Q88993',
    userName: 'Godwill Loki',
    description: 'Failed Login Attempts Report',
    date: '29, Nov 2025',
    time: '11:40AM',
    status: 'URGENT',
  },
  {
    id: '#Q88992',
    userName: 'Andrew James',
    description: 'Access Key Reset',
    date: '29, Nov 2025',
    time: '10:50AM',
    status: 'URGENT',
  },
  {
    id: '#Q88991',
    userName: 'Peter Obi',
    description: 'Access Key Reset',
    date: '28, Nov 2025',
    time: '2:00PM',
    status: 'URGENT',
  },
];

const ReportPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [reports, setReports] = useState<Report[]>(mockReports);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const filteredReports = reports.filter(
    (report) =>
      report.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleStatusChange = (
    reportId: string,
    newStatus: 'PENDING' | 'RESOLVED' | 'URGENT'
  ) => {
    setReports((prevReports) =>
      prevReports.map((report) =>
        report.id === reportId ? { ...report, status: newStatus } : report
      )
    );
    setOpenMenuId(null);
  };

  const handleRowClick = (reportId: string) => {
    navigate(`/dashboard/report/${reportId}`);
  };

  return (
    <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
      <h1 className="text-3xl font-bold mb-8">Report</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard
          icon={<Users size={24} className="text-blue-400" />}
          value="30,000"
          label="Total Users"
          color="bg-blue-500/10"
        />
        <StatCard
          icon={<Clock size={24} className="text-green-400" />}
          value="4,500"
          label="Total Report"
          color="bg-green-500/10"
        />
        <StatCard
          icon={<FolderOpen size={24} className="text-yellow-400" />}
          value="13,500"
          label="This week Report"
          color="bg-yellow-500/10"
        />
      </div>

      {/* Reports Table */}
      <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg">
        <div className="p-6 border-b border-[#1e3a5f]">
          <h2 className="text-xl font-bold mb-1">Report Overview</h2>
          <p className="text-gray-400 text-sm">
            View reports across security events, users, and devices.
          </p>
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
                placeholder="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#051225] border border-[#1e3a5f] rounded-lg pl-9 pr-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        {filteredReports.length > 0 ? (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#1e3a5f]">
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                      REPORT ID
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                      USER NAME
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-400">
                      DESCRIPTION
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
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-400"></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.map((report) => (
                    <tr
                      key={report.id}
                      onClick={() => handleRowClick(report.id)}
                      className="border-b border-[#1e3a5f] hover:bg-[#051225] transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-4 text-sm text-gray-300">
                        {report.id}
                      </td>
                      <td className="px-6 py-4 text-sm text-white">
                        {report.userName}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">
                        {report.description}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">
                        {report.date}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-300">
                        {report.time}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <StatusBadge status={report.status} />
                      </td>
                      <td className="px-6 py-4 text-sm relative">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuId(
                              openMenuId === report.id ? null : report.id
                            );
                          }}
                          className="text-gray-400 hover:text-white"
                        >
                          <MoreVertical size={16} />
                        </button>

                        {/* Dropdown Menu */}
                        {openMenuId === report.id && (
                          <>
                            {/* Backdrop to close menu when clicking outside */}
                            <div
                              className="fixed inset-0 z-10"
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenMenuId(null);
                              }}
                            />
                            <div className="absolute right-0 top-full mt-1 bg-[#0a1628] border border-[#1e3a5f] rounded-lg shadow-lg py-1 z-20 min-w-[150px]">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleStatusChange(report.id, 'RESOLVED');
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-white hover:bg-[#051225] transition-colors"
                              >
                                Mark as Resolved
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleStatusChange(report.id, 'PENDING');
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-white hover:bg-[#051225] transition-colors"
                              >
                                Mark as Pending
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleStatusChange(report.id, 'URGENT');
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-white hover:bg-[#051225] transition-colors"
                              >
                                Mark as Urgent
                              </button>
                              <hr className="border-[#1e3a5f] my-1" />
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRowClick(report.id);
                                }}
                                className="w-full px-4 py-2 text-left text-sm text-white hover:bg-[#051225] transition-colors"
                              >
                                View Details
                              </button>
                            </div>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="p-4 flex items-center justify-center gap-2">
              <button className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                Prev
              </button>
              <button className="px-4 py-2 text-sm bg-cyan-500 text-white rounded-lg">
                01
              </button>
              <button className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                02
              </button>
              <button className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                03
              </button>
              <button className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                04
              </button>
              <button className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                05
              </button>
              <span className="px-2 text-gray-400">...</span>
              <button className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                24
              </button>
              <button className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors">
                Next
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="w-24 h-24 bg-cyan-500/10 border border-cyan-500/30 rounded-full flex items-center justify-center mb-6">
              <FolderOpen size={40} className="text-cyan-500" />
            </div>
            <p className="text-xl text-white font-semibold">
              You currently have no report data
            </p>
          </div>
        )}
      </div>
    </main>
  );
};

export default ReportPage;
