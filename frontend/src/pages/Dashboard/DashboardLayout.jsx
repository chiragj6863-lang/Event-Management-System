import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import Sidebar from '../../components/Sidebar.jsx';
import ProfileSettings from '../../components/ProfileSettings.jsx';
import AttendeeDashboard from './AttendeeDashboard.jsx';
import OrganizerDashboard from './OrganizerDashboard.jsx';
import AdminDashboard from './AdminDashboard.jsx';

const DashboardLayout = () => {
  const { user, loading } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const getDefaultTab = (role) => {
    if (role === 'admin' || role === 'organizer') return 'overview';
    return 'tickets';
  };

  const [activeTab, setActiveTab] = useState(() => {
    return searchParams.get('tab') || 'tickets';
  });

  useEffect(() => {
    if (user) {
      const tabParam = searchParams.get('tab');
      if (tabParam) {
        setActiveTab(tabParam);
      } else {
        const defaultTab = getDefaultTab(user.role);
        setActiveTab(defaultTab);
        setSearchParams({ tab: defaultTab }, { replace: true });
      }
    }
  }, [user, searchParams]);

  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    setSearchParams({ tab: newTab });
  };

  if (loading) {
    return (
      <div className="flex-center" style={{ minHeight: 'calc(100vh - 70px)' }}>
        Loading dashboard session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container text-center py-12 flex-center flex-direction-column">
        <h3>Access Denied</h3>
        <p className="text-secondary mt-2">Please log in to access your account dashboard.</p>
        <Link to="/login" className="btn btn-primary mt-4">Login</Link>
      </div>
    );
  }

  return (
    <div className="dashboard-grid container-fluid">
      <Sidebar activeTab={activeTab} setActiveTab={handleTabChange} />

      <main className="dashboard-main-content">
        {activeTab === 'profile' ? (
          <ProfileSettings />
        ) : (
          <>
            {user.role === 'admin' && (
              <AdminDashboard activeTab={activeTab} />
            )}
            {user.role === 'organizer' && (
              <OrganizerDashboard activeTab={activeTab} setActiveTab={handleTabChange} />
            )}
            {user.role === 'attendee' && (
              <AttendeeDashboard activeTab={activeTab} />
            )}
          </>
        )}
      </main>

      <style>{`
        .dashboard-main-content {
          padding: 2rem 2.5rem;
          background-color: var(--bg-primary);
          overflow-y: auto;
          height: calc(100vh - 70px);
        }

        @media (max-width: 1024px) {
          .dashboard-main-content {
            padding: 1.5rem;
            height: auto;
          }
        }

        .container-fluid {
          width: 100%;
        }

        .py-12 { padding-top: 3rem; padding-bottom: 3rem; }
        .flex-direction-column { flex-direction: column; }
        .mt-2 { margin-top: 0.5rem; }
        .mt-4 { margin-top: 1rem; }
      `}</style>
    </div>
  );
};

export default DashboardLayout;
