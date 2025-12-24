import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';

interface ReportDetails {
  reportId: string;
  name: string;
  user?: string;
  reportTitle: string;
  description: string;
  descriptionDetail: string;
  date: string;
  time: string;
  status: 'PENDING' | 'RESOLVED' | 'URGENT';
}

const mockReportDetails: Record<string, ReportDetails> = {
  '#Q87654': {
    reportId: '#Q87654',
    name: 'Bamise Ayodele',
    reportTitle: 'Failed Login Attempts Report',
    description: 'I am unable to access my account.',
    descriptionDetail: 'The system keeps rejecting my login attempts.',
    date: '06, Dec 2025',
    time: 'Today, 12:00PM',
    status: 'PENDING',
  },
  '#Q87984': {
    reportId: '#Q87984',
    name: 'Adeboye Emma',
    user: 'Admin',
    reportTitle: 'Unable to Log in to My Account',
    description: 'I am unable to access my account.',
    descriptionDetail: 'The system keeps rejecting my login attempts.',
    date: '06, Dec 2025',
    time: 'Today, 12:00PM',
    status: 'PENDING',
  },
  '#Q89344': {
    reportId: '#Q89344',
    name: 'Akinlade Tumise',
    reportTitle: 'Access Key Reset',
    description: 'Need to reset my access key.',
    descriptionDetail: 'Lost access to my original key.',
    date: '06, Dec 2025',
    time: 'Today, 12:00PM',
    status: 'PENDING',
  },
};

const ReportDetailsPage: React.FC = () => {
  const { reportId } = useParams<{ reportId: string }>();
  const navigate = useNavigate();

  const report = reportId ? mockReportDetails[reportId] : null;

  if (!report) {
    return (
      <main className="flex-1 p-8 overflow-auto">
        <div className="text-center text-gray-400">Report not found</div>
      </main>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'RESOLVED':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'URGENT':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      default:
        return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  return (
    <main className="flex-1 p-8 overflow-auto bg-[#030b1a]">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <button
          onClick={() => navigate('/dashboard/report')}
          className="hover:text-white"
        >
          Threat
        </button>
        <span>{'>'}</span>
        <span className="text-white">Threat Details</span>
      </div>

      {/* Report Details Card */}
      <div className="bg-[#0a1628] border border-[#1e3a5f] rounded-lg p-8 max-w-3xl">
        <h2 className="text-2xl font-bold text-white mb-8">Report Details</h2>

        <div className="space-y-4">
          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Report ID</span>
            <span className="text-white font-medium">{report.reportId}</span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Name</span>
            <span className="text-white font-medium">{report.name}</span>
          </div>

          {report.user && (
            <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
              <span className="text-gray-400">User</span>
              <span className="text-white font-medium">{report.user}</span>
            </div>
          )}

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Report Title</span>
            <span className="text-white font-medium">{report.reportTitle}</span>
          </div>

          <div className="flex items-start justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Description</span>
            <div className="text-right max-w-md">
              <p className="text-white font-medium mb-2">
                {report.description}
              </p>
              <p className="text-white font-medium">
                {report.descriptionDetail}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Date</span>
            <span className="text-white font-medium">{report.date}</span>
          </div>

          <div className="flex items-center justify-between py-3 border-b border-[#1e3a5f]">
            <span className="text-gray-400">Time</span>
            <span className="text-white font-medium">{report.time}</span>
          </div>

          <div className="flex items-center justify-between py-3">
            <span className="text-gray-400">Status</span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(report.status)}`}
            >
              {report.status}
            </span>
          </div>
        </div>
      </div>
    </main>
  );
};

export default ReportDetailsPage;
