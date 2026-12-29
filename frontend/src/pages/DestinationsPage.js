import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Compass, SlidersHorizontal } from 'lucide-react';
import DestinationCard from '../components/DestinationCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { getPlaces } from '../services/placeService';
import '../styles/destinations.css';

const DestinationsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const initialSearch = searchParams.get('search') || '';

  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState('popular');

  const fetchDestinations = async () => {
    setLoading(true);
    try {
      const res = await getPlaces({
        search: search || undefined,
        category: category === 'All' ? undefined : category,
        sort,
      });
      if (res.success) {
        setDestinations(res.data || []);
      }
    } catch (err) {
      console.error('Error fetching destinations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDestinations();
  }, [category, sort]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDestinations();
  };

  const categories = ['All', 'Island', 'Mountain', 'Heritage', 'Beach', 'Cultural'];

  return (
    <div>
      {/* Page Header */}
      <div className="dest-header">
        <div className="container">
          <span style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--primary-300)' }}>
            Curated Global Portfolio
          </span>
          <h1>Explore Destinations</h1>
          <p style={{ maxWidth: '600px', margin: '0 auto', color: 'rgba(255,255,255,0.85)', fontSize: '1.1rem' }}>
            Immerse yourself in breathtaking panoramas, volcanic islands, historic royal forts, and serene alpine valleys.
          </p>
        </div>
      </div>

      <div className="container">
        {/* Floating Filter Bar */}
        <div className="filter-bar">
          <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px', flex: '1 1 300px' }}>
            <div style={{ position: 'relative', width: '100%' }}>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by destination name, city, landmark..."
                className="form-control"
                style={{ paddingLeft: '38px' }}
              />
              <Search
                size={18}
                color="var(--slate-400)"
                style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
              />
            </div>
            <button type="submit" className="btn btn-primary btn-sm">
              Search
            </button>
          </form>

          {/* Category Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--slate-600)' }}>Category:</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="form-control"
              style={{ width: 'auto', padding: '8px 14px' }}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Categories' : c}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--slate-600)' }}>Sort By:</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="form-control"
              style={{ width: 'auto', padding: '8px 14px' }}
            >
              <option value="popular">Most Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="price_low">Daily Cost: Low to High</option>
              <option value="price_high">Daily Cost: High to Low</option>
            </select>
          </div>
        </div>

        {/* Content Grid */}
        {loading ? (
          <LoadingSpinner text="Discovering destinations..." />
        ) : destinations.length === 0 ? (
          <EmptyState
            icon={Compass}
            title="No destinations found"
            message="No destinations matched your criteria. Try adjusting your search query or category filter."
            actionText="Clear Filters"
            onAction={() => {
              setSearch('');
              setCategory('All');
              setSort('popular');
            }}
          />
        ) : (
          <div className="cards-grid" style={{ marginBottom: '60px' }}>
            {destinations.map((dest) => (
              <DestinationCard key={dest._id} destination={dest} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DestinationsPage;
