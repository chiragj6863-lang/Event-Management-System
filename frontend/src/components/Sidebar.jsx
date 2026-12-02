import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import {
  LayoutDashboard,
  Calendar,
  Ticket,
  PlusCircle,
  QrCode,
  User as UserIcon,
  Users,
  LogOut,
  FolderOpen
} from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();

  if (!user) return null;

  const getSidebarItems = () => {
    switch (user.role) {
      case 'admin':
        return [
          { id: 'overview', name: 'Overview', icon: <LayoutDashboard size={20} /> },
          { id: 'users', name: 'Manage Users', icon: <Users size={20} /> },
          { id: 'events', name: 'Manage Events', icon: <Calendar size={20} /> },
          { id: 'bookings', name: 'Booking Reports', icon: <Ticket size={20} /> },
          { id: 'profile', name: 'My Profile', icon: <UserIcon size={20} /> }
        ];
      case 'organizer':
        return [
          { id: 'overview', name: 'Overview', icon: <LayoutDashboard size={20} /> },
          { id: 'events', name: 'My Events', icon: <FolderOpen size={20} /> },
          { id: 'create-event', name: 'Create Event', icon: <PlusCircle size={20} /> },
          { id: 'scanner', name: 'Scan Check-in', icon: <QrCode size={20} /> },
          { id: 'profile', name: 'My Profile', icon: <UserIcon size={20} /> }
        ];
      case 'attendee':
      default:
        return [
          { id: 'tickets', name: 'My Tickets', icon: <Ticket size={20} /> },
          { id: 'profile', name: 'My Profile', icon: <UserIcon size={20} /> }
        ];
    }
  };

  const menuItems = getSidebarItems();

  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <aside className="sidebar glass">
      <div className="sidebar-profile">
        {user.profileImage ? (
          <img src={user.profileImage} alt={user.name} className="sidebar-avatar" />
        ) : (
          <div className="sidebar-avatar-fallback">{getInitials(user.name)}</div>
        )}
        <div className="sidebar-profile-info">
          <h4 className="profile-fullname">{user.name}</h4>
          <span className={`role-badge role-${user.role}`}>{user.role}</span>
        </div>
      </div>

      <nav className="sidebar-menu">
        {menuItems.map((item) => (
          <button
            key={item.id}
            className={`menu-btn ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            {item.icon}
            <span>{item.name}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="menu-btn logout-btn" onClick={logout}>
          <LogOut size={20} />
          <span>Log Out</span>
        </button>
      </div>

      <style>{`
        .sidebar {
          display: flex;
          flex-direction: column;
          border-right: 1px solid var(--border-color);
          padding: 1.5rem 1rem;
          height: calc(100vh - 70px);
          position: sticky;
          top: 70px;
          overflow-y: auto;
        }

        @media (max-width: 1024px) {
          .sidebar {
            height: auto;
            position: relative;
            top: 0;
            border-right: none;
            border-bottom: 1px solid var(--border-color);
            padding: 1rem;
          }
        }

        .sidebar-profile {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 2rem;
          padding: 0.5rem;
          background-color: var(--bg-tertiary);
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
        }

        .sidebar-avatar {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          object-fit: cover;
          border: 2px solid var(--primary);
        }

        .sidebar-avatar-fallback {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--primary), var(--accent));
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1rem;
        }

        .sidebar-profile-info {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .profile-fullname {
          font-size: 0.95rem;
          font-weight: 700;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .role-badge {
          align-self: flex-start;
          display: inline-block;
          font-size: 0.65rem;
          text-transform: uppercase;
          font-weight: 800;
          padding: 0.1rem 0.35rem;
          border-radius: 4px;
          margin-top: 2px;
        }

        .role-admin { background-color: rgba(239, 68, 68, 0.15); color: var(--danger); }
        .role-organizer { background-color: rgba(245, 158, 11, 0.15); color: var(--warning); }
        .role-attendee { background-color: rgba(16, 185, 129, 0.15); color: var(--success); }

        .sidebar-menu {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          flex: 1;
        }

        @media (max-width: 1024px) {
          .sidebar-menu {
            flex-direction: row;
            flex-wrap: wrap;
          }
        }

        .menu-btn {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          width: 100%;
          padding: 0.75rem 1rem;
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          font-weight: 600;
          transition: all 0.2s;
          text-align: left;
        }

        @media (max-width: 1024px) {
          .menu-btn {
            width: auto;
          }
        }

        .menu-btn:hover {
          color: var(--primary);
          background-color: var(--primary-glow);
        }

        .menu-btn.active {
          color: var(--primary);
          background-color: var(--primary-glow);
          border-left: 4px solid var(--primary);
          border-top-left-radius: 0;
          border-bottom-left-radius: 0;
        }

        .sidebar-footer {
          margin-top: auto;
          padding-top: 1.5rem;
          border-top: 1px solid var(--border-color);
        }

        @media (max-width: 1024px) {
          .sidebar-footer {
            margin-top: 0;
            padding-top: 0;
            border-top: none;
            display: flex;
            align-items: center;
          }
        }

        .logout-btn:hover {
          background-color: rgba(239, 68, 68, 0.1);
          color: var(--danger);
        }
      `}</style>
    </aside>
  );
};

export default Sidebar;
