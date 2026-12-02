import React, { useState, useEffect } from 'react';
import API from '../services/api.js';
import EventCard from '../components/EventCard.jsx';
import { Search, MapPin, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { useToast } from '../context/ToastContext.jsx';

const Home = () => {
  const { addToast } = useToast();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories] = useState(['All', 'Music', 'Technology', 'Business', 'Arts', 'Sports', 'Food', 'Other']);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [venue, setVenue] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sortBy, setSortBy] = useState('dateAsc');
  const [showFilters, setShowFilters] = useState(false);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = {
        search,
        category,
        venue,
        minPrice,
        maxPrice,
        sortBy
      };

      const cleanParams = Object.keys(params).reduce((acc, key) => {
        if (params[key] !== '' && params[key] !== undefined) {
          acc[key] = params[key];
        }
        return acc;
      }, {});

      const res = await API.get('/events', { params: cleanParams });
      if (res.data.success) {
        setEvents(res.data.events);
      }
    } catch (error) {
      console.error('Fetch events error:', error);
      addToast('Failed to fetch events', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchEvents();
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [search, category, venue, minPrice, maxPrice, sortBy]);

  return (
    <div className="home-container animate-fade-in">
      <section className="hero-section">
        <div className="hero-content">
          <h1>Discover & Book <br /><span className="brand-accent">Unforgettable Events</span></h1>
          <p>Find the best concerts, conferences, art showcases, and networking sessions happening near you.</p>

          <div className="search-bar-container glass">
            <div className="search-input-group">
              <Search size={20} className="input-icon" />
              <input
                type="text"
                placeholder="Search events, titles, descriptions..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="search-divider"></div>

            <div className="search-input-group">
              <MapPin size={20} className="input-icon" />
              <input
                type="text"
                placeholder="Location / Venue..."
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
              />
            </div>

            <button className="btn btn-primary" onClick={fetchEvents}>
              Search
            </button>
          </div>
        </div>
      </section>

      <main className="explore-section container">
        <div className="explore-header">
          <h2>Upcoming Events</h2>
          <div className="controls-row">
            <button className="btn btn-secondary flex-center gap-2" onClick={() => setShowFilters(!showFilters)}>
              <SlidersHorizontal size={16} />
              <span>Filters</span>
            </button>

            <div className="sort-wrapper">
              <ArrowUpDown size={16} className="sort-icon" />
              <select className="form-input py-1" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="dateAsc">Date: Upcoming First</option>
                <option value="dateDesc">Date: Furthest First</option>
                <option value="priceAsc">Price: Low to High</option>
                <option value="priceDesc">Price: High to Low</option>
                <option value="popularity">Popularity: Selling Out</option>
              </select>
            </div>
          </div>
        </div>

        <div className="explore-body">
          <aside className={`filters-sidebar glass ${showFilters ? 'show' : ''}`}>
            <h3>Categories</h3>
            <div className="category-list">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`category-btn ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="price-filter-section">
              <h3>Ticket Price</h3>
              <div className="price-inputs">
                <input
                  type="number"
                  placeholder="Min"
                  className="form-input"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
                <span>to</span>
                <input
                  type="number"
                  placeholder="Max"
                  className="form-input"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
            </div>

            <button
              className="btn btn-outline w-full mt-4"
              onClick={() => {
                setSearch('');
                setCategory('All');
                setVenue('');
                setMinPrice('');
                setMaxPrice('');
                setSortBy('dateAsc');
              }}
            >
              Reset Filters
            </button>
          </aside>

          <div className="events-grid-wrapper">
            {loading ? (
              <div className="grid-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="card skeleton-card">
                    <div className="skeleton skeleton-image"></div>
                    <div className="skeleton-content" style={{ padding: '1rem' }}>
                      <div className="skeleton skeleton-title"></div>
                      <div className="skeleton skeleton-text"></div>
                      <div className="skeleton skeleton-text" style={{ width: '60%' }}></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : events.length > 0 ? (
              <div className="grid-3">
                {events.map((event) => (
                  <EventCard key={event._id} event={event} />
                ))}
              </div>
            ) : (
              <div className="no-events-found glass">
                <h3>No Events Found</h3>
                <p>We couldn't find any events matching your selected criteria. Try adjusting your search query or filters.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <style>{`
        .home-container {
          padding-bottom: 5rem;
        }

        .hero-section {
          background: radial-gradient(circle at 10% 20%, rgba(99, 102, 241, 0.08) 0%, rgba(6, 182, 212, 0.03) 90.1%), var(--bg-secondary);
          border-bottom: 1px solid var(--border-color);
          padding: 6rem 1.5rem;
          text-align: center;
        }

        .hero-content {
          max-width: 800px;
          margin: 0 auto;
        }

        .hero-content h1 {
          font-size: 3rem;
          font-weight: 800;
          line-height: 1.15;
          letter-spacing: -0.04em;
          color: var(--text-primary);
          margin-bottom: 1.5rem;
        }

        @media (max-width: 640px) {
          .hero-content h1 {
            font-size: 2.25rem;
          }
        }

        .hero-content p {
          font-size: 1.15rem;
          color: var(--text-secondary);
          margin-bottom: 2.5rem;
        }

        .search-bar-container {
          display: flex;
          align-items: center;
          padding: 0.6rem;
          border-radius: var(--radius-lg);
          max-width: 700px;
          margin: 0 auto;
          gap: 0.5rem;
          box-shadow: var(--shadow-lg);
          border: 1px solid var(--glass-border);
        }

        @media (max-width: 640px) {
          .search-bar-container {
            flex-direction: column;
            padding: 1rem;
            border-radius: var(--radius-md);
          }

          .search-divider {
            display: none !important;
          }
        }

        .search-input-group {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          flex: 1;
          width: 100%;
          padding: 0.5rem;
        }

        .input-icon {
          color: var(--text-muted);
        }

        .search-input-group input {
          width: 100%;
          border: none;
          background: transparent;
          outline: none;
          color: var(--text-primary);
          font-size: 0.95rem;
        }

        .search-divider {
          width: 1px;
          height: 35px;
          background-color: var(--border-color);
        }

        .explore-section {
          margin-top: 4rem;
        }

        .explore-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        @media (max-width: 640px) {
          .explore-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
          }
        }

        .explore-header h2 {
          font-size: 1.75rem;
          font-weight: 700;
        }

        .controls-row {
          display: flex;
          gap: 1rem;
          align-items: center;
        }

        .sort-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .sort-icon {
          position: absolute;
          left: 12px;
          color: var(--text-muted);
          pointer-events: none;
        }

        .sort-wrapper select {
          padding-left: 2.25rem !important;
          cursor: pointer;
        }

        .explore-body {
          display: grid;
          grid-template-columns: 260px 1fr;
          gap: 2rem;
          align-items: start;
        }

        @media (max-width: 768px) {
          .explore-body {
            grid-template-columns: 1fr;
          }

          .filters-sidebar {
            display: none;
          }

          .filters-sidebar.show {
            display: block;
          }
        }

        .filters-sidebar {
          padding: 1.5rem;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
        }

        .filters-sidebar h3 {
          font-size: 1rem;
          font-weight: 700;
          margin-bottom: 1rem;
        }

        .category-list {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          margin-bottom: 2rem;
        }

        .category-btn {
          text-align: left;
          padding: 0.5rem 0.75rem;
          border-radius: var(--radius-sm);
          font-size: 0.9rem;
          font-weight: 500;
          color: var(--text-secondary);
          transition: all 0.2s;
        }

        .category-btn:hover {
          background-color: var(--bg-tertiary);
          color: var(--text-primary);
        }

        .category-btn.active {
          background-color: var(--primary-glow);
          color: var(--primary);
          font-weight: 700;
        }

        .price-filter-section {
          border-top: 1px solid var(--border-color);
          padding-top: 1.5rem;
        }

        .price-inputs {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 0.5rem;
        }

        .price-inputs input {
          width: 80px;
          text-align: center;
          padding: 0.5rem !important;
        }

        .price-inputs span {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .events-grid-wrapper {
          flex: 1;
        }

        .skeleton-card {
          height: 380px;
          pointer-events: none;
        }

        .skeleton-image {
          height: 180px;
          width: 100%;
        }

        .skeleton-title {
          height: 20px;
          width: 80%;
          margin-bottom: 10px;
        }

        .skeleton-text {
          height: 14px;
          width: 100%;
          margin-bottom: 8px;
        }

        .no-events-found {
          padding: 4rem 2rem;
          text-align: center;
          border-radius: var(--radius-lg);
          border: 1px dashed var(--border-color);
        }

        .no-events-found h3 {
          font-size: 1.5rem;
          margin-bottom: 0.5rem;
        }

        .no-events-found p {
          color: var(--text-secondary);
          max-width: 500px;
          margin: 0 auto;
        }

        .gap-2 { gap: 0.5rem; }
      `}</style>
    </div>
  );
};

export default Home;
