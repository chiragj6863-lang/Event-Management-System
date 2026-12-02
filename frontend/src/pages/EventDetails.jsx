import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import API from '../services/api.js';
import Loader from '../components/Loader.jsx';
import PaymentModal from '../components/PaymentModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { Calendar, MapPin, Users, User, ArrowLeft, ShieldAlert } from 'lucide-react';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  const [ticketCount, setTicketCount] = useState(1);
  const [pendingBooking, setPendingBooking] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const fetchEventDetails = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/events/${id}`);
      if (res.data.success) {
        setEvent(res.data.event);
      }
    } catch (error) {
      console.error('Fetch event details error:', error);
      addToast(error.response?.data?.message || 'Failed to load event details', 'error');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const handleBooking = async () => {
    if (!user) {
      addToast('Please login to book tickets', 'info');
      navigate('/login');
      return;
    }

    if (user.role !== 'attendee') {
      addToast('Only attendees can book event tickets', 'warning');
      return;
    }

    try {
      const res = await API.post('/bookings', {
        eventId: event._id,
        ticketCount: Number(ticketCount)
      });

      if (res.data.success) {
        setPendingBooking(res.data.booking);
        setShowPaymentModal(true);
      }
    } catch (error) {
      console.error('Booking creation error:', error);
      addToast(error.response?.data?.message || 'Booking failed. Seats might have filled.', 'error');
    }
  };

  const handlePaymentSuccess = () => {
    setShowPaymentModal(false);
    fetchEventDetails();
    navigate('/dashboard?tab=tickets');
  };

  if (loading) {
    return <Loader fullScreen />;
  }

  if (!event) {
    return (
      <div className="container flex-center flex-direction-column py-12">
        <ShieldAlert size={48} className="text-muted" />
        <h2 className="mt-4">Event Not Found</h2>
        <Link to="/" className="btn btn-primary mt-4">Back to Events</Link>
      </div>
    );
  }

  const defaultImage = 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=1200';
  const formattedDate = new Date(event.date).toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="event-details-page animate-fade-in">
      <div className="container">
        <Link to="/" className="back-link">
          <ArrowLeft size={16} />
          <span>Back to Browse</span>
        </Link>

        <div className="details-grid">
          <div className="details-main">
            <div className="details-banner-wrapper">
              <img
                src={event.bannerImage || defaultImage}
                alt={event.title}
                className="details-banner"
                onError={(e) => {
                  e.target.src = defaultImage;
                }}
              />
              <div className="category-badge-large">{event.category}</div>
            </div>

            <h1 className="details-title">{event.title}</h1>

            <div className="details-section">
              <h3>About This Event</h3>
              <p className="details-description">{event.description}</p>
            </div>

            <div className="details-section">
              <h3>Host Information</h3>
              <div className="host-card glass">
                <div className="host-avatar">
                  {event.organizerId?.profileImage ? (
                    <img src={event.organizerId.profileImage} alt={event.organizerId.name} />
                  ) : (
                    <User size={24} />
                  )}
                </div>
                <div className="host-info">
                  <h4>{event.organizerId?.name || 'Event Organizer'}</h4>
                  <p>Contact: {event.organizerId?.email || 'N/A'}</p>
                  {event.organizerId?.phone && <p>Phone: {event.organizerId.phone}</p>}
                </div>
              </div>
            </div>
          </div>

          <aside className="booking-sidebar">
            <div className="booking-box glass">
              <div className="booking-price-header">
                <span className="price-label">Price per ticket</span>
                <span className="price-tag">
                  {event.ticketPrice === 0 ? 'Free' : `$${event.ticketPrice.toFixed(2)}`}
                </span>
              </div>

              <div className="booking-divider"></div>

              <div className="booking-meta-row">
                <Calendar size={18} className="meta-icon" />
                <div>
                  <strong>Date & Time</strong>
                  <p>{formattedDate}</p>
                  <p className="subtext">{event.time}</p>
                </div>
              </div>

              <div className="booking-meta-row">
                <MapPin size={18} className="meta-icon" />
                <div>
                  <strong>Location</strong>
                  <p>{event.venue}</p>
                </div>
              </div>

              <div className="booking-meta-row">
                <Users size={18} className="meta-icon" />
                <div>
                  <strong>Availability</strong>
                  {event.availableSeats === 0 ? (
                    <p className="status-sold-out text-danger font-bold">Sold Out</p>
                  ) : (
                    <p>
                      {event.availableSeats} of {event.totalSeats} seats remaining
                    </p>
                  )}
                </div>
              </div>

              {event.status === 'cancelled' ? (
                <div className="cancelled-banner mt-4">
                  <ShieldAlert size={20} />
                  <span>This event has been cancelled by the host.</span>
                </div>
              ) : event.availableSeats > 0 ? (
                <>
                  <div className="booking-divider"></div>

                  <div className="form-group">
                    <label className="form-label">Select Quantity</label>
                    <select
                      className="form-input"
                      value={ticketCount}
                      onChange={(e) => setTicketCount(Number(e.target.value))}
                    >
                      {Array.from({ length: Math.min(10, event.availableSeats) }).map((_, i) => (
                        <option key={i + 1} value={i + 1}>
                          {i + 1} Ticket{i > 0 ? 's' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="booking-total-row">
                    <span>Total Cost:</span>
                    <strong>${(event.ticketPrice * ticketCount).toFixed(2)}</strong>
                  </div>

                  <button className="btn btn-primary w-full mt-4" onClick={handleBooking}>
                    Reserve Tickets
                  </button>
                </>
              ) : (
                <button className="btn btn-secondary w-full mt-4" disabled>
                  Sold Out
                </button>
              )}
            </div>
          </aside>
        </div>
      </div>

      {showPaymentModal && pendingBooking && (
        <PaymentModal
          booking={pendingBooking}
          onPaymentSuccess={handlePaymentSuccess}
          onClose={() => setShowPaymentModal(false)}
        />
      )}

      <style>{`
        .event-details-page {
          padding: 2.5rem 0 5rem 0;
        }

        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-secondary);
          font-weight: 600;
          font-size: 0.95rem;
          margin-bottom: 2rem;
        }

        .back-link:hover {
          color: var(--primary);
        }

        .details-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 3rem;
          align-items: start;
        }

        @media (max-width: 900px) {
          .details-grid {
            grid-template-columns: 1fr;
            gap: 2rem;
          }
        }

        .details-main {
          display: flex;
          flex-direction: column;
        }

        .details-banner-wrapper {
          position: relative;
          width: 100%;
          height: 380px;
          border-radius: var(--radius-lg);
          overflow: hidden;
          box-shadow: var(--shadow-md);
          margin-bottom: 2rem;
        }

        @media (max-width: 640px) {
          .details-banner-wrapper {
            height: 240px;
          }
        }

        .details-banner {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .category-badge-large {
          position: absolute;
          top: 20px;
          left: 20px;
          background-color: var(--primary);
          color: white;
          padding: 0.4rem 1.25rem;
          border-radius: var(--radius-sm);
          font-size: 0.85rem;
          font-weight: 800;
          text-transform: uppercase;
          box-shadow: var(--shadow-md);
        }

        .details-title {
          font-size: 2.5rem;
          font-weight: 800;
          letter-spacing: -0.04em;
          color: var(--text-primary);
          line-height: 1.15;
          margin-bottom: 2rem;
        }

        @media (max-width: 640px) {
          .details-title {
            font-size: 1.85rem;
          }
        }

        .details-section {
          margin-bottom: 2.5rem;
        }

        .details-section h3 {
          font-size: 1.25rem;
          font-weight: 700;
          border-left: 4px solid var(--primary);
          padding-left: 0.75rem;
          margin-bottom: 1rem;
        }

        .details-description {
          font-size: 1rem;
          color: var(--text-secondary);
          line-height: 1.6;
          white-space: pre-wrap;
        }

        .host-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.25rem;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
        }

        .host-avatar {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background-color: var(--bg-tertiary);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--text-muted);
          overflow: hidden;
          flex-shrink: 0;
        }

        .host-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .host-info h4 {
          font-size: 1.05rem;
          font-weight: 700;
          color: var(--text-primary);
        }

        .host-info p {
          font-size: 0.85rem;
          color: var(--text-secondary);
        }

        .booking-sidebar {
          position: sticky;
          top: 90px;
        }

        .booking-box {
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
          padding: 2rem;
          box-shadow: var(--shadow-lg);
        }

        .booking-price-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
        }

        .price-label {
          font-size: 0.9rem;
          color: var(--text-secondary);
        }

        .price-tag {
          font-size: 1.8rem;
          font-weight: 800;
          color: var(--primary);
          line-height: 1;
        }

        .booking-divider {
          height: 1px;
          background-color: var(--border-color);
          margin: 1.5rem 0;
        }

        .booking-meta-row {
          display: flex;
          gap: 0.75rem;
          margin-bottom: 1.25rem;
          align-items: flex-start;
          font-size: 0.9rem;
        }

        .booking-meta-row:last-child {
          margin-bottom: 0;
        }

        .meta-icon {
          color: var(--text-muted);
          margin-top: 2px;
          flex-shrink: 0;
        }

        .booking-meta-row p {
          color: var(--text-secondary);
          margin-top: 0.15rem;
        }

        .booking-meta-row .subtext {
          font-size: 0.8rem;
          color: var(--text-muted);
          margin-top: 0;
        }

        .booking-total-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 1rem;
          font-weight: 600;
        }

        .booking-total-row strong {
          font-size: 1.4rem;
          color: var(--primary);
        }

        .cancelled-banner {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem;
          border-radius: var(--radius-sm);
          background-color: rgba(239, 68, 68, 0.1);
          color: var(--danger);
          font-size: 0.85rem;
          font-weight: 600;
        }

        .py-12 { padding-top: 3rem; padding-bottom: 3rem; }
        .flex-direction-column { flex-direction: column; }
        .font-bold { font-weight: 700; }
      `}</style>
    </div>
  );
};

export default EventDetails;
