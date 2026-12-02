import React, { useState, useEffect } from 'react';
import API from '../../services/api.js';
import Loader from '../../components/Loader.jsx';
import QRScannerPage from '../QRScannerPage.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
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
  Calendar,
  DollarSign,
  Ticket,
  Percent,
  PlusCircle,
  Users,
  Eye,
  Edit2,
  Trash2,
  AlertTriangle,
  FolderOpen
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

const OrganizerDashboard = ({ activeTab, setActiveTab }) => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);

  const [editingEvent, setEditingEvent] = useState(null);
  const [viewingAttendeesEvent, setViewingAttendeesEvent] = useState(null);
  const [attendeesList, setAttendeesList] = useState([]);
  const [attendeesLoading, setAttendeesLoading] = useState(false);

  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    category: 'Technology',
    bannerImage: '',
    venue: '',
    date: '',
    time: '',
    ticketPrice: '0',
    totalSeats: '50',
    status: 'published'
  });

  useEffect(() => {
    fetchDashboardData();
  }, [activeTab]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'overview') {
        const statsRes = await API.get('/analytics');
        if (statsRes.data.success) {
          setStats(statsRes.data.analytics);
        }
      }

      if (activeTab === 'events' || activeTab === 'overview') {
        const eventsRes = await API.get('/events?status=all');
        const organizerEvents = eventsRes.data.events.filter(e => e.organizerId?._id === user._id);
        setEvents(organizerEvents);
      }
    } catch (error) {
      console.error('Fetch dashboard data error:', error);
      addToast('Failed to load dashboard metrics', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.post('/events', eventForm);
      if (res.data.success) {
        addToast('Event created successfully!', 'success');
        setEventForm({
          title: '',
          description: '',
          category: 'Technology',
          bannerImage: '',
          venue: '',
          date: '',
          time: '',
          ticketPrice: '0',
          totalSeats: '50',
          status: 'published'
        });
        setActiveTab('events');
      }
    } catch (error) {
      console.error('Create event error:', error);
      addToast(error.response?.data?.message || 'Failed to create event', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.put(`/events/${editingEvent._id}`, editingEvent);
      if (res.data.success) {
        addToast('Event updated successfully!', 'success');
        setEditingEvent(null);
        fetchDashboardData();
      }
    } catch (error) {
      console.error('Update event error:', error);
      addToast(error.response?.data?.message || 'Failed to update event', 'error');
    } finally {
      setLoading(false);
    }
  };

  const toggleEventStatus = async (eventToToggle) => {
    const nextStatus = eventToToggle.status === 'published' ? 'draft' : 'published';
    try {
      const res = await API.put(`/events/${eventToToggle._id}`, { status: nextStatus });
      if (res.data.success) {
        addToast(`Event status updated to ${nextStatus}`, 'success');
        fetchDashboardData();
      }
    } catch (error) {
      addToast('Failed to update event status', 'error');
    }
  };

  const cancelEvent = async (eventToCancel) => {
    if (!window.confirm('Are you sure you want to CANCEL this event? Attendees will retain tickets but status changes to cancelled.')) return;
    try {
      const res = await API.put(`/events/${eventToCancel._id}`, { status: 'cancelled' });
      if (res.data.success) {
        addToast('Event successfully cancelled', 'success');
        fetchDashboardData();
      }
    } catch (error) {
      addToast('Failed to cancel event', 'error');
    }
  };

  const deleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to DELETE this event permanently? This cannot be undone.')) return;
    try {
      const res = await API.delete(`/events/${eventId}`);
      if (res.data.success) {
        addToast('Event permanently deleted', 'success');
        fetchDashboardData();
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to delete event', 'error');
    }
  };

  const fetchAttendees = async (eventObj) => {
    setViewingAttendeesEvent(eventObj);
    setAttendeesLoading(true);
    setAttendeesList([]);
    try {
      const res = await API.get('/bookings');
      const filtered = res.data.bookings.filter(b => b.eventId?._id === eventObj._id);
      setAttendeesList(filtered);
    } catch (error) {
      addToast('Failed to load attendees', 'error');
    } finally {
      setAttendeesLoading(false);
    }
  };

  const triggerManualCheckIn = async (bookingId) => {
    try {
      const res = await API.post(`/bookings/${bookingId}/checkin`);
      if (res.data.success) {
        addToast('Attendee checked in successfully!', 'success');
        if (viewingAttendeesEvent) {
          fetchAttendees(viewingAttendeesEvent);
        }
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to check in attendee', 'error');
    }
  };

  const handleImageUpload = (e, isEdit = false) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (isEdit) {
          setEditingEvent({ ...editingEvent, bannerImage: reader.result });
        } else {
          setEventForm({ ...eventForm, bannerImage: reader.result });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const lineChartData = stats ? {
    labels: stats.monthlyRevenue.map(d => d.month),
    datasets: [{
      label: 'Revenue ($)',
      data: stats.monthlyRevenue.map(d => d.revenue),
      borderColor: '#4f46e5',
      backgroundColor: 'rgba(79, 70, 229, 0.1)',
      fill: true,
      tension: 0.4
    }]
  } : null;

  const donutChartData = stats ? {
    labels: stats.categoryBreakdown.map(c => c.name),
    datasets: [{
      data: stats.categoryBreakdown.map(c => c.count),
      backgroundColor: ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#6b7280']
    }]
  } : null;

  return (
    <div className="organizer-dashboard animate-fade-in">
      {activeTab === 'overview' && (
        <div className="tab-panel">
          <h2>Overview Dashboard</h2>
          <p className="text-secondary mt-1">Real-time ticket distributions and revenue analytics for your hosted events.</p>

          {loading ? (
            <Loader />
          ) : stats ? (
            <>
              <div className="stats-cards-grid mt-6">
                <div className="stat-card glass">
                  <DollarSign className="stat-icon text-primary" size={24} />
                  <div>
                    <span>Total Revenue</span>
                    <h3>${stats.summary.totalRevenue.toFixed(2)}</h3>
                  </div>
                </div>

                <div className="stat-card glass">
                  <Calendar className="stat-icon text-accent" size={24} />
                  <div>
                    <span>Hosted Events</span>
                    <h3>{stats.summary.totalEvents}</h3>
                  </div>
                </div>

                <div className="stat-card glass">
                  <Ticket className="stat-icon text-success" size={24} />
                  <div>
                    <span>Tickets Booked</span>
                    <h3>{stats.summary.totalBookings}</h3>
                  </div>
                </div>

                <div className="stat-card glass">
                  <Percent className="stat-icon text-warning" size={24} />
                  <div>
                    <span>Entry Check-In Rate</span>
                    <h3>{stats.summary.checkInRate}%</h3>
                  </div>
                </div>
              </div>

              <div className="charts-grid mt-8">
                <div className="chart-card glass">
                  <h3>Revenue Trends (Last 6 Months)</h3>
                  <div className="chart-container">
                    <Line data={lineChartData} options={{ responsive: true, maintainAspectRatio: false }} />
                  </div>
                </div>

                <div className="chart-card glass">
                  <h3>Events by Category</h3>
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
            <div className="glass text-center py-8 mt-6">No stats available</div>
          )}
        </div>
      )}

      {activeTab === 'events' && (
        <div className="tab-panel">
          <div className="panel-flex-header">
            <h2>Hosted Events Directory</h2>
            <button className="btn btn-primary flex-center gap-2" onClick={() => setActiveTab('create-event')}>
              <PlusCircle size={16} />
              <span>Create Event</span>
            </button>
          </div>

          {loading ? (
            <Loader />
          ) : events.length > 0 ? (
            <div className="events-table-wrapper glass mt-6">
              <table className="events-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Date & Time</th>
                    <th>Ticket Price</th>
                    <th>Available Seats</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((evt) => (
                    <tr key={evt._id}>
                      <td className="font-bold">{evt.title}</td>
                      <td><span className="badge badge-info">{evt.category}</span></td>
                      <td>
                        <div>{new Date(evt.date).toLocaleDateString()}</div>
                        <div className="subtext text-muted">{evt.time}</div>
                      </td>
                      <td>{evt.ticketPrice === 0 ? 'Free' : `$${evt.ticketPrice}`}</td>
                      <td>
                        <strong className="text-primary">{evt.availableSeats}</strong> / {evt.totalSeats}
                      </td>
                      <td>
                        <span className={`badge badge-${evt.status === 'published' ? 'success' : evt.status === 'draft' ? 'warning' : 'danger'}`}>
                          {evt.status}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button className="action-btn text-primary" title="View Attendees" onClick={() => fetchAttendees(evt)}>
                            <Users size={16} />
                          </button>

                          {evt.status !== 'cancelled' && (
                            <>
                              <button className="action-btn text-accent" title="Edit Event" onClick={() => setEditingEvent(evt)}>
                                <Edit2 size={16} />
                              </button>
                              <button
                                className={`action-btn ${evt.status === 'published' ? 'text-warning' : 'text-success'}`}
                                title={evt.status === 'published' ? 'Unpublish (Draft)' : 'Publish'}
                                onClick={() => toggleEventStatus(evt)}
                              >
                                <Eye size={16} />
                              </button>
                              <button className="action-btn text-warning" title="Cancel Event" onClick={() => cancelEvent(evt)}>
                                <AlertTriangle size={16} />
                              </button>
                            </>
                          )}

                          <button className="action-btn text-danger" title="Delete Event" onClick={() => deleteEvent(evt._id)}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="no-events glass mt-6 text-center py-12">
              <FolderOpen size={48} className="text-muted" />
              <h3>No Events Created Yet</h3>
              <p className="text-secondary mt-2">Get started by creating your first event using the Create Event form.</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'create-event' && (
        <div className="tab-panel">
          <h2>Create New Event</h2>
          <p className="text-secondary mt-1">Publish an event, set ticket rates, capacity, dates, and host addresses.</p>

          <form onSubmit={handleCreateEvent} className="event-creation-form glass mt-6">
            <div className="form-grid-3">
              <div className="form-group col-span-2">
                <label className="form-label">Event Name / Title</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Symphony Concert in the Park"
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-input"
                  value={eventForm.category}
                  onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                >
                  <option value="Music">Music</option>
                  <option value="Technology">Technology</option>
                  <option value="Business">Business</option>
                  <option value="Arts">Arts</option>
                  <option value="Sports">Sports</option>
                  <option value="Food">Food</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="form-group col-span-3">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  style={{ minHeight: '120px', resize: 'vertical' }}
                  placeholder="Provide detailed description of what attendees can expect, rules, schedule..."
                  value={eventForm.description}
                  onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                  required
                ></textarea>
              </div>

              <div className="form-group">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={eventForm.date}
                  onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Time</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. 7:00 PM - 10:00 PM"
                  value={eventForm.time}
                  onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Ticket Cost ($)</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="0 for Free"
                  min="0"
                  value={eventForm.ticketPrice}
                  onChange={(e) => setEventForm({ ...eventForm, ticketPrice: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Total Seats / Capacity</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="100"
                  min="1"
                  value={eventForm.totalSeats}
                  onChange={(e) => setEventForm({ ...eventForm, totalSeats: e.target.value })}
                  required
                />
              </div>

              <div className="form-group col-span-2">
                <label className="form-label">Venue / Physical Location</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Madison Square Garden, NY"
                  value={eventForm.venue}
                  onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                  required
                />
              </div>

              <div className="form-group col-span-3">
                <label className="form-label">Event Banner Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, false)}
                  className="form-input"
                />
                {eventForm.bannerImage && (
                  <div className="banner-preview-box mt-3">
                    <img src={eventForm.bannerImage} alt="Banner Preview" />
                  </div>
                )}
              </div>
            </div>

            <button type="submit" className="btn btn-primary mt-6 px-12">
              Publish Event
            </button>
          </form>
        </div>
      )}

      {activeTab === 'scanner' && (
        <div className="tab-panel">
          <QRScannerPage />
        </div>
      )}

      {editingEvent && (
        <div className="modal-overlay flex-center">
          <div className="modal-content glass animate-fade-in" style={{ maxWidth: '650px' }}>
            <button className="modal-close" onClick={() => setEditingEvent(null)}>&times;</button>
            <div className="modal-header">
              <PlusCircle className="header-icon" size={24} />
              <h2>Edit Event Details</h2>
            </div>

            <form onSubmit={handleEditSubmit} className="mt-4">
              <div className="form-grid-3">
                <div className="form-group col-span-2">
                  <label className="form-label">Event Title</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingEvent.title}
                    onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-input"
                    value={editingEvent.category}
                    onChange={(e) => setEditingEvent({ ...editingEvent, category: e.target.value })}
                  >
                    <option value="Music">Music</option>
                    <option value="Technology">Technology</option>
                    <option value="Business">Business</option>
                    <option value="Arts">Arts</option>
                    <option value="Sports">Sports</option>
                    <option value="Food">Food</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group col-span-3">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-input"
                    style={{ minHeight: '100px', resize: 'vertical' }}
                    value={editingEvent.description}
                    onChange={(e) => setEditingEvent({ ...editingEvent, description: e.target.value })}
                    required
                  ></textarea>
                </div>

                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={editingEvent.date ? new Date(editingEvent.date).toISOString().split('T')[0] : ''}
                    onChange={(e) => setEditingEvent({ ...editingEvent, date: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Time</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingEvent.time}
                    onChange={(e) => setEditingEvent({ ...editingEvent, time: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Ticket Cost ($)</label>
                  <input
                    type="number"
                    className="form-input"
                    min="0"
                    value={editingEvent.ticketPrice}
                    onChange={(e) => setEditingEvent({ ...editingEvent, ticketPrice: Number(e.target.value) })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Total Seats / Capacity</label>
                  <input
                    type="number"
                    className="form-input"
                    min="1"
                    value={editingEvent.totalSeats}
                    onChange={(e) => setEditingEvent({ ...editingEvent, totalSeats: Number(e.target.value) })}
                    required
                  />
                </div>

                <div className="form-group col-span-2">
                  <label className="form-label">Venue / Physical Location</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingEvent.venue}
                    onChange={(e) => setEditingEvent({ ...editingEvent, venue: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group col-span-3">
                  <label className="form-label">Banner Image File</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, true)}
                    className="form-input"
                  />
                  {editingEvent.bannerImage && (
                    <div className="banner-preview-box mt-3">
                      <img src={editingEvent.bannerImage} alt="Banner Preview" />
                    </div>
                  )}
                </div>
              </div>

              <button type="submit" className="btn btn-primary w-full mt-6">
                Save Event Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {viewingAttendeesEvent && (
        <div className="modal-overlay flex-center">
          <div className="modal-content glass animate-fade-in" style={{ maxWidth: '750px', width: '90%' }}>
            <button className="modal-close" onClick={() => setViewingAttendeesEvent(null)}>&times;</button>
            <div className="modal-header">
              <Users className="header-icon" size={24} />
              <h2>Attendees List - {viewingAttendeesEvent.title}</h2>
            </div>

            <div className="modal-body-table-wrapper mt-4">
              {attendeesLoading ? (
                <Loader />
              ) : attendeesList.length > 0 ? (
                <div className="attendees-table-scroll">
                  <table className="attendees-table">
                    <thead>
                      <tr>
                        <th>Attendee Name</th>
                        <th>Email & Phone</th>
                        <th>Booked Seats</th>
                        <th>Payment Status</th>
                        <th>Check-in Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendeesList.map((booking) => (
                        <tr key={booking._id}>
                          <td className="font-bold">{booking.userId?.name || 'Unknown User'}</td>
                          <td>
                            <div>{booking.userId?.email || 'N/A'}</div>
                            <div className="subtext text-muted">{booking.userId?.phone || ''}</div>
                          </td>
                          <td className="text-center font-bold">{booking.ticketCount}</td>
                          <td>
                            <span className={`badge badge-${booking.paymentStatus === 'success' ? 'success' : 'warning'}`}>
                              {booking.paymentStatus}
                            </span>
                          </td>
                          <td>
                            <span className={`badge badge-${booking.checkInStatus ? 'success' : 'danger'}`}>
                              {booking.checkInStatus ? 'Checked In' : 'No Entry'}
                            </span>
                          </td>
                          <td>
                            {booking.paymentStatus === 'success' && !booking.checkInStatus ? (
                              <button
                                className="btn btn-primary"
                                style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                                onClick={() => triggerManualCheckIn(booking._id)}
                              >
                                Manual Entry
                              </button>
                            ) : booking.checkInStatus ? (
                              <span className="text-success font-bold" style={{ fontSize: '0.8rem' }}>✓ Verified</span>
                            ) : (
                              <span className="text-muted" style={{ fontSize: '0.8rem' }}>N/A</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-secondary">No attendees have booked tickets for this event yet.</div>
              )}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .panel-flex-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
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

        .event-creation-form {
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          padding: 2.25rem 2rem;
        }

        .form-grid-3 {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.25rem;
        }

        .col-span-2 { grid-column: span 2; }
        .col-span-3 { grid-column: span 3; }

        @media (max-width: 768px) {
          .form-grid-3 {
            grid-template-columns: 1fr;
          }
          .col-span-2, .col-span-3 { grid-column: span 1; }
        }

        .banner-preview-box {
          height: 140px;
          border-radius: var(--radius-sm);
          overflow: hidden;
          border: 1px solid var(--border-color);
        }

        .banner-preview-box img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          background-color: rgba(9, 13, 22, 0.7);
          backdrop-filter: blur(4px);
          z-index: 2000;
        }

        .modal-content {
          position: relative;
          width: 90%;
          border-radius: var(--radius-lg);
          padding: 2rem;
          border: 1px solid var(--glass-border);
          color: var(--text-primary);
          max-height: 90vh;
          overflow-y: auto;
        }

        .modal-close {
          position: absolute;
          top: 15px;
          right: 15px;
          font-size: 1.5rem;
          color: var(--text-muted);
        }

        .modal-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .header-icon {
          color: var(--primary);
        }

        .attendees-table-scroll {
          max-height: 380px;
          overflow-y: auto;
        }

        .attendees-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        .attendees-table th, .attendees-table td {
          padding: 0.85rem 1rem;
          border-bottom: 1px solid var(--border-color);
          font-size: 0.85rem;
        }

        .attendees-table th {
          background-color: var(--bg-tertiary);
          color: var(--text-secondary);
          font-weight: 700;
          text-transform: uppercase;
        }

        .no-events {
          padding: 4rem 2rem;
          border-radius: var(--radius-lg);
          border: 1px dashed var(--border-color);
        }

        .no-events h3 {
          font-size: 1.3rem;
          margin-top: 1rem;
        }

        .mt-8 { margin-top: 2rem; }
        .mt-12 { margin-top: 3rem; }
        .py-8 { padding-top: 2rem; padding-bottom: 2rem; }
        .py-12 { padding-top: 3rem; padding-bottom: 3rem; }
      `}</style>
    </div>
  );
};

export default OrganizerDashboard;
