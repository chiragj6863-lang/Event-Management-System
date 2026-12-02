import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Tag } from 'lucide-react';

const EventCard = ({ event }) => {
  const { _id, title, description, category, bannerImage, venue, date, ticketPrice, status, availableSeats } = event;

  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  };

  const defaultImage = 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=600';

  return (
    <div className="card event-card animate-fade-in">
      <div className="card-image-wrapper">
        <img
          src={bannerImage || defaultImage}
          alt={title}
          className="card-image"
          onError={(e) => {
            e.target.src = defaultImage;
          }}
        />
        <div className="category-badge">{category}</div>

        {availableSeats === 0 && (
          <div className="sold-out-overlay">
            <span>Sold Out</span>
          </div>
        )}

        {status === 'cancelled' && (
          <div className="cancelled-overlay">
            <span>Cancelled</span>
          </div>
        )}
      </div>

      <div className="card-content">
        <h3 className="event-title" title={title}>{title}</h3>
        <p className="event-description">{description}</p>

        <div className="event-meta-list">
          <div className="meta-item">
            <Calendar size={16} />
            <span>{formatDate(date)}</span>
          </div>
          <div className="meta-item">
            <MapPin size={16} />
            <span className="truncate">{venue}</span>
          </div>
          <div className="meta-item price-item">
            <Tag size={16} />
            <span className="price-value">
              {ticketPrice === 0 ? 'Free' : `$${ticketPrice}`}
            </span>
            {availableSeats > 0 && availableSeats < 10 && (
              <span className="seats-left-warning">Only {availableSeats} left!</span>
            )}
          </div>
        </div>

        <div className="card-actions">
          <Link to={`/events/${_id}`} className="btn btn-primary w-full text-center">
            {availableSeats === 0 ? 'View Event' : 'Book Now'}
          </Link>
        </div>
      </div>

      <style>{`
        .event-card {
          display: flex;
          flex-direction: column;
          height: 100%;
        }

        .card-image-wrapper {
          position: relative;
          height: 180px;
          overflow: hidden;
        }

        .card-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform var(--transition-normal);
        }

        .event-card:hover .card-image {
          transform: scale(1.08);
        }

        .category-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          background-color: var(--glass-bg);
          border: 1px solid var(--glass-border);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          color: var(--text-primary);
          padding: 0.25rem 0.75rem;
          border-radius: var(--radius-sm);
          font-size: 0.75rem;
          font-weight: 700;
        }

        .sold-out-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(15, 23, 42, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .sold-out-overlay span {
          background-color: var(--danger);
          color: white;
          padding: 0.5rem 1.5rem;
          border-radius: var(--radius-sm);
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          box-shadow: var(--shadow-lg);
        }

        .cancelled-overlay {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-color: rgba(15, 23, 42, 0.65);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cancelled-overlay span {
          background-color: var(--text-muted);
          color: white;
          padding: 0.5rem 1.5rem;
          border-radius: var(--radius-sm);
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .card-content {
          padding: 1.25rem;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .event-title {
          font-size: 1.2rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 0.5rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .event-description {
          font-size: 0.875rem;
          color: var(--text-secondary);
          margin-bottom: 1.25rem;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          text-overflow: ellipsis;
          height: 40px;
        }

        .event-meta-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          margin-bottom: 1.25rem;
          margin-top: auto;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.85rem;
          color: var(--text-secondary);
        }

        .truncate {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 250px;
        }

        .price-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .price-value {
          font-size: 1.1rem;
          font-weight: 800;
          color: var(--primary);
        }

        .seats-left-warning {
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--danger);
          margin-left: auto;
          animation: pulse-glow 2s infinite ease-in-out;
        }

        .w-full {
          width: 100%;
        }

        .text-center {
          text-align: center;
        }
      `}</style>
    </div>
  );
};

export default EventCard;
