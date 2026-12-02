import React, { useState, useEffect } from 'react';
import API from '../../services/api.js';
import Loader from '../../components/Loader.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { Ticket, Calendar, MapPin, Download } from 'lucide-react';

const AttendeeDashboard = ({ activeTab }) => {
  const { addToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    if (activeTab === 'tickets') {
      fetchBookings();
    }
  }, [activeTab]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await API.get('/bookings');
      if (res.data.success) {
        setBookings(res.data.bookings);
      }
    } catch (error) {
      console.error('Fetch bookings error:', error);
      addToast('Failed to fetch booking history', 'error');
    } finally {
      setLoading(false);
    }
  };

  const downloadQR = (qrBase64, eventTitle) => {
    const link = document.createElement('a');
    link.href = qrBase64;
    link.download = `${eventTitle.replace(/\s+/g, '_')}_TicketQR.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('QR Ticket downloaded!', 'success');
  };

  return (
    <div className="attendee-dashboard">
      {activeTab === 'tickets' && (
        <div className="tab-panel animate-fade-in">
          <h2>My Event Passes</h2>
          <p className="text-secondary mt-1">Here are your active bookings and verification QR codes for entry.</p>

          {loading ? (
            <Loader />
          ) : bookings.length > 0 ? (
            <div className="tickets-grid mt-6">
              {bookings.map((booking) => {
                const evt = booking.eventId;
                if (!evt) return null;
                const formattedDate = new Date(evt.date).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric'
                });

                return (
                  <div key={booking._id} className="ticket-item glass">
                    <div className="ticket-banner-wrap">
                      <img src={evt.bannerImage || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=400'} alt={evt.title} />
                      <div className={`ticket-status-badge status-${booking.paymentStatus}`}>
                        {booking.paymentStatus}
                      </div>
                    </div>

                    <div className="ticket-item-body">
                      <h3 className="truncate" title={evt.title}>{evt.title}</h3>
                      <div className="meta-row mt-2">
                        <Calendar size={14} className="text-muted" />
                        <span>{formattedDate} at {evt.time}</span>
                      </div>
                      <div className="meta-row">
                        <MapPin size={14} className="text-muted" />
                        <span className="truncate">{evt.venue}</span>
                      </div>

                      <div className="ticket-divider"></div>

                      <div className="ticket-footer-row">
                        <div className="count-col">
                          <span>Tickets</span>
                          <strong>{booking.ticketCount}</strong>
                        </div>
                        <div className="action-col">
                          {booking.paymentStatus === 'success' ? (
                            <button
                              className="btn btn-primary"
                              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                              onClick={() => setSelectedTicket(booking)}
                            >
                              View Ticket
                            </button>
                          ) : (
                            <span className="booking-pending-label text-warning font-bold">Unpaid</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="no-passes glass mt-6 text-center">
              <Ticket size={48} className="text-muted" />
              <h3>No Tickets Booked Yet</h3>
              <p>You haven't reserved tickets for any events. Browse the homepage to book your first event!</p>
            </div>
          )}
        </div>
      )}

      {selectedTicket && (
        <div className="modal-overlay flex-center" onClick={() => setSelectedTicket(null)}>
          <div className="ticket-modal-card glass animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="ticket-modal-header">
              <h3>Event Entrance Ticket</h3>
              <button className="modal-close-btn" onClick={() => setSelectedTicket(null)}>&times;</button>
            </div>

            <div className="ticket-modal-body">
              <div className="ticket-visual-card">
                <div className="visual-top">
                  <h2>{selectedTicket.eventId?.title}</h2>
                  <span className={`status-badge-ticket ${selectedTicket.checkInStatus ? 'checked-in' : 'ready'}`}>
                    {selectedTicket.checkInStatus ? 'Checked In' : 'Valid Entry'}
                  </span>
                </div>

                <div className="visual-details">
                  <div className="v-row">
                    <div>
                      <span>Date</span>
                      <p>{new Date(selectedTicket.eventId?.date).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <span>Time</span>
                      <p>{selectedTicket.eventId?.time}</p>
                    </div>
                  </div>
                  <div className="v-row">
                    <div>
                      <span>Venue</span>
                      <p className="truncate" style={{maxWidth: '180px'}}>{selectedTicket.eventId?.venue}</p>
                    </div>
                    <div>
                      <span>Passes</span>
                      <p>{selectedTicket.ticketCount} Seat{selectedTicket.ticketCount > 1 ? 's' : ''}</p>
                    </div>
                  </div>
                </div>

                <div className="visual-qr-section flex-center">
                  <img src={selectedTicket.qrCode} alt="Ticket QR code scanner" />
                </div>

                <div className="visual-footer">
                  <span>Booking Code: {selectedTicket._id}</span>
                  {selectedTicket.checkInStatus && (
                    <p className="check-time">Verified entry at: {new Date(selectedTicket.checkInTime).toLocaleTimeString()}</p>
                  )}
                </div>
              </div>

              <button
                className="btn btn-primary w-full mt-4 flex-center gap-2"
                onClick={() => downloadQR(selectedTicket.qrCode, selectedTicket.eventId?.title)}
              >
                <Download size={16} />
                <span>Download QR Pass</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .tickets-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1.5rem;
        }

        .ticket-item {
          border-radius: var(--radius-md);
          overflow: hidden;
          border: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
        }

        .ticket-banner-wrap {
          position: relative;
          height: 130px;
        }

        .ticket-banner-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .ticket-status-badge {
          position: absolute;
          top: 10px;
          right: 10px;
          font-size: 0.65rem;
          text-transform: uppercase;
          font-weight: 800;
          padding: 0.15rem 0.5rem;
          border-radius: 4px;
        }

        .status-success { background-color: var(--success); color: white; }
        .status-pending { background-color: var(--warning); color: white; }
        .status-failed { background-color: var(--danger); color: white; }

        .ticket-item-body {
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .ticket-item-body h3 {
          font-size: 1.1rem;
          font-weight: 700;
        }

        .meta-row {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8rem;
          color: var(--text-secondary);
          margin-bottom: 0.35rem;
        }

        .ticket-divider {
          height: 1px;
          background-color: var(--border-color);
          margin: 1rem 0;
          border-style: dashed;
        }

        .ticket-footer-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: auto;
        }

        .count-col {
          display: flex;
          flex-direction: column;
          font-size: 0.75rem;
          color: var(--text-secondary);
        }

        .count-col strong {
          font-size: 1.1rem;
          color: var(--primary);
        }

        .no-passes {
          padding: 4rem 2rem;
          border-radius: var(--radius-lg);
          border: 1px dashed var(--border-color);
        }

        .no-passes h3 {
          font-size: 1.3rem;
          margin-bottom: 0.5rem;
          margin-top: 1rem;
        }

        .no-passes p {
          color: var(--text-secondary);
          max-width: 400px;
          margin: 0 auto;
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

        .ticket-modal-card {
          width: 90%;
          max-width: 400px;
          border-radius: var(--radius-lg);
          padding: 1.5rem;
          border: 1px solid var(--glass-border);
          position: relative;
        }

        .ticket-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .modal-close-btn {
          font-size: 1.5rem;
          color: var(--text-muted);
        }

        .ticket-visual-card {
          background-color: var(--bg-primary);
          border: 1.5px solid var(--border-color);
          border-radius: var(--radius-md);
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          position: relative;
        }

        .ticket-visual-card::before, .ticket-visual-card::after {
          content: '';
          position: absolute;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background-color: var(--bg-secondary);
          top: 60%;
          z-index: 10;
        }
        .ticket-visual-card::before { left: -9px; }
        .ticket-visual-card::after { right: -9px; }

        .visual-top {
          display: flex;
          justify-content: space-between;
          align-items: start;
        }

        .visual-top h2 {
          font-size: 1.25rem;
          font-weight: 800;
          color: var(--text-primary);
        }

        .status-badge-ticket {
          font-size: 0.65rem;
          font-weight: 700;
          padding: 0.15rem 0.5rem;
          border-radius: 4px;
          text-transform: uppercase;
        }

        .status-badge-ticket.ready { background-color: rgba(79, 70, 229, 0.15); color: var(--primary); }
        .status-badge-ticket.checked-in { background-color: rgba(16, 185, 129, 0.15); color: var(--success); }

        .visual-details {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          font-size: 0.8rem;
          border-bottom: 1px dashed var(--border-color);
          padding-bottom: 1rem;
        }

        .v-row {
          display: flex;
          justify-content: space-between;
        }

        .v-row span {
          color: var(--text-muted);
          font-size: 0.7rem;
          text-transform: uppercase;
        }

        .v-row p {
          font-weight: 600;
          color: var(--text-secondary);
        }

        .visual-qr-section img {
          width: 180px;
          height: 180px;
          border: 1px solid var(--border-color);
          border-radius: var(--radius-sm);
        }

        .visual-footer {
          border-top: 1px dashed var(--border-color);
          padding-top: 0.75rem;
          font-size: 0.7rem;
          color: var(--text-muted);
          text-align: center;
        }

        .visual-footer .check-time {
          color: var(--success);
          font-weight: 700;
          margin-top: 2px;
        }

        .gap-2 { gap: 0.5rem; }
        .mt-6 { margin-top: 1.5rem; }
        .mt-4 { margin-top: 1rem; }
        .mt-2 { margin-top: 0.5rem; }
      `}</style>
    </div>
  );
};

export default AttendeeDashboard;
