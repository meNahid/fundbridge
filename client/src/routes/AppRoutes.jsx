import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import PublicLayout from '../layouts/PublicLayout.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { Loader } from '../components/common/index.js';

import Home from '../pages/public/Home.jsx';
import AmcDirectory from '../pages/public/AmcDirectory.jsx';
import AmcDetail from '../pages/public/AmcDetail.jsx';
import Calculators from '../pages/public/Calculators.jsx';
import Learn from '../pages/public/Learn.jsx';
import About from '../pages/public/About.jsx';
import NotFound from '../pages/public/NotFound.jsx';
import Forbidden from '../pages/public/Forbidden.jsx';

import Login from '../pages/auth/Login.jsx';
import Register from '../pages/auth/Register.jsx';

import FundList from '../pages/funds/FundList.jsx';
import FundDetail from '../pages/funds/FundDetail.jsx';
import FundCompare from '../pages/funds/FundCompare.jsx';
import Watchlist from '../pages/funds/Watchlist.jsx';
import FundManage from '../pages/funds/FundManage.jsx';

import CampaignList from '../pages/crowdfunding/CampaignList.jsx';
import CampaignDetail from '../pages/crowdfunding/CampaignDetail.jsx';

import Dashboard from '../pages/portfolio/Dashboard.jsx';
import Portfolio from '../pages/portfolio/Portfolio.jsx';
import Requests from '../pages/portfolio/Requests.jsx';
import Complaints from '../pages/portfolio/Complaints.jsx';

import Assistant from '../pages/ai/Assistant.jsx';
import Notifications from '../pages/portfolio/Notifications.jsx';
import Profile from '../pages/auth/Profile.jsx';

import MyCampaigns from '../pages/organizer/MyCampaigns.jsx';
import CampaignForm from '../pages/organizer/CampaignForm.jsx';
import CampaignManage from '../pages/organizer/CampaignManage.jsx';

import AdminDashboard from '../pages/admin/AdminDashboard.jsx';
import AdminUsers from '../pages/admin/AdminUsers.jsx';
import AdminCampaignReview from '../pages/admin/AdminCampaignReview.jsx';
import AdminInvestments from '../pages/admin/AdminInvestments.jsx';
import AdminOrganizers from '../pages/admin/AdminOrganizers.jsx';
import AdminComplaints from '../pages/admin/AdminComplaints.jsx';
import AdminAuditLogs from '../pages/admin/AdminAuditLogs.jsx';

function ProtectedRoute({ roles, children }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loader label="Checking your session…" />;
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/forbidden" replace />;
  return children;
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Public pages */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/amc" element={<AmcDirectory />} />
        <Route path="/amc/:id" element={<AmcDetail />} />
        <Route path="/calculators" element={<Calculators />} />
        <Route path="/calculators/:type" element={<Calculators />} />
        <Route path="/funds" element={<FundList />} />
        <Route path="/compare" element={<FundCompare />} />
        <Route path="/funds/compare" element={<FundCompare />} />
        <Route path="/funds/:id" element={<FundDetail />} />
        <Route path="/crowdfunding" element={<CampaignList />} />
        <Route path="/crowdfunding/:id" element={<CampaignDetail />} />
        <Route path="/learn" element={<Learn />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forbidden" element={<Forbidden />} />
      </Route>

      {/* Authenticated workspace */}
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/assistant" element={<Assistant />} />
        <Route path="/complaints" element={<Complaints />} />

        {/* Investor */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute roles={['INVESTOR']}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portfolio"
          element={
            <ProtectedRoute roles={['INVESTOR']}>
              <Portfolio />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portfolio/requests"
          element={
            <ProtectedRoute roles={['INVESTOR']}>
              <Requests />
            </ProtectedRoute>
          }
        />
        <Route
          path="/watchlist"
          element={
            <ProtectedRoute roles={['INVESTOR']}>
              <Watchlist />
            </ProtectedRoute>
          }
        />

        {/* Organizer */}
        <Route
          path="/organizer/campaigns"
          element={
            <ProtectedRoute roles={['ORGANIZER']}>
              <MyCampaigns />
            </ProtectedRoute>
          }
        />
        <Route
          path="/organizer/campaigns/new"
          element={
            <ProtectedRoute roles={['ORGANIZER']}>
              <CampaignForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/organizer/campaigns/:id"
          element={
            <ProtectedRoute roles={['ORGANIZER', 'ADMIN']}>
              <CampaignManage />
            </ProtectedRoute>
          }
        />

        {/* Fund manager and admin fund maintenance */}
        <Route
          path="/manage/funds"
          element={
            <ProtectedRoute roles={['FUND_MANAGER', 'ADMIN']}>
              <FundManage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manage/funds/:id"
          element={
            <ProtectedRoute roles={['FUND_MANAGER', 'ADMIN']}>
              <FundManage />
            </ProtectedRoute>
          }
        />

        {/* Administration */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/campaigns"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminCampaignReview />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/investments"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminInvestments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/organizers"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminOrganizers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/complaints"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminComplaints />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/audit-logs"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminAuditLogs />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
