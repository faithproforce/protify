import {
  createBrowserRouter,
  RouterProvider,
  Outlet,
  Navigate,
} from 'react-router-dom';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import AddUsersPage from './pages/AddUsersPage';
import SignInPage from './pages/SignInPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import UsersPage from './pages/UsersPages/UsersPage';
import UserDetailsPage from './pages/UsersPages/UserDetailsPage';
import UserAlertsPage from './pages/UsersPages/UserAlertsPage';
import UserThreatDetailsPage from './pages/UsersPages/ThreatDetailsPage';
import ThreatsPage from './pages/ThreatPages/ThreatsPage';
import ThreatDetailPage from './pages/ThreatPages/ThreatDetailPage';
import ReportPage from './pages/ReportPages/ReportPage';
import ReportDetailsPage from './pages/ReportPages/ReportDetailsPage';

// Settings Pages
import SettingsSecurityPage from './pages/SettingPages/SettingsSecurityPage';
import SettingsAdminPage from './pages/SettingPages/SettingsAdminPage';
import AdminUserDetailsPage from './pages/SettingPages/AdminUserDetailsPage';

const Layout = () => {
  const isAuthenticated = localStorage.getItem('isAuthenticated');
  const userData = localStorage.getItem('userData');

  // Redirect to signin if not authenticated
  if (!isAuthenticated || !userData) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-[#030b1a] text-white flex">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <Outlet />
      </div>
    </div>
  );
};

const router = createBrowserRouter([
  {
    path: '/',
    element: <SignInPage />,
  },
  {
    path: '/reset-password',
    element: <ResetPasswordPage />,
  },
  {
    path: '/dashboard',
    element: <Layout />,
    children: [
      { index: true, element: <DashboardPage /> },
      {
        path: 'users',
        element: <UsersPage />,
      },
      {
        path: 'users/:accessCode',
        element: <UserDetailsPage />,
      },
      { path: 'add-users', element: <AddUsersPage /> },
      {
        path: 'users/:accessCode/alerts',
        element: <UserAlertsPage />,
      },
      {
        path: 'users/:accessCode/alerts/:alertId',
        element: <UserThreatDetailsPage />,
      },
      { path: 'threats', element: <ThreatsPage /> },
      { path: 'threats/:threatId', element: <ThreatDetailPage /> },
      {
        path: 'report',
        element: <ReportPage />,
      },
      {
        path: 'report/:reportId',
        element: <ReportDetailsPage />,
      },
      {
        path: 'settings/security',
        element: <SettingsSecurityPage />,
      },
      {
        path: 'settings/admin',
        element: <SettingsAdminPage />,
      },
      {
        path: 'settings/admin/:userId',
        element: <AdminUserDetailsPage />,
      },
    ],
  },
]);

const App: React.FC = () => {
  return <RouterProvider router={router} />;
};

export default App;
