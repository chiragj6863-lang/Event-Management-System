import React, { useState, useEffect } from 'react';
import API from '../../services/api.js';
import Loader from '../../components/Loader.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import {
  Users,
  DollarSign,
  Ticket,
  Calendar,
  Trash2,
  ShieldCheck,
  Ban,
  Clock
} from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const AdminDashboard = ({ activeTab }) => {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  const [userList, setUserList] = useState([]);
  const [eventList, setEventList] = useState([]);
  const [bookingList, setBookingList] = useState([]);

  useEffect(() => {
    fetchAdminData();
  }, [activeTab]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'overview') {
        const statsRes = await API.get('/analytics');
        if (statsRes.data.success) {
          setStats(statsRes.data.analytics);
        }
      }

      if (activeTab === 'users') {
        const res = await API.get('/auth/users');
        if (res.data.success) {
          setUserList(res.data.users);
        }
      }

      if (activeTab === 'events') {
        const res = await API.get('/events?status=all');
        if (res.data.success) {
          setEventList(res.data.events);
        }
      }

      if (activeTab === 'bookings') {
        const res = await API.get('/bookings');
        if (res.data.success) {
          setBookingList(res.data.bookings);
        }
      }
    } catch (error) {
      console.error('Fetch admin metrics error:', error);
      addToast('Failed to fetch dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, currentRole) => {
    const nextRole = currentRole === 'attendee' ? 'organizer' : currentRole === 'organizer' ? 'admin' : 'attendee';
    if (!window.confirm(`Are you sure you want to change user role to '${nextRole}'?`)) return;

    try {
      const res = await API.put(`/auth/users/${userId}`, { role: nextRole });
      if (res.data.success) {
        addToast('User role updated successfully!', 'success');
        fetchAdminData();
      }
    } catch (error) {
      addToast('Failed to update user role', 'error');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to DELETE this user permanently? All their details will be removed.')) return;

    try {
      const res = await API.delete(`/auth/users/${userId}`);
      if (res.data.success) {
        addToast('User deleted successfully!', 'success');
        fetchAdminData();
      }
    } catch (error) {
      addToast('Failed to delete user', 'error');
    }
  };

  const toggleEventStatus = async (eventId, currentStatus) => {
    const nextStatus = currentStatus === 'published' ? 'draft' : 'published';
    try {
      const res = await API.put(`/events/${eventId}`, { status: nextStatus });
      if (res.data.success) {
        addToast(`Event status updated to ${nextStatus}`, 'success');
        fetchAdminData();
      }
    } catch (error) {
      addToast('Failed to update event status', 'error');
    }
  };

  const cancelEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to CANCEL this event?')) return;
    try {
      const res = await API.put(`/events/${eventId}`, { status: 'cancelled' });
      if (res.data.success) {
        addToast('Event cancelled successfully!', 'success');
        fetchAdminData();
      }
    } catch (error) {
      addToast('Failed to cancel event', 'error');
    }
  };

  const deleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to DELETE this event permanently?')) return;
    try {
      const res = await API.delete(`/events/${eventId}`);
      if (res.data.success) {
        addToast('Event deleted permanently', 'success');
        fetchAdminData();
      }
    } catch (error) {
      addToast('Failed to delete event', 'error');
    }
  };

  const lineChartData = stats ? {
    labels: stats.monthlyRevenue.map(d => d.month),
    datasets: [{
      label: 'Monthly Revenue ($)',
      data: stats.monthlyRevenue.map(d => d.revenue),
      borderColor: '#6366f1',
      backgroundColor: 'rgba(99, 102, 241, 0.1)',
      fill: true,
      tension: 0.4
    }]
  } : null;

  const donutChartData = stats ? {
    labels: stats.categoryBreakdown.map(c => c.name),
    datasets: [{
      data: stats.categoryBreakdown.map(c => c.count),
      backgroundColor: ['#6366f1', '#22d3ee', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#f472b6', '#9ca3af']
    }]
  } : null;

  return (
    <div className="admin-dashboard animate-fade-in">
      {activeTab === 'overview' && (
        <div className="tab-panel">
          <h2>Platform Overview</h2>
          <p className="text-secondary mt-1">Global audit statistics and financial analytics across the platform.</p>

          {loading ? (
            <Loader />
          ) : stats ? (
            <>
              <div className="stats-cards-grid mt-6">
                <div className="stat-card glass">
                  <DollarSign className="stat-icon text-primary" size={24} />
                  <div>
                    <span>Total Sales</span>
                    <h3>${stats.summary.totalRevenue.toFixed(2)}</h3>
                  </div>
                </div>

                <div className="stat-card glass">
                  <Users className="stat-icon text-accent" size={24} />
                  <div>
                    <span>Total Members</span>
                    <h3>{stats.summary.totalUsers}</h3>
                  </div>
                </div>

                <div className="stat-card glass">
                  <Calendar className="stat-icon text-success" size={24} />
                  <div>
                    <span>Events Live</span>
                    <h3>{stats.summary.totalEvents}</h3>
                  </div>
                </div>

                <div className="stat-card glass">
                  <Ticket className="stat-icon text-warning" size={24} />
                  <div>
                    <span>Tickets Sold</span>
                    <h3>{stats.summary.totalBookings}</h3>
                  </div>
                </div>
              </div>

              <div className="charts-grid mt-8">
                <div className="chart-card glass">
                  <h3>Revenue Performance (Last 6 Months)</h3>
                  <div className="chart-container">
                    <Line data={lineChartData} options={{ responsive: true, maintainAspectRatio: false }} />
                  </div>
                </div>

                <div className="chart-card glass">
                  <h3>Events Category Volume</h3>
                  <div className="chart-container flex-center">
                    <div style={{ width: '220px', height: '220px' }}>
                      {stats.categoryBreakdown.length > 0 ? (
                        <Doughnut data={donutChartData} options={{ responsive: true, maintainAspectRatio: false }} />
                      ) : (
                        <p className="text-muted text-center mt-12">No event categories recorded</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="glass text-center py-8 mt-6">No Platform metrics loaded</div>
          )}
        </div>
      )}

      {activeTab === 'users' && (
        <div className="tab-panel">
          <h2>Manage Platform Users</h2>
          <p className="text-secondary mt-1">Review accounts, adjust user role scopes, or delete credentials.</p>

          {loading ? (
            <Loader />
          ) : userList.length > 0 ? (
            <div className="events-table-wrapper glass mt-6">
              <table className="events-table">
                <thead>
                  <tr>
                    <th>User Profile</th>
                    <th>Email Address</th>
                    <th>Phone Number</th>
                    <th>Account Role</th>
                    <th>Registration Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {userList.map((usr) => (
                    <tr key={usr._id}>
                      <td className="font-bold">
                        <div className="user-profile-td flex-center" style={{ justifyContent: 'flex-start', gap: '10px' }}>
                          {usr.profileImage ? (
                            <img src={usr.profileImage} alt={usr.name} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                          ) : (
                            <div className="avatar-edit-placeholder" style={{ width: '32px', height: '32px', fontSize: '0.8rem' }}>{usr.name[0]?.toUpperCase()}</div>
                          )}
                          <span>{usr.name}</span>
                        </div>
                      </td>
                      <td>{usr.email}</td>
                      <td>{usr.phone}</td>
                      <td>
                        <span className={`role-badge role-${usr.role}`}>{usr.role}</span>
                      </td>
                      <td>{new Date(usr.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="btn btn-secondary"
                            style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                            onClick={() => handleRoleChange(usr._id, usr.role)}
                          >
                            Cycle Role
                          </button>
                          <button className="action-btn text-danger" title="Delete Account" onClick={() => handleDeleteUser(usr._id)}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="glass mt-6 text-center py-8 text-secondary">No members registered yet.</div>
          )}
        </div>
      )}

      {activeTab === 'events' && (
        <div className="tab-panel">
          <h2>Manage Platform Events</h2>
          <p className="text-secondary mt-1">Control system-wide draft events, toggle publishes, cancel shows, or delete schedules.</p>

          {loading ? (
            <Loader />
          ) : eventList.length > 0 ? (
            <div className="events-table-wrapper glass mt-6">
              <table className="events-table">
                <thead>
                  <tr>
                    <th>Event Details</th>
                    <th>Category</th>
                    <th>Host Organizer</th>
                    <th>Price</th>
                    <th>Seats Available</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {eventList.map((evt) => (
                    <tr key={evt._id}>
                      <td className="font-bold">{evt.title}</td>
                      <td><span className="badge badge-info">{evt.category}</span></td>
                      <td>
                        <div>{evt.organizerId?.name || 'Unknown'}</div>
                        <div className="subtext text-muted">{evt.organizerId?.email || ''}</div>
                      </td>
                      <td>{evt.ticketPrice === 0 ? 'Free' : `$${evt.ticketPrice}`}</td>
                      <td>{evt.availableSeats} / {evt.totalSeats}</td>
                      <td>
                        <span className={`badge badge-${evt.status === 'published' ? 'success' : evt.status === 'draft' ? 'warning' : 'danger'}`}>
                          {evt.status}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          {evt.status !== 'cancelled' && (
                            <>
                              <button
                                className="btn btn-secondary"
                                style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                                onClick={() => toggleEventStatus(evt._id, evt.status)}
                              >
                                {evt.status === 'published' ? 'Unpublish' : 'Publish'}
                              </button>
                              <button
                                className="action-btn text-warning"
                                title="Cancel Event"
                                onClick={() => cancelEvent(evt._id)}
                              >
                                <Ban size={15} />
                              </button>
                            </>
                          )}
                          <button className="action-btn text-danger" title="Delete Event" onClick={() => deleteEvent(evt._id)}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="glass mt-6 text-center py-8 text-secondary">No events scheduled.</div>
          )}
        </div>
      )}

      {activeTab === 'bookings' && (
        <div className="tab-panel">
          <h2>Global Ticket Transactions</h2>
          <p className="text-secondary mt-1">Review ticket reservations, transaction details, and check-in statuses.</p>

          {loading ? (
            <Loader />
          ) : bookingList.length > 0 ? (
            <div className="events-table-wrapper glass mt-6">
              <table className="events-table">
                <thead>
                  <tr>
                    <th>Booking Code</th>
                    <th>Attendee</th>
                    <th>Event Details</th>
                    <th>Tickets</th>
                    <th>Total Price</th>
                    <th>Payment Status</th>
                    <th>Entry Check-In</th>
                  </tr>
                </thead>
                <tbody>
                  {bookingList.map((booking) => (
                    <tr key={booking._id}>
                      <td className="font-bold text-primary">{booking._id}</td>
                      <td>
                        <div>{booking.userId?.name || 'Unknown'}</div>
                        <div className="subtext text-muted">{booking.userId?.email || ''}</div>
                      </td>
                      <td>{booking.eventId?.title || 'Removed Event'}</td>
                      <td className="text-center font-bold">{booking.ticketCount}</td>
                      <td>${booking.totalAmount.toFixed(2)}</td>
                      <td>
                        <span className={`badge badge-${booking.paymentStatus === 'success' ? 'success' : 'warning'}`}>
                          {booking.paymentStatus}
                        </span>
                      </td>
                      <td>
                        <div className="flex-center" style={{ justifyContent: 'flex-start', gap: '5px' }}>
                          {booking.checkInStatus ? (
                            <>
                              <ShieldCheck size={16} className="text-success" />
                              <span className="text-success font-bold" style={{ fontSize: '0.8rem' }}>Checked In</span>
                            </>
                          ) : (
                            <>
                              <Clock size={16} className="text-muted" />
                              <span className="text-muted" style={{ fontSize: '0.8rem' }}>No Entry</span>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="glass mt-6 text-center py-8 text-secondary">No tickets booked on the platform.</div>
          )}
        </div>
      )}

      <style>{`
        .avatar-edit-placeholder {
          background: linear-gradient(135deg, var(--primary), var(--accent));
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          border-radius: 50%;
        }

        .stats-cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
          gap: 1.25rem;
        }

        .stat-card {
          display: flex;
          align-items: center;
          gap: 1.25rem;
          padding: 1.5rem;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
        }

        .stat-icon {
          background-color: var(--bg-tertiary);
          padding: 0.5rem;
          box-shadow: var(--shadow-sm);
          border-radius: 6px;
        }

        .stat-card span {
          font-size: 0.8rem;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .stat-card h3 {
          font-size: 1.6rem;
          font-weight: 800;
          color: var(--text-primary);
        }

        .charts-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 1.5rem;
        }

        @media (max-width: 900px) {
          .charts-grid {
            grid-template-columns: 1fr;
          }
        }

        .chart-card {
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          padding: 1.5rem;
        }

        .chart-card h3 {
          font-size: 1.1rem;
          font-weight: 700;
          margin-bottom: 1.5rem;
        }

        .chart-container {
          min-height: 250px;
        }

        .events-table-wrapper {
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          overflow-x: auto;
        }

        .events-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .events-table th, .events-table td {
          padding: 1rem 1.25rem;
          border-bottom: 1px solid var(--border-color);
        }

        .events-table th {
          background-color: var(--bg-tertiary);
          color: var(--text-secondary);
          font-weight: 700;
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .events-table tbody tr:last-child td {
          border-bottom: none;
        }

        .table-actions {
          display: flex;
          gap: 0.6rem;
          align-items: center;
        }

        .action-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.35rem;
          border-radius: 4px;
          border: 1px solid transparent;
          background-color: var(--bg-tertiary);
          transition: all 0.2s;
        }

        .action-btn:hover {
          background-color: var(--border-color);
          transform: translateY(-1px);
        }

        .role-badge {
          display: inline-block;
          font-size: 0.65rem;
          text-transform: uppercase;
          font-weight: 800;
          padding: 0.15rem 0.4rem;
          border-radius: 4px;
        }

        .role-admin { background-color: rgba(239, 68, 68, 0.15); color: var(--danger); }
        .role-organizer { background-color: rgba(245, 158, 11, 0.15); color: var(--warning); }
        .role-attendee { background-color: rgba(16, 185, 129, 0.15); color: var(--success); }

        .mt-8 { margin-top: 2rem; }
        .mt-12 { margin-top: 3rem; }
        .py-8 { padding-top: 2rem; padding-bottom: 2rem; }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
